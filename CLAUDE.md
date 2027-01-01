# For Claude

Read `WORKPLAN.md` (where we are, what is left, the decisions in force), then `DEVELOPMENT.md` (how to work). This page is only a reminder of what must never go wrong.

- giopas decides content, priorities and releases, and does every push. Commit in his working copy, never push.
- No rule of law without a source in `sources.json`, opened in this session. Never rebuild a link from memory. What cannot be found is shown as missing, never as a figure.
- A wrong figure is worse than a missing feature. If a result in `tests/golden/cases.json` changes, show which one and why.
- The twenty-six laws stay apart.
- One file, no server, no requests, no dependencies. Private mode saves nothing.
- The repository is public: no real names, amounts, profiles, personal paths or private addresses. Test families are invented.
- Every new or changed sentence comes in all six languages in the same commit, in plain words.
- Run `npm test` before every commit. Run the browser tests before every hand-over.
- `wiki/` is the wiki. Never edit it on GitHub.
