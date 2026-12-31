#!/usr/bin/env python3
"""Reads every page in sources.json again and says what changed since a person last looked.

    python3 tools/check_sources.py --state before.json --out folder
    python3 tools/check_sources.py --state before.json --out folder --accept

.github/workflows/sources.yml runs it on the 1st and the 15th of each month and
puts the report in an issue. It never changes a rule, a figure or a link.

    python3 tools/check_sources.py --home
    python3 tools/check_sources.py --home --accept

Some official sites never answer GitHub's computers but do answer a home
connection (HOME). The check on GitHub leaves them out and says so. --home reads
only those, shows the report and keeps it in sources-check/home; --accept says
that the last one was read.

It writes into the folder: report.md (cut to the size of an issue), full.md (all
of it), state.json, title.txt and close.txt ("yes" when nothing is left for a
person). state.json holds a short fingerprint of each sentence, so that the next
check can tell which sentences are new, and a few new sentences of the pages
that changed. For each page it keeps two lists: "known", the page as a person
last accepted it, and "seen", the page as it was last read. A change stays in
the report until it is accepted, also when the site is down in the meantime:
--accept, used when the last issue was closed, turns "seen" into "known".

A page that differs is read twice, and only what is there both times counts:
counters and boxes that change at every visit are left out. A box that changes
once a day is not, so some changes will be about nothing. PDFs need pdftotext
(poppler-utils). Python standard library only.
"""
import argparse, collections, datetime, hashlib, html, html.parser, json, pathlib, re, shutil, subprocess, sys, unicodedata, urllib.parse, urllib.request
import threading, urllib.error
import xml.etree.ElementTree as ET
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import check_links as links
from check_links import NAMES, ROOT

BIG = 30_000_000   # bytes read from one page at most
SHOWN = 3          # new sentences quoted for each page, SHORT characters each: enough to find them, not to copy the page
SHORT = 180
SEARCH = 180       # seconds for one official search, all its pages together
# sites and searches that do not answer GitHub's computers: read from a home connection, with --home
HOME = {"www.gesetze-im-internet.de"}
HOME_SEARCH = {"DE"}
HOME_RUN = "python3 tools/check_sources.py --home"
ROOM = 60_000      # characters in one issue: GitHub takes 65,536
SKIP = {"script", "style", "noscript", "template", "svg", "nav", "header", "footer", "aside", "button", "select", "iframe"}
INLINE = {"a", "abbr", "b", "bdi", "cite", "code", "em", "font", "i", "mark", "q", "s", "small", "span", "strong", "sub", "sup", "u", "wbr"}
ROBOT = re.compile(r"captcha|are you (a )?human|not a robot|just a moment|enable javascript|unusual traffic|access denied|request unsuccessful", re.I)
FIGURE = re.compile(r"\d[\d.,\s]*\s*(%|€|£|euros?\b|per ?cent\b|por ciento\b|per cento\b|pour cent\b|prozent\b)|[€£]\s*\d", re.I)
ENDED = re.compile(r"\b(abrogat|repealed|abrogé|aufgehoben|weggefallen|derogad|revogad|superseded|no longer in force|sostituit[oa] da|ersetzt durch)", re.I)


SCRAP = re.compile(r"\d\s*/\s*\d|\d{1,3}([.,\s]\d{3})+|\d.*\||\|.*\d")  # short but worth keeping: a fraction, a large number, a row of a table


