#!/usr/bin/env python3
"""Opens every address in sources.json and says which ones do not answer.

    python3 tools/check_links.py

Needs the network, so it is not part of the tests. A page that answers is not
a page that says what the rule says: read it too. "refused" is a site that
turns scripts away (403, 429): open it in a browser. It ends with a summary by
country and the rules whose page did not open. Exit 1 if a link fails.
"""
import json, pathlib, sys, threading, time, urllib.error, urllib.parse, urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
NAMES = {"IT": "Italy", "LU": "Luxembourg", "FR": "France", "GB": "England and Wales", "IE": "Ireland",
         "DE": "Germany", "ES": "Spain", "PT": "Portugal", "*": "All countries"}
WAITS = (3, 10)  # seconds before the second and the third try
SITE = defaultdict(lambda: threading.Semaphore(2))  # some sites cut the connection when many pages are asked at once


def look(s):
    """Returns (state, detail): ok, refused, failed or no link."""
    if not s.get("url"):
        return "no link", ""
    req = urllib.request.Request(s["url"], headers={"User-Agent": "Mozilla/5.0"})
    try:
        with SITE[urllib.parse.urlsplit(s["url"]).hostname]:
            for n in range(len(WAITS) + 1):
                try:
                    with urllib.request.urlopen(req, timeout=45 if n else 20) as r:
                        return "ok", str(r.status)
                except urllib.error.HTTPError:
                    raise
                except OSError:  # slow site, or connection cut: wait and try again
                    if n == len(WAITS):
                        raise
                    time.sleep(WAITS[n])
    except urllib.error.HTTPError as e:
        return ("refused" if e.code in (403, 429) else "failed"), str(e.code)
    except Exception as e:
        return "failed", str(getattr(e, "reason", e))


def summary(rows):
    """rows: (source, state, detail). The text shown at the end."""
    out = ["", f"{'Country':20}{'ok':>5}{'refused':>9}{'failed':>8}{'no link':>9}"]
    for j in [*NAMES, *sorted({s["J"] for s, _, _ in rows} - set(NAMES))]:
        n = [sum(1 for s, st, _ in rows if s["J"] == j and st == k) for k in ("ok", "refused", "failed", "no link")]
        if sum(n):
            out.append(f"{NAMES.get(j, j):20}{n[0]:5}{n[1]:9}{n[2]:8}{n[3]:9}")
    for k, title in (("failed", "FAILED: the page did not open"), ("refused", "Refused: open these in a browser"), ("no link", "No link yet")):
        hit = [(s, d) for s, st, d in rows if st == k]
        if hit:
            out += ["", title]
            for s, d in hit:
                out.append(f"  {NAMES.get(s['J'], s['J'])}: {s['t']}" + (f" ({d})" if d else ""))
                if s.get("url"):
                    out.append(f"    {s['url']}")
    return "\n".join(out)


def main():
    sources, rows = json.loads((ROOT / "sources.json").read_text(encoding="utf-8")), []
    with ThreadPoolExecutor(6) as pool:
        for s, (state, detail) in zip(sources, pool.map(look, sources)):
            rows.append((s, state, detail))
            print(f"{state:8} {s['J']:3} {s.get('url') or s['t']}", flush=True)
    print(summary(rows))
    bad = sum(1 for _, state, _ in rows if state == "failed")
    print(f"\n{bad} link(s) failed" if bad else "\nNo link failed")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
