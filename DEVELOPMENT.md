# Development workflow

The working agreement: how a piece of work starts, how it is built, tested, documented and released. It follows Song Notation Tool and QLC+ Swiss Knife. The plan and the decisions in force are in `WORKPLAN.md`.

## Roles

- **giopas decides** scope, order, release timing and anything that changes how the app behaves. Decisions go into `WORKPLAN.md` with the date.
- **Claude builds and checks**: code, tests, documentation, and it says plainly what it could not verify.
- **giopas pushes, and only pushes.** Claude works in giopas's own working copy on the Mac, through folder access, and commits there. No zip, no bundle and nothing to download. Before any push Claude prepares the release, and ends with one set of commands: see "Git and releases".
- **giopas tests on real devices.** Each check stays on the list in `WORKPLAN.md` until he reports back.

## The goal

A person who is not a lawyer understands their own case and can check every rule behind it. A wrong figure is worse than a missing feature.

## Starting a piece of work

Before the steps below, look at the branch and at any uncommitted work in the working copy, and never overwrite it. If the Mac cannot be reached, say so and wait for it: do not fall back to a zip.

1. Run `python3 tools/ground_truth.py` and correct `WORKPLAN.md` where the two disagree.
2. Read `WORKPLAN.md`, then `CHANGELOG.md` and `ROADMAP.md`.
3. Run `npm test` before changing anything.
4. If the request is open, ask a few multiple-choice questions first.
5. Branch: `feat/vX.Y.Z`, `fix/vX.Y.Z` or `chore/<name>`.
6. Build in small steps with tests, and write each step into `WORKPLAN.md`.

## Layout

| Path | What it is |
|---|---|
| `src/engine.js` | The rules of Italy, Luxembourg, France, England and Wales and Ireland, and what all laws share. Pure functions, no access to the page. |
| `src/law-de.js`, `src/law-pt.js`, `src/law-es.js`, `src/law-ch.js`, `src/law-at.js`, `src/law-be.js`, `src/law-nl.js`, `src/law-nordic.js`, `src/law-central.js`, `src/law-east.js`, `src/law-uk.js` | The rules of Germany, Portugal, Spain, Switzerland with Liechtenstein, Austria, Belgium, the Netherlands, Denmark, Sweden, Finland, Norway and Iceland, then Poland, Czechia, Slovakia, Hungary, Slovenia and Croatia, then Greece, Malta, Romania, Bulgaria, Estonia, Latvia and Lithuania, and last Scotland and Northern Ireland. |
| `src/abroad.js` | Homes and land in a second country: the tax there and what the country of residence takes off. |
| `src/will.js` | The list of what a person owns, the draft will, sentence by sentence, and the rules on wills of each country. |
| `src/law-es-tables.js` | The tax of each Spanish region. |
| `src/ui.js`, `src/page.html` | The page. |
| `src/pwa.js`, `src/sw.js`, `src/icons/` | Only at the web address: installing the app, the copy kept on the device, new versions. `tools/icons.py` draws the icons. |
| `src/i18n.json` | English sentence, then Italian, French, German, Spanish and Portuguese, in this order. |
| `tools/wiki-words.json` | The words only the wiki uses, in the same languages. |
| `sources.json` | Each rule's source and its state. The page groups them by the words of the title (`TOPICS` in `src/ui.js`): look where a new one lands. `ca` and `cl` say which Spanish regions and rules it is for, `kt` which Swiss cantons, `br` which regions of Belgium, `by` which countries a general source is for: the printed copy uses them. `w` ties a source to a rule on wills in `NOTES` (`src/will.js`). |
| `build.mjs` | Joins everything. `dist/` is what the web address serves: the page, `sw.js`, the manifest and the icons. `build/inheritance-calculator-tool.html` is the single file in each release, with none of these. |
| `wiki/` | The wiki. Rule, example and source pages are made by `tools/make-wiki.mjs`; the others are written by hand. |
| `tools/check_sources.py` | Reads every source again twice a month and says what changed. |
| `tests/` | Rules, golden cases, translations, browser, video, the check of the sources. |
| `video/` | The presentation video: `script.toml` has all the words, `take_pictures.py` takes the pictures, `make_video.py` makes the video, `page/` is the page that plays it. |

## Engineering rules

