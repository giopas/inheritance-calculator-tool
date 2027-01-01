#!/usr/bin/env python3
"""Opens every address in sources.json and says which ones do not answer.

    python3 tools/check_links.py

Needs the network, so it is not part of the tests. A page that answers is not
a page that says what the rule says: read it too. "refused" is a site that
turns scripts away (403, 429): open it in a browser. "no answer" is a site that
takes too long or says it is busy (502, 503, 504): open it in a browser, or run the check again later. The check
always ends: each address has LIMIT seconds, and a site that does not answer
GIVE_UP times in a row is not asked again. It ends with a summary by country and
the rules whose page did not open. Ctrl+C stops it and still shows the summary.
Exit 1 if a link fails or does not answer.
"""
import json, pathlib, queue, sys, threading, time, urllib.error, urllib.parse, urllib.request
from collections import defaultdict

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAMES = {"IT": "Italy", "LU": "Luxembourg", "FR": "France", "GB": "England and Wales", "IE": "Ireland",
         "DE": "Germany", "ES": "Spain", "PT": "Portugal", "CH": "Switzerland", "LI": "Liechtenstein", "AT": "Austria", "BE": "Belgium", "NL": "Netherlands", "DK": "Denmark", "SE": "Sweden", "FI": "Finland", "NO": "Norway", "IS": "Iceland",
         "PL": "Poland", "CZ": "Czechia", "SK": "Slovakia", "HU": "Hungary", "SI": "Slovenia", "HR": "Croatia", "GR": "Greece", "MT": "Malta", "RO": "Romania", "BG": "Bulgaria", "EE": "Estonia", "LV": "Latvia", "LT": "Lithuania", "SC": "Scotland", "NI": "Northern Ireland", "*": "All countries"}
WAITS = (3, 5)    # seconds before the second and the third try
TRY = 20          # seconds a site may stay silent in one try
LIMIT = 75        # seconds for one address, all tries together. A silent site cannot go past it
GIVE_UP = 3       # addresses in a row without an answer, before the rest of that site is skipped
PER_SITE = 2      # pages asked at once from one site: some cut the connection when they are more
TOGETHER = threading.Semaphore(12)  # pages asked at once in all
BUSY = (502, 503, 504)  # the site is there but cannot answer now: that says nothing about the page
STATES = ("ok", "refused", "failed", "no answer", "no link")


def ask(url, take=None):
    """Returns (state, detail): ok, refused, failed or no answer. take(url, answer) reads the page, when someone wants it."""
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    for n in range(len(WAITS) + 1):
        try:
            with urllib.request.urlopen(req, timeout=TRY) as r:
                if take:
                    take(url, r)
                return "ok", str(r.status)
        except urllib.error.HTTPError as e:
            if e.code not in BUSY:
                return ("refused" if e.code in (403, 429) else "failed"), str(e.code)
            if n == len(WAITS):
                return "no answer", str(e.code)
            time.sleep(WAITS[n])
        except OSError as e:  # slow site, or connection cut: wait and try again
            why = getattr(e, "reason", e)
            if n == len(WAITS):
                return ("no answer" if isinstance(why, TimeoutError) else "failed"), str(why)
            time.sleep(WAITS[n])
        except Exception as e:
            return "failed", str(e)


def look(url, take=None):
    """ask() with a limit on the whole time: a timeout alone does not stop a site that sends a little at a time."""
    box = []
    t = threading.Thread(target=lambda: box.append(ask(url, take)), daemon=True)
    t.start()
    t.join(LIMIT)
    return box[0] if box else ("no answer", f"nothing within {LIMIT} seconds")


def visit(host, todo, out, silent, take):
    """Opens the addresses of one site, one after the other."""
    while True:
        try:
            s = todo.get_nowait()
        except queue.Empty:
            return
        if silent[host] >= GIVE_UP:
            out.put((s, "no answer", "skipped: the site was not answering"))
            continue
        with TOGETHER:
            state, detail = look(s["url"], take)
        silent[host] = silent[host] + 1 if state == "no answer" or state == "failed" and not detail.isdigit() else 0  # an error code is an answer
        out.put((s, state, detail))


def check(sources, say=print, take=None):
    """Returns the rows (source, state, detail) and whether the check was stopped with Ctrl+C."""
    rows, out, sites, silent = [], queue.Queue(), defaultdict(queue.Queue), defaultdict(int)
    for s in sources:
        if s.get("url"):
            sites[urllib.parse.urlsplit(s["url"]).hostname].put(s)
        else:
            out.put((s, "no link", ""))
    try:
        for host, todo in sites.items():
            for _ in range(min(PER_SITE, todo.qsize())):
                threading.Thread(target=visit, args=(host, todo, out, silent, take), daemon=True).start()
        while len(rows) < len(sources):
            try:
                row = out.get(timeout=10)
            except queue.Empty:
                left = {id(s) for s in sources} - {id(r[0]) for r in rows}
                hosts = sorted({urllib.parse.urlsplit(s["url"]).hostname for s in sources if id(s) in left})
                say(f"... waiting for {len(left)} page(s): {', '.join(hosts)}")
                continue
            rows.append(row)
            s, state, detail = row
            say(f"{state:9} {s['J']:3} {s.get('url') or s['t']}" + (f" ({detail})" if state in ("failed", "no answer") else ""))
    except KeyboardInterrupt:
        return rows, True
    return rows, False


def summary(rows):
    """rows: (source, state, detail). The text shown at the end."""
    out = ["", f"{'Country':20}{'ok':>5}{'refused':>9}{'failed':>8}{'no answer':>11}{'no link':>9}"]
    for j in [*NAMES, *sorted({s["J"] for s, _, _ in rows} - set(NAMES))]:
        n = [sum(1 for s, st, _ in rows if s["J"] == j and st == k) for k in STATES]
        if sum(n):
            out.append(f"{NAMES.get(j, j):20}{n[0]:5}{n[1]:9}{n[2]:8}{n[3]:11}{n[4]:9}")
    for k, title in (("failed", "FAILED: the page did not open"), ("no answer", "No answer in time: open these in a browser, or run the check again later"), ("refused", "Refused: open these in a browser"), ("no link", "No link yet")):
        hit = [(s, d) for s, st, d in rows if st == k]
        if hit:
            out += ["", title]
            for s, d in hit:
                out.append(f"  {NAMES.get(s['J'], s['J'])}: {s['t']}" + (f" ({d})" if d else ""))
                if s.get("url"):
                    out.append(f"    {s['url']}")
    return "\n".join(out)


def main():
    sources = json.loads((ROOT / "sources.json").read_text(encoding="utf-8"))
    rows, stopped = check(sources, lambda x: print(x, flush=True))
    place = {id(s): i for i, s in enumerate(sources)}
    rows.sort(key=lambda r: place[id(r[0])])
    print(summary(rows))
    n = {k: sum(1 for _, state, _ in rows if state == k) for k in STATES}
    print(f"\n{n['failed']} link(s) failed, {n['no answer']} did not answer" if n["failed"] or n["no answer"] else "" if stopped else "\nNo link failed")
    if stopped:
        print(f"Stopped before the end: {len(sources) - len(rows)} link(s) not checked")
    return 130 if stopped else 1 if n["failed"] or n["no answer"] else 0


if __name__ == "__main__":
    sys.exit(main())