class Text(html.parser.HTMLParser):
    """The text of a page in blocks, without menus and scripts. A row of a table is one block, so that a rate stays with its band."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.all, self.main, self.line, self.off, self.on, self.row = [], [], [], [], 0, 0

    def flush(self):
        t = " ".join("".join(self.line).split())
        self.line = []
        if t:
            self.all.append(t)
            if self.on:
                self.main.append(t)

    def cut(self, tag):
        if tag in INLINE:
            return
        if self.row and tag != "tr":
            self.line.append(" | " if tag in ("td", "th") else " ")
        else:
            self.flush()

    def handle_starttag(self, tag, attrs):
        self.cut(tag)
        if tag == "table":
            self.row += 1
        if self.off:
            if tag == self.off[-1]:
                self.off.append(tag)
        elif tag in SKIP:
            self.off.append(tag)
        elif tag in ("main", "article"):
            self.on += 1

    def handle_startendtag(self, tag, attrs):
        self.cut(tag)

    def handle_endtag(self, tag):
        self.cut(tag)
        if tag == "table":
            self.flush()
            self.row = max(0, self.row - 1)
        if self.off:
            if tag == self.off[-1]:
                self.off.pop()
        elif tag in ("main", "article"):
            self.on = max(0, self.on - 1)

    def handle_data(self, d):
        if not self.off:
            self.line.append(d)


def blocks(raw):
    p = Text()
    p.feed(raw)
    p.close()
    p.flush()
    size = lambda l: sum(map(len, l))
    raw = re.sub(r"(?is)<(script|style|noscript|template|svg)\b.*?</\1>", " ", raw)
    # a menu that is never closed would hide the page: then the tags are only taken out
    if size(p.all) < 1500 and size(p.all) < .1 * len(" ".join(re.sub(r"<[^>]*>", " ", raw).split())):
        return [" ".join(html.unescape(x).split()) for x in re.split(r"<[^>]+>", raw) if x.strip()]
    # <main> or <article>, unless they are only teasers beside the real text
    return p.main if size(p.main) > 400 and size(p.main) > .25 * size(p.all) else p.all


def decode(body, kind):
    m = re.search(r"charset=[\"']?([\w-]+)", kind, re.I) or re.search(rb"charset=[\"']?([\w-]+)", body[:3000], re.I)
    name = (m.group(1) if m else "utf-8")
    try:
        return body.decode(name if isinstance(name, str) else name.decode())
    except (LookupError, UnicodeDecodeError):
        return body.decode("latin-1") if b"\xc3" not in body else body.decode("utf-8", "replace")


def sentences(parts):
    """Each sentence once, in order. Short scraps are left out, unless they hold a figure or say that a rule ended: they are labels and buttons."""
    out = {}
    for p in parts:
        for x in re.split(r"(?<=[.;:!?])\s+", unicodedata.normalize("NFKC", p)):
            x = re.sub(r"[\s|]*\|[\s|]*", " | ", " ".join(x.split())).strip("| ")
            if len(x) >= 25 or FIGURE.search(x) or ENDED.search(x) or SCRAP.search(x):
                out[x] = None
    return list(out)


def mark(x):
    return hashlib.sha256(re.sub(r"\W+", " ", x).strip().lower().encode()).hexdigest()[:12]


def read(body, kind):
    """(how it was read, sentences) of a page. A PDF without pdftotext, or made of pictures, is only known as a whole."""
    if body[:1024].lstrip().startswith(b"%PDF"):
        if shutil.which("pdftotext"):
            try:
                p = subprocess.run(["pdftotext", "-q", "-", "-"], input=body, capture_output=True, timeout=60)
                parts = re.split(r"\n\s*\n|\f", p.stdout.decode("utf-8", "replace"))
                if s := sentences(parts):
                    return "pdf", s
            except subprocess.TimeoutExpired:
                return None, "its PDF takes too long to read"
        return "file", [hashlib.sha256(body).hexdigest()]
    return "page", sentences(blocks(decode(body, kind)))


class Pages:
    """Keeps what the link check downloads."""
    def __init__(self):
        self.got = {}

    def take(self, url, r):
        body = r.read(BIG)
        self.got[url] = (body, r.headers.get("Content-Type", ""), r.geturl())

    def text(self, url):
        """(how, sentences), or (None, why a program cannot read it)."""
        body, kind, end = self.got[url]
        a, b = urllib.parse.urlsplit(url), urllib.parse.urlsplit(end)
        if a.path.strip("/") and not b.path.strip("/"):
            return None, "it leads to the first page of the site"
        how, s = read(body, kind)
        if how is None:
            return how, s
        if how == "page" and a.path.lower().endswith(".pdf"):
            return None, "it opens a page instead of the file: it has moved, or the site refuses programs"
        size = sum(map(len, s))
        if how == "page" and (size < 50 or size < 3000 and ROBOT.search(" ".join(s) + decode(body[:4000], kind))):
            return None, "it shows no text to a program"
        return how, s


def newer(url, now):
    """The same address with a later year, for guides and tables that come out every year."""
    if not (m := re.search(r"(?<!\d)20[12]\d(?!\d)", urllib.parse.urlsplit(url).path)):
        return []
    y = int(m.group())
    return [(n, re.sub(rf"(?<!\d){y}(?!\d)", str(n), url)) for n in range(now.year + 1, y, -1)]


# Official searches that a program can use. Italy, France, Luxembourg and Portugal have none that we found
def laws_gb(get, now):
    out = {}
    for word in ("inheritance", "administration of estates", "intestacy"):
        for page in range(1, 9):
            try:
                root = ET.fromstring(get(f"https://www.legislation.gov.uk/all/data.feed?title={urllib.parse.quote(word)}&page={page}"))
            except urllib.error.HTTPError as e:
                if e.code == 404 and page > 1:  # past the last page
                    break
                raise
            ns = {"a": "http://www.w3.org/2005/Atom"}
            new = {e.findtext("a:id", "", ns): e.findtext("a:title", "", ns) for e in root.iterfind("a:entry", ns)}
            if not new.keys() - out.keys():
                break
            out.update(new)
    return {k: (v, re.sub(r"^http://(www\.legislation\.gov\.uk)/id/", r"https://\1/", k)) for k, v in out.items()}


def laws_de(get, now):
    want = re.compile(r"erbschaft|erbrecht|schenkung|nachlass|jahressteuergesetz|steueränderung|bewertungsgesetz|bürgerlichen? gesetzbuch|ehegatt|güterrecht", re.I)
    root = ET.fromstring(get("https://www.recht.bund.de/rss/feeds/rss_bgbl-1.xml"))
    return {i.findtext("link", ""): (i.findtext("title", ""), i.findtext("link", "")) for i in root.iter("item") if want.search(i.findtext("title", ""))}


def laws_es(get, now):
    q = {"query": {"query_string": {"query": 'titulo:sucesiones or titulo:"derecho civil" or titulo:"medidas tributarias" or titulo:"medidas fiscales" or titulo:"tributos cedidos"'}, "range": {}}, "sort": []}
    start = (now - datetime.timedelta(days=60)).strftime("%Y%m%d")
    d = json.loads(get(f"https://boe.es/datosabiertos/api/legislacion-consolidada?query={urllib.parse.quote(json.dumps(q))}&from={start}&limit=200", {"Accept": "application/json"}))
    # the same law comes back with a new date when it is changed
    return {f"{x['identificador']} {str(x['fecha_actualizacion'])[:8]}": (x["titulo"], f"https://www.boe.es/buscar/act.php?id={x['identificador']}") for x in d.get("data") or []}


def laws_ie(get, now):
    want, out = re.compile(r"finance|succession|capital acquisitions|civil partnership|family|probate|estates", re.I), {}
    for y in {now.year, (now - datetime.timedelta(days=60)).year}:
        at = f"https://www.irishstatutebook.ie/eli/{y}/act/"
        try:
            page = get(at)
        except OSError:
            if y == now.year and now.month < 4:  # no act yet this year
                continue
            raise
        for x in blocks(page):
            if (m := re.search(rf"[A-Z][\w ,()'’&-]* Act {y}", x)) and want.search(m.group()):
                out[m.group()] = (m.group(), at)
    return out


SEARCHES = {"GB": laws_gb, "DE": laws_de, "ES": laws_es, "IE": laws_ie}


def fetch(url, headers=None):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0", **(headers or {})})
    with urllib.request.urlopen(req, timeout=40) as r:
        return decode(r.read(BIG), r.headers.get("Content-Type", ""))


def within(limit, work):
    """work(), or an error when it takes longer than limit seconds: a site that sends a little at a time never times out by itself."""
    box = []

    def go():
        try:
            box.append((work(), None))
        except Exception as e:
            box.append((None, e))
    t = threading.Thread(target=go, daemon=True)
    t.start()
    t.join(limit)
    if not box:
        raise TimeoutError(f"nothing within {limit} seconds")
    if box[0][1]:
        raise box[0][1]
    return box[0][0]


def quiet(x):
    """Text from a page, made harmless: inside `...` GitHub shows it as it is, with no link, picture or mention."""
    x = re.sub(r"[`\x00-\x1f\x7f-\x9f\u200b-\u200f\u2028-\u202e\u2066-\u2069]", " ", x)
    x = " ".join(x.split())
    return "`" + (x if len(x) <= SHORT else x[:SHORT].rsplit(" ", 1)[0] + " …") + "`"


def run(sources, before, accept, now, say=print, searches=SEARCHES, get=fetch):
    """Returns (findings, state). Nothing here writes a file or an issue."""
    old, pages = before.get("pages", {}), Pages()
    by = collections.OrderedDict()
    for s in sources:
        if s.get("url"):
            by.setdefault(s["url"].split("#")[0], []).append(s)
    rows, stopped = links.check([{"J": l[0]["J"], "t": l[0]["t"], "url": u} for u, l in by.items()], say, pages.take)
    if stopped:
        sys.exit(130)
    f = {k: [] for k in ("changed", "small", "failed", "silent", "shut", "newer", "laws", "nosearch")}
    state, again = {"pages": {}, "laws": {}}, {}
    f["first"] = f["same"] = 0
    f["all"] = len(by)
    for r, how, detail in rows:
        u, was = r["url"], old.get(r["url"])
        if was:
            if accept:
                was = {"how": was.get("now", was["how"]), "known": was["seen"], "seen": was["seen"]}
            state["pages"][u] = was  # what was found before stays, also when the page does not open today
        if how == "ok":
            kind, text = pages.text(u)
            if kind is None:
                f["shut"].append((u, text))
            elif was and was["how"] == kind and set(was["known"]) == {mark(x) for x in text}:
                state["pages"][u] = {"how": kind, "known": was["known"], "seen": was["known"]}
                f["same"] += 1
            else:
                again[u] = (kind, text, was)
        else:
            f[{"failed": "failed", "refused": "shut", "no answer": "silent"}[how]].append((u, "it refuses programs" if how == "refused" else detail))
    # what is not there the second time is not part of the rule
    second = Pages()
    links.check([{"J": "*", "t": u, "url": u} for u in again], lambda x: None, second.take)
    for u, (kind, text, was) in again.items():
        if u in second.got and (t := second.text(u))[0] == kind:
            both = set(map(mark, t[1]))
            if kind == "file" and t[1] != text:
                f["shut"].append((u, "the site makes the file again at every visit, so it cannot be compared"))
                continue
            text = [x for x in text if mark(x) in both] or text
        seen = list(dict.fromkeys(map(mark, text)))
        if not was:
            f["first"] += 1
            state["pages"][u] = {"how": kind, "known": seen, "seen": seen}
            continue
        known, other = set(was["known"]), kind != was["how"]
        if not other and known == set(seen):
            state["pages"][u] = {"how": kind, "known": was["known"], "seen": was["known"]}
            f["same"] += 1
            continue
        new = [] if other or kind == "file" else [x for x in text if mark(x) not in known]
        law = any(s["k"] in "LU" for s in by[u])
        ended, figures = [x for x in new if ENDED.search(x)], [x for x in new if FIGURE.search(x) or SCRAP.search(x)]
        state["pages"][u] = {"how": was["how"], "now": kind, "known": was["known"], "seen": seen, "change": {
            "new": len(new), "gone": 0 if other else len(known - set(seen)), "ended": bool(ended), "kind": "other" if other else kind,
            "small": not (law or ended or figures or other or kind == "file"), "show": [x[:SHORT + 40] for x in dict.fromkeys([*ended, *figures, *new])][:SHOWN]}}
    # every change that nobody has accepted yet, also from the checks before
    for u, x in state["pages"].items():
        if "change" in x:
            f["small" if x["change"]["small"] else "changed"].append((u, x["change"]))
    # a newer edition: the same address with a later year opens, and is mostly the same text
    tries = {n: (u, y) for u, l in by.items() if any(s["k"] != "L" for s in l) and u in state["pages"] and state["pages"][u]["how"] != "file" for y, n in newer(u, now) if n not in by}
    later = Pages()
    links.check([{"J": "*", "t": n, "url": n} for n in tries], lambda x: None, later.take)
    done = set()
    for n, (u, y) in tries.items():  # the latest year comes first
        if u in done or n not in later.got or str(y) not in later.got[n][2]:
            continue
        kind, text = later.text(n)
        mine = set(state["pages"][u]["seen"])
        theirs = set(map(mark, text)) if kind else set()
        same = len(mine & theirs)
        # nearly all the same: the site ignores the year in the address, and it is one page
        if same >= 5 and same >= .3 * len(mine) and same < .97 * max(len(mine), len(theirs)):
            f["newer"].append((u, (y, n)))
            done.add(u)
    for J, search in searches.items():
        was = before.get("laws", {}).get(J)
        if was and accept:
            was = {"known": [*was["known"], *was["open"]], "open": {}}
        try:
            found = within(SEARCH, lambda: search(get, now))
        except Exception as e:  # a site that is down or has changed its answer: said in the report, never hidden
            f["nosearch"].append((J, f"{type(e).__name__}: {str(e)[:100]}"))
            found = {}
        if not was and found:
            was = {"known": list(found), "open": {}}
        if was:
            was = {"known": was["known"], "open": {**was["open"], **{k: list(v) for k, v in found.items() if k not in was["known"]}}}
            state["laws"][J] = was
            f["laws"] += [(J, tuple(x)) for x in was["open"].values()]
    return f, state


def at_home(s):
    return urllib.parse.urlsplit(s.get("url") or "").hostname in HOME


def report(f, sources, now, fresh, home=None):
    """(title, whole text, whether something is left for a person). home: True for the check from a home connection, False for the one that leaves those sites out, None when nothing is left out"""
    by = collections.defaultdict(list)
    for s in sources:
        by[(s.get("url") or "").split("#")[0]].append(s)
    place = {j: i for i, j in enumerate(NAMES)}
    name = lambda u: "; ".join(dict.fromkeys(f"{NAMES.get(s['J'], s['J'])}: {s['t']} ({s['ref']})" for s in by[u]))
    order = lambda l: sorted(l, key=lambda x: (place.get(by[x[0]][0]["J"], 99), by[x[0]][0]["t"]))
    out, day = [], f"{now.day} {now:%B %Y}"
    todo = sum(len(f[k]) for k in ("changed", "failed", "newer", "laws"))
    out += [f"{'The pages that do not answer GitHub were' if home else 'Every page behind a rule was' if home is None else 'Every page behind a rule, except those under “Not read here”, was'} read again on {day}. The app was not changed: this is only a list of what to look at.", ""]
    if fresh:
        out += ["**There is nothing to compare with: this is the first check, or what the last one kept was lost.** The pages as they are today are the starting point. Changes appear from the next check.", ""]
    n = lambda k: len(f[k])
    out += ["| | Pages |", "| --- | --- |", f"| The same as before | {f['same']} |"] + [f"| {t} | {v} |" for t, v in (("Read for the first time", f["first"]), ("Changed, look at these", n("changed")), ("Small changes, probably nothing", n("small")), ("The page is gone", n("failed")), ("Did not answer", n("silent")), ("To open by hand", n("shut"))) if v] + ["", f"{f['all']} pages in all. A page that changed before and does not open today is counted twice.", ""]

    def part(title, text, rows):
        if rows:
            out.extend([f"## {title}", "", *([text, ""] if text else []), *rows, ""])
    line = lambda u, more="": f"- [ ] {name(u)}. [Open the page](<{u}>){more}"

    def change(u, d):
        if d["kind"] in ("file", "other"):
            return [line(u, ". The file is a different one. A program cannot read its text." if d["kind"] == "file" else ". It is now a different kind of page, so it could not be compared.")]
        what = [w for w in (f"{d['new']} new sentence(s)" if d["new"] else "", f"{d['gone']} no longer there" if d["gone"] else "") if w]
        return [line(u, ". " + ", ".join(what) + "." + (" **It may say that a rule has ended.**" if d["ended"] else ""))] + [f"  - {quiet(x)}" for x in d["show"]]
    part("Changed since you last looked", "Laws and official pages, and any page with a new figure. The first new sentences are shown. Read the page and decide whether a rule in the app changes.", [x for u, d in sorted(order(f["changed"]), key=lambda x: not x[1]["ended"]) for x in change(u, d)])
    part("The page is gone", "The link in the app does not open. It needs a new address or another source.", [line(u, f" ({quiet(d)})") for u, d in order(f["failed"])])
    part("There may be a newer edition", "The same page opens with a later year in its address, and most of its text is the same.", [f"- [ ] {name(u)}. [Used now](<{u}>), [{y}](<{n}>)" for u, (y, n) in order(f["newer"])])
    part("New laws to look at", f"Found by title in the official collections of {', '.join(NAMES[J] for J in SEARCHES if home is None or (J in HOME_SEARCH) == home)}. The title alone does not say whether a rule in the app changes.", [f"- [ ] {NAMES[J]}: {quiet(t)}" + (f" [Open](<{u}>)" if re.fullmatch(r"https://[\w./?=&%:,-]+", u) else "") for J, (t, u) in f["laws"]])
    part("To open by hand", "A program cannot read these pages. Open them in a browser when you can. If something has changed, write it here or send the text.", [line(u, f" ({d})") for u, d in order(f["shut"])])
    part("Did not answer", "The site was slow or closed. The next check tries again.", [f"- {name(u)}. [Open the page](<{u}>)" for u, _ in order(f["silent"])])
    part("Still to be confirmed in the app", "These rules are shown as “to be confirmed”. Look for the published text of the law.", [f"- {NAMES.get(s['J'], s['J'])}: {s['t']} ({s['ref']})" + (f". [Open the page](<{s['url']}>)" if s.get("url") else "") for s in sources if s["k"] == "D"])
    if home is False and (away := [s for s in sources if at_home(s)]):
        part("Not read here", "", [f"- {len({s['url'].split('#')[0] for s in away})} pages of {', '.join(sorted(HOME))} ({', '.join(sorted({NAMES[s['J']] for s in away}))}), and the search for new laws there: the site does not answer GitHub. Read them from a computer at home, in the folder of the app: `{HOME_RUN}`"])
    part("Small changes, probably nothing", "Articles and guides where no figure changed.", [f"- {name(u)}. [Open the page](<{u}>)" for u, _ in order(f["small"])])
    part("What this check does not see", "", [*([] if home else ["- New laws in Italy, France, Luxembourg and Portugal: no official search that a program can use was found. A change on the pages already linked is seen."]), *[f"- New laws in {NAMES[J]} this time: the official search did not work ({quiet(d)})." for J, d in f["nosearch"]], "- Whether a change matters for the app. A person has to read it."])
    out += ["---", "", f"**When you have looked at everything, run `{HOME_RUN} --accept`.** The next check then starts from the pages as they are today. Until then it keeps what is still to be read."] if home else ["---", "", "**When you have looked at everything, close this issue.** The next check then starts from the pages as they are today. While it stays open, the next check updates it and keeps what is still to be read."]
    title = f"Check of the sources, {day}: " + (f"{todo} thing(s) to look at" if todo else "nothing new") + (f", {n('shut')} page(s) to open by hand" if f["shut"] else "") + (f", {n('silent')} did not answer" if f["silent"] else "")
    return title, "\n".join(out) + "\n", bool(todo or f["shut"] or fresh)


def fit(text):
    """The report cut to the size of an issue, with its last lines kept."""
    if len(text) <= ROOM:
        return text
    end = "\n\n**The report is longer than an issue can hold.** The whole text is in the run that wrote it, under “Actions”.\n\n" + text.rstrip("\n").rsplit("\n", 1)[1] + "\n"
    return text[:ROOM - len(end)].rsplit("\n", 1)[0] + end


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("--state", type=pathlib.Path, help="state.json of the last check; without it, this check is the first")
    p.add_argument("--out", type=pathlib.Path)
    p.add_argument("--home", action="store_true", help="read only the sites that do not answer GitHub's computers")
    p.add_argument("--accept", action="store_true", help="the last report was closed: what it showed is known now")
    a = p.parse_args(argv)
    if a.home:
        a.out = a.out or ROOT / "sources-check" / "home"
        a.state = a.state or a.out / "state.json"
    elif not a.out:
        p.error("say where to write the report: --out folder")
    sources = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
    mine = [s for s in sources if at_home(s) == a.home]
    searches = {k: v for k, v in SEARCHES.items() if (k in HOME_SEARCH) == a.home}
    before = json.loads(a.state.read_text(encoding="utf-8")) if a.state and a.state.is_file() else {}
    now = datetime.datetime.now(datetime.timezone.utc)
    f, state = run(mine, before, a.accept, now, lambda x: print(x, flush=True), searches)
    title, text, left = report(f, mine if a.home else sources, now, not before.get("pages"), a.home)
    a.out.mkdir(parents=True, exist_ok=True)
    for n, t in (("full.md", text), ("report.md", fit(text)), ("title.txt", title), ("close.txt", "no" if left else "yes"), ("state.json", json.dumps(state))):
        (a.out / n).write_text(t, encoding="utf-8")
    print(f"\n{text}" if a.home else f"\n{title}")


if __name__ == "__main__":
    main()
