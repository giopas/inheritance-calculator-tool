#!/usr/bin/env python3
"""Opens every address in sources.json and says which ones do not answer.

    python3 tools/check_links.py

Needs the network, so it is not part of the tests. A page that answers is not
a page that says what the rule says: read it too. "refused" is a site that
turns scripts away (403, 429): open it in a browser. Exit 1 if a link fails.
"""
import json, pathlib, sys, urllib.error, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
bad = 0
for s in json.loads((ROOT / "sources.json").read_text(encoding="utf-8")):
    if not s.get("url"):
        print(f"no link  {s['J']}  {s['t']} ({s['ref']})")
        continue
    try:
        req = urllib.request.Request(s["url"], headers={"User-Agent": "Mozilla/5.0"})
        try:
            r = urllib.request.urlopen(req, timeout=20)
        except urllib.error.HTTPError:
            raise
        except OSError:  # slow site: one more try, with more time
            r = urllib.request.urlopen(req, timeout=45)
        with r:
            state = str(r.status)
    except urllib.error.HTTPError as e:
        if e.code in (403, 429):
            state = "refused"
        else:
            state, bad = f"FAILED ({e.code})", bad + 1
    except Exception as e:
        state, bad = f"FAILED ({e})", bad + 1
    print(f"{state:8} {s['J']}  {s['url']}")
print(f"{bad} link(s) failed")
sys.exit(bool(bad))