1. **No rule without a source.** A rule goes into `sources.json`. States: `L` legal text, `U` official source, `S` secondary source, `D` to be confirmed. `D` is shown to the reader; it is never hidden.
2. **The twenty-six laws stay apart.** No rule of one country is reused for the other because it looks the same. What cannot be found is shown as missing information, never as an invented figure.
3. **Same input, same output.** No dates or network in the engine.
4. **Nothing leaves the page.** No requests, analytics or remote fonts. Private mode writes nothing about the family. The one exception to "no requests" is `sw.js`, at the web address only: it reads the app's own files from the app's own address, checks each against the fingerprint written by the build, and keeps them. A new version is used only after the person presses the button.
5. **Loaded data is not trusted.** Every profile goes through `clean()`.
6. **All six languages in the same commit.** Code, comments and source sentences are in English; the other five languages live in `src/i18n.json`. The page starts in the language of the browser, else in the one the time zone suggests, else in English. Choosing a country never changes the language. Names of legal institutions and citations follow the official texts of that country.
7. **No dependencies** in the app. Playwright is for tests only.
8. The version lives in `package.json`, and nowhere else. `config.checked` is the date the sources were last read.

## Names typed by the person

`s.nm` holds the names of people (by id, such as `F1`) and of the home (`home`). A property or an item has its own `nm`. In the engine a named person gets the label `{n:'…'}` instead of a text: `_()` escapes it and never translates it. Names go through `tidy()` when they are typed and when a profile is loaded. Never put `nm` in a report or in the shared link.

## The list and the draft will

`src/will.js` has no access to the page and returns no text: a sentence is `{k: English key, a: what goes into it}`, so that the page can write the same draft in two languages. What a person typed is `{n}` and is escaped only by the page.

1. **Who owns it.** `whoseIs()` puts together the property regime and the answer under “Who owned it” (`ow`, `how` for the home). Joint tenants (`jt`) exist only in England and Wales and in Ireland, and take a home out of `calc()`. Not known (`dk`) shows no result.
2. **On top, or part of a share.** `tp: 'in'` counts only where `PARTIN()` says that the rule was read. If the thing is worth more than the share it counts in, `calc()` puts it back on top and names the person in `over`.
3. **The suggestions** (`moves()`) are tried with `calc()` itself, one change at a time. Only a change that leaves nobody short is shown.
4. **A rule about wills** goes into `NOTES` with its article and the `w` mark of its source. Where no rule was found, the sentence says so and has no article. The wiki shows the same list.
5. **Equal parts and fractions.** `asWill()` turns the shares set by law into percentages without rounding them, and the draft writes “in equal parts” or a fraction such as 2/9 where two decimals are not enough. What a person types stays as typed.
6. **The words of the draft** come from what the research read in each law and are not a notary's formula. Change them only in all six languages, and read them in the official one.

## Property in a second country

`src/abroad.js` works only from `at`, the country chosen for a property. No `at` means the country of residence.

1. **The tax there.** Each person's part of the property, before debts, goes through the tax of that country as if it were the whole estate. Germany reduces the tax-free amount in proportion (§ 16(2) ErbStG). France uses the average rate of the whole estate when the deceased lived in Spain (treaty of 1963).
2. **What the country of residence takes off.** For each person: the smaller of the tax paid there and its own tax multiplied by the part of the property in what the person receives, both before debts. This is the calculation of the French form 2740, and the principle is the same in Italy, Germany, Spain, the United Kingdom and Ireland. Spain takes it off before the discount of the region. Between France and Spain the property is left out instead. Luxembourg and Portugal never tax it.
3. **What is missing is not a figure.** If the tax there is unknown for a person, so is what comes off.
4. **Who is not taxed on what is abroad.** `spared()` in `src/engine.js`: in the United Kingdom everybody, if the deceased was not a long-term resident (`ltr`); in Spain an heir who lives elsewhere (`px[i].n`); in Ireland the same, if the deceased does not count as resident either (`nir`). `farOf()` gives the part of each person that is left out, debts spread over everything. Where `ltr` or `sltr` (the spouse) is not known, `unsure()` in `src/ui.js` writes the other result next to the one shown.

## The code of a profile

`ICT1.` is the exported file, made smaller and written as text. `ICT0.` is the same without making it smaller, for older browsers. `ICT2.` is one of the two, locked with AES-GCM and a key made from the password with PBKDF2-SHA-256, 600,000 rounds. What comes out goes through `clean()` like a file. The app never keeps the password. A change of format needs a new number, and the old ones must still open.

## Testing

