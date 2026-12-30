# Work plan

The living plan: where we are, what is left, the decisions in force. A new
session reads this first, then `DEVELOPMENT.md`. Finished items are deleted;
`CHANGELOG.md` and git hold the history.

## Where we are

- v0.1.0 (30 December 2026) is on `main`: the first release. The tag
  `v0.1.0` publishes the release and the app.
- The release and web address workflows have not run on GitHub yet.
- Before the first release the drafts were numbered 0.1 to 0.5. They were
  never published; the numbers in old commits mean nothing.

## What is left

For v0.1.0, giopas: push `main` and the tag (see "Git and releases" in
`DEVELOPMENT.md`), then look at the release page and the web address.

For 0.2.0, sources marked "to be confirmed":

- Every French and English source with no link in `sources.json`. The rules
  were read during research; the address of the page was not kept.
- Donated cash under Italian law: the app counts it at face value. The page
  cited for art. 556 says it is revalued with the ISTAT index (Cass.
  13003/2018). Read arts. 747 to 751 and the ruling, then decide.
- Luxembourg art. 1527: the ruling TAL-2024-06186 is no longer at its old
  address. Find it again or cite another source.
- The French budget law for 2027: adopted on 18 December 2026, not yet
  promulgated when read.
- Italian mortgage and cadastral taxes (d.lgs. 347/1990).
- The unmarried partner's right to stay in the home (L. 76/2016).
- The final text of the 2027 Italian budget law, on inheritance rates.
- Luxembourg collation and order of reduction (arts. 843, 920 to 930).
- Luxembourg art. 1094 was read in the 2018 consolidated code: check the
  current one.
- A legal reader for each country, and for the French and English terms.

Checks waiting for giopas:

- The web address on a real iPhone and Android phone: is a profile still
  there after closing the browser?
- Export on one device, import on another.

## Decisions

| Date | Decision |
|---|---|
| 29 Dec 2026 | Italian and Luxembourg law are handled separately. |
| 29 Dec 2026 | The country is chosen first. Profiles stay local; private mode saves nothing. |
| 29 Dec 2026 | Usable by chosen people without publishing it. |
| 29 Dec 2026 | English and French added; sources and error reports in the app. |
| 30 Dec 2026 | The app is a small public service. It says that it is made with AI, that there is no guarantee, and invites cases and new countries. |
| 30 Dec 2026 | The wiki lives in `wiki/`, is up to date at every commit, and is published from `main`. |
| 30 Dec 2026 | The first release is v0.1.0. |
| 30 Dec 2026 | Everything people read is in plain language: the app in its three languages, the release notes and the documents. |
| 30 Dec 2026 | No reference to the podcast. The app has example families instead. |
| 30 Dec 2026 | The licence is GNU GPL v3, chosen by giopas on GitHub (before: MIT). |
| 30 Dec 2026 | All code and comments in English. Choosing a law sets its language: Italy Italian, Luxembourg and France French, England English. |
| 30 Dec 2026 | The repository is called `inheritance-calculator-tool` (before: `chi-eredita`). |
| 30 Dec 2026 | French law and the law of England and Wales added; the repository and the app are public. |
| 29 Dec 2026 | Same way of working as the other projects: tests, roadmap, work plan, releases from the changelog. |

Readings taken by Claude, giopas to confirm:

- "English law" means England and Wales. Scotland and Northern Ireland are
  left out and the app says so.
- English amounts are in pounds, with no currency conversion.
- The language buttons stay, so a person can read a law in another language.
  The choice lasts until another law is chosen.
