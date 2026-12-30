# Work plan

The living plan: where we are, what is left, the decisions in force. A new
session reads this first, then `DEVELOPMENT.md`. Finished items are deleted;
`CHANGELOG.md` and git hold the history.

## Where we are

- Released: v0.3.0 (30 December 2026), once giopas pushes the tag. It adds
  Ireland and the printed copy. No result for the other four laws has changed
  since v0.1.0.
- v0.2.0 was checked on 30 December 2026: every workflow passed, the file in the
  release is the one the code builds, the app shows the new texts, and the wiki
  matches `wiki/`.
- v0.1.0 was checked on 30 December 2026: every workflow passed, the file in
  the release is the one the code builds, the app opens at its address, and the
  wiki matches `wiki/`.
- Before the first release the drafts were numbered 0.1 to 0.5. They were
  never published; the numbers in old commits mean nothing.

## What is left

Link check of 30 December 2026, on giopas's Mac: every page answered except
three on bofip.impots.gouv.fr, which timed out twice. Those rules now point to
Service-Public (two) and to LégiFiscal (the value of the use for life, whose
table is the one the app uses). Three pages on notaires.fr and one on
lawscot.org.uk turn scripts away: open them in a browser.

For 0.3.1, still "to be confirmed" (`D`):

- The French budget law for 2027: adopted on 18 December 2026, before the
  Conseil constitutionnel (2026-919 DC) when read on 30 December.
- The Italian budget law for 2027: approved on 29 December 2026, not yet in
  the Gazzetta Ufficiale when read. Read its final text on inheritance rates.

For 0.3.1, sources with a link that should become legal text (`L`):

- The French articles. Legifrance shows a check for robots, so Claude read
  the rules on public and notaries' pages instead. giopas can open them in a
  browser.
- Luxembourg arts. 843, 920 to 930 and 1527. Legilux does not allow automatic
  reading. The rules were read in a guide by lawyers and in a ruling of the
  Cour de cassation (161/2020, on Juricaf because the court's own address
  answers 404), which replaces TAL-2024-06186.
- Italian mortgage and cadastral taxes: read on a notary's site.
- In France, gifts count at their value when the estate is divided
  (justice.fr).
  The app asks for the value on the date of death. Decide whether to say so.
- Luxembourg art. 1094 was read in the 2018 consolidated code: check the
  current one.
- A legal reader for each country, and for the French and English terms. No
  country has had one so far, and the app says so.

For Ireland, points for that reader:

- With only grandchildren left, the spouse's legal right share is taken as 1/2:
  s. 111 speaks of children, not of all descendants.
- An advance to a child (s. 63) changes the shares of the children only. The
  app puts it at the value entered, and the person chooses whether it counts.
- When a will gives the spouse too little, the app takes the missing part from
  everyone else in proportion.
- If Irish law applies and there are assets in France, can children left out
  ask for the share of art. 913? The app says nothing about it. The question is
  whether a claim under s. 117 is a protected share in the French sense.
- The rate and the tax-free amounts were read on Revenue's pages. The Finance
  Act that confirms the amounts of 7 October 2026 was not read.
- Stamp duty rates: Revenue's page did not open, so no rate is given.

Checks waiting for giopas:

- Print or save as PDF on a real iPhone, on Android and in Safari on the Mac.
  Claude tested it only in Chromium.
- The web address on a real iPhone and Android phone: is a profile still
  there after closing the browser?
- Export on one device, import on another.

## Decisions

| Date | Decision |
|---|---|
| 30 Dec 2026 | Ireland (the Republic) joins v0.3.0. It goes out without a legal reader, like the other countries, and the app says so. Decided by giopas. |
| 30 Dec 2026 | Other currencies come in v0.4.0. The person types the rate and its date; nothing is fetched. An optional lookup of past rates may come later. Decided by giopas. |
| 30 Dec 2026 | The printed copy comes before the phone version. Decided by giopas. It leaves out the profile name, proposed by Claude, giopas to confirm. |
| 30 Dec 2026 | Italy, donated cash: face value stays, both for the protected share and for the advance on a share. Art. 751, Cass. 12919/2012 and 26486/2019. The page that said otherwise quotes Cass. 13003/2018, which could not be found. Proposed by Claude, giopas to confirm. |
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
- "Ireland" means the Republic of Ireland.
- English amounts are in pounds, with no currency conversion.
- The language buttons stay, so a person can read a law in another language.
  The choice lasts until another law is chosen.