- `npm test` runs the rules, the golden cases and the translations. The commit hook runs it too.
- Documents have one line for each paragraph, never cut at a fixed width. `node tools/unwrap.mjs` puts them right, and `npm test` fails if a paragraph is cut.
- `npm run build && python3 tests/test_browser.py --parallel` runs the page in Chromium.
- `tests/golden/cases.json` holds approved results. Change it only on purpose, with `node tools/make-golden.mjs`, and read every changed figure.
- `python3 tools/check_links.py` opens every source address. Run it before a release; it needs the network, so the tests leave it out. It always ends, also when a site is stuck, with a summary by country and the rules whose page did not open. “No answer” means the site took too long or was busy (502, 503, 504), not that the page is gone: open the page in a browser. `python3 tests/test_links.py` tests the check itself.
- **Pages that refuse the program.** Before handing over a release, open in a normal browser every page that the link check lists as refused, failed or without an answer. Check two things: the address works, and the page still says what the rule says. Claude does this in the browser that giopas set up for this project, and giopas can watch. A check against robots is never worked around: that page goes on a short list for giopas to open. The pages listed “To open by hand” in the report twice a month are handled in the same way when its issue is gone through.
- A bug found in use gets a test that reproduces it.
- The security check is part of `npm test` and of the browser tests: see below.
- Test families are invented.

## The check of the sources

`.github/workflows/sources.yml` runs `tools/check_sources.py` on the 1st and the 15th of each month, and by hand with `gh workflow run sources.yml`. It opens the pages in `sources.json`, except those that do not answer GitHub, compares it with the last time and writes the report in an issue assigned to giopas. It never changes a file.

- **Closing the issue accepts the pages as they are.** The next check then starts from there. While the issue stays open, the next check updates it and keeps every change not yet read. It also stays open while some pages can only be opened by hand. With nothing left for a person, it is closed at once and only shows that the check has run. Only the issue written by the last run counts: closing or reopening an older one accepts nothing.
- **What counts as a change.** Each sentence, and each row of a table, is kept as a fingerprint. Of a page that changed, up to three new sentences are kept as text, for the report. A page that differs is read twice, and only what is there both times counts. That leaves out counters and boxes that change at every visit, not a news box that changes once a day. Laws, official pages and any page with a new figure come first. Other changes are listed at the end.
- **What it cannot read** is listed under “To open by hand”. Do not work around a site that refuses programs.
- **What does not answer GitHub.** gesetze-im-internet.de, where every German law in the app is, and the German search for new laws do not answer GitHub's computers. They do answer a home connection. The check on GitHub leaves them out and says so in each report. To read them, run `python3 tools/check_sources.py --home` on this computer when a report arrives and before a release. It shows what changed and keeps it until you run it again with `--accept`. The German state's open interface (rechtsinformationen.bund.de) was tried on 31 December 2026: it did not have the Civil Code or the inheritance tax law yet.
- **Newer editions.** For pages that are not laws, it tries the same address with a later year.
- **New laws** come from the official collections of the United Kingdom, Germany, Spain and Ireland, by title (`SEARCHES`). If a search stops working, the report says so.
- **Two jobs.** The one that opens other sites can write nothing. The one that writes the issue opens no site. Text and errors from a site are always shown between backquotes, so that it cannot be a link, a picture or a mention.
- **The fingerprints** are kept with the run for 90 days. If two months go by with no change in the repository, GitHub stops scheduled workflows and writes to giopas: turn it on again under “Actions”. If the fingerprints are lost, the next check is a new starting point and says so.
- **On this computer:** `python3 tools/check_sources.py --out sources-check/1`, then add `--state sources-check/1/state.json` to compare. `python3 tests/test_sources.py` tests it without the network. On GitHub it runs only from `main`.

When giopas passes on a report, read each page, correct the rule, its source and its tests, and move `config.checked` only when all of them have been read.

## Security check

Part of every release. `npm run security` runs the first part alone; `npm test` and the release workflow always include it, so a version that fails is not published. `tests/security.test.mjs` checks that:

- the page has its security policy: no contact with other sites, and only the app's own scripts, recognised by a fingerprint that `build.mjs` writes;
- nothing is loaded from another address, and the code has no way to send data;
- text is never run as code, and every address is https;
- the app needs no package from others;
- the GitHub workflows can only read, except the jobs that publish, and use actions fixed to an exact commit;
- the repository has no password, key, private email address, personal folder or exported profile.

`tests/test_browser.py` then checks, in a real browser, that a request to another site is refused, that a script added to the page does not run, that a hostile profile file does nothing, and that no test makes the page contact anything.

Before each release Claude also does by hand what a test cannot:

1. read the changes since the last release and ask what a hostile file, link or contributor could do with them: every text from a profile goes through `clean()` and `esc()`;
2. look for secrets and personal data in the whole git history, not only in the current files;
3. have the changes read by a Claude that did not write them, with only the diff and these rules, and settle each finding before the hand-over;
4. see whether the actions and Playwright have a newer version. To move one, put the new commit and its version in every workflow;
5. write the result in the release note, in plain words, with what was found and what was not checked. Update "Is it safe?" in the README.

Known and accepted: saved families are not encrypted in the browser, and any other page published at giopas.github.io shares the same browser storage. So nothing by someone else is ever published there. The policy cannot stop another site from showing the app inside a frame, because GitHub Pages does not allow that setting.

