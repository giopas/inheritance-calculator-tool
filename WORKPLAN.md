# Work plan

The living plan: where we are, what is left, the decisions in force. A new
session reads this first, then `DEVELOPMENT.md`. Finished items are deleted;
`CHANGELOG.md` and git hold the history.

## Where we are

- Nothing published yet. v0.4.0 (29 December 2026) is ready on
  `feat/v0.4.0`: English and French, sources with their state, error
  reports, tests, workflows. 43 Node tests and 7 browser tests pass.
- The workflows have not run on GitHub yet.

## What is left

For v0.4.0, giopas:

1. Create the empty repository and push (commands given in chat).
2. Decide whether the repository is public. Until then `config.issues` in
   `package.json` is empty and the app shows no GitHub link.
3. Set `config.issues` to the repository address if it becomes public.

For 0.5.0, sources marked "to be confirmed":

- Italian mortgage and cadastral taxes (d.lgs. 347/1990).
- The unmarried partner's right to stay in the home (L. 76/2016).
- The final text of the 2027 Italian budget law, on inheritance rates.
- Luxembourg collation and order of reduction (arts. 843, 920 to 930).
- EU Regulation 650/2012, read from EUR-Lex.
- Luxembourg art. 1094 was read in the 2018 consolidated code: check the
  current one.
- A legal reader for the French and English terms.

Checks waiting for giopas:

- The one-file version on a real iPhone and Android phone: does it open, and
  is a profile still there after closing the browser?
- Export on one device, import on another.

## Decisions

| Date | Decision |
|---|---|
| 29 Dec 2026 | Italian and Luxembourg law are handled separately. |
| 29 Dec 2026 | The country is chosen first. Profiles stay local; private mode saves nothing. |
| 29 Dec 2026 | Usable by chosen people without publishing it. |
| 29 Dec 2026 | English and French added; sources and error reports in the app. |
| 29 Dec 2026 | Same way of working as the other projects: tests, roadmap, work plan, releases from the changelog. |

Readings taken by Claude, giopas to confirm:

- "English and French" means translations of the two existing laws. French
  and British law are not included.
- Repository name `chi-eredita`, MIT licence, author giopas.