## Git and releases

- **Version numbers.** A new 0.x version is for a new country or a major change to the engine. A very large change to the engine could be x.0.0. Everything else is 0.x.y.

- Conventional Commits, one logical change each. Never `git add -A` blindly.
- Never commit real names, real amounts, exported profiles, transcripts, personal paths or AI working folders.
- To release: bump the version in `package.json`, move `[Unreleased]` to `[X.Y.Z] — date — a few words` in `CHANGELOG.md`, add the row in `ROADMAP.md`, run every test and the security check, check the links and open in a browser the pages that refuse the program, retake the pictures with `python3 tools/shots.py`, reread and remake the video (see "The video"), update `WORKPLAN.md`, then:

  ```
  git status --short
  git checkout main && git merge --ff-only feat/vX.Y.Z && git tag vX.Y.Z && git push origin main vX.Y.Z
  ```

- **Every hand-over is a complete release.** Before giopas pushes, Claude does all the steps above in the working copy, shows the release note, says what is missing from the version, and gives one block of commands that covers the merge, the tag and the push. The tag publishes the release and the app. giopas can still push a branch alone, and decides when to release.
- The release workflow tests, builds and publishes. If a test fails, nothing is released.

## The video

A two-minute video presents the app. The README links to it, `.../video/` plays it, and each release has the file. The video itself is never committed: GitHub makes it again for every version tag.

At every new version, before the hand-over:

1. Change the version in `package.json`. From then on `npm test`, and so every commit, fails until the video has been reread.
2. Run `npm run video`. It builds the app, takes the pictures again and reads from the app the facts the video says, such as the shares and the taxes of the examples. It names each fact that has changed.
3. Open `video/output/all-scenes.png` and reread every scene next to `video/script.toml` and the changelog of the version. The check knows only the facts listed in the script: a new feature worth a mention, a button with a new name or a clumsy sentence needs a reader.
4. Correct `video/script.toml`. If a fact changed on purpose, correct its check in `video/take_pictures.py` too.
5. Write the new version in `reread_for`, run `npm run video` again and watch the result in `video/output/`. Say in the hand-over what changed in the video, or that nothing did.

The tests on GitHub read the same facts from the app (`python3 video/take_pictures.py --check`), so a version where the video says something the app no longer shows is not published. If the video cannot be made, for example because the voice service does not answer, the app and the release are published all the same with the last video, and the failed job can be run again.

It needs Playwright, Pillow, edge-tts and ffmpeg, none of them part of the app. The voice is Microsoft's "Andrew": the text of `script.toml` is sent there, and nothing else. The pictures use only the example families, in private mode. The video says, as the app does, that it is made with AI, a rough estimate and not legal advice, and that no inheritance expert has checked the rules.

## The wiki

`wiki/` in this repository is the wiki. GitHub keeps wikis in a separate git repository, so `.github/workflows/wiki.yml` copies the folder there whenever it changes on `main`. A change made on the wiki itself is overwritten.

It is up to date at every commit, in three ways:

- The pages with rules, examples and sources are made from the app's own code by `npm run wiki`. The commit hook in `.githooks` runs it, then `npm test`: a commit that fails is refused. Turn it on once per clone: `git config core.hooksPath .githooks`.
- `npm test` fails if one of those pages does not match the code, if a link between pages leads nowhere, or if a guide names a button the app does not have.
- The guides, definitions and feedback pages are written by hand. A commit that changes how the app works also changes them, in all six languages.

The same holds for `README.md`. Before every hand-over, read the README and the wiki from top to bottom as someone new to the app: they describe the version being released, in the same plain language as the release notes. `npm test` fails if the README or the first page of the wiki leaves out a country.

## Plain language

Everything people read is in plain language: the app in all six languages, the release notes and the documents.

- Say what happens to whom. "Everything goes to the children", not "the descendants exclude the other successors".
- When a legal name helps someone look a rule up, put it after the plain words, in brackets: "the use of the home for life (usufruit)".
- Short sentences, one idea each. `tests/i18n.test.mjs` refuses a list of legal words that have a plain equivalent.
- A release note is written for someone who uses the app and has never seen the code: what they can do now, what was wrong and is fixed, what to watch out for. Tests, file names and workflows stay out of it.

## What we say about checks

So far no inheritance expert has looked at the rules or the results of any country. The work is done on a best-effort basis, without liability, and comments and corrections are welcome. The app, the printed copy, the README, the wiki and the release notes say so. Change it for a country only when an expert has really read it.

## Writing style

Plain sentences, sentence case, no marketing words, no dashes as connectors. The README presents the app and carries no "what's new".
