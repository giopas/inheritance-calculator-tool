# Work plan

The living plan: where we are, what is left, the decisions in force. A new session reads this first, then `DEVELOPMENT.md`. Finished items are deleted; `CHANGELOG.md` and git hold the history.

## Where we are

- Released and checked: v0.4.0 (30 December 2026). Every workflow passed, the file in the release is the one the code builds, the app opens at its address, and the wiki matches `wiki/`.
- Released and checked: v0.4.1 (30 December 2026). Every workflow passed, the file in the release is the one the code builds, the app opens at its address, and the wiki matches `wiki/`.
- Ready, waiting for giopas to push: v0.4.2 and v0.4.3 (see `CHANGELOG.md`). Next: v0.4.4, the layout and working-method review, then v0.4.5, tax in a second country. Contents of v0.4.0: Germany, Spain (Civil Code, regional inheritance laws, tax of every region) and Portugal; property regimes and assets from before or after the wedding; separate properties; "?" explanations shared with the wiki; the protected minimum next to each percentage of a will; everyone in the chart, which stays in sight; the country chosen by habitual residence; only the relevant sources in the printed copy. No approved result of the five earlier laws has changed.
- v0.3.1 and v0.3.0 were checked on 30 December 2026: every workflow passed, the file in the release is the one the code builds, and the wiki matches `wiki/`.
- v0.2.0 was checked on 30 December 2026: every workflow passed, the file in the release is the one the code builds, the app shows the new texts, and the wiki matches `wiki/`.
- v0.1.0 was checked on 30 December 2026: every workflow passed, the file in the release is the one the code builds, the app opens at its address, and the wiki matches `wiki/`.
- Before the first release the drafts were numbered 0.1 to 0.5. They were never published; the numbers in old commits mean nothing.

## What is left

Link check of 30 December 2026, on giopas's Mac: every page answered except three on bofip.impots.gouv.fr, which timed out twice. Those rules now point to Service-Public (two) and to LégiFiscal (the value of the use for life, whose table is the one the app uses). Three rules on notaires.fr refused even a normal browser and now point to other pages. One page on lawscot.org.uk turns scripts away: giopas opened it in a browser, and it supports the rule.

Link check of v0.4.0, same day and same Mac: six German pages on gesetze-im-internet.de cut the connection, although they open in a browser. The check now asks each site for two pages at a time, waits and tries again. giopas sent their text (BGB 2247, 2325, 2329; ErbStG 5, 13d; BewG 14), compared with the app: nothing contradicts it. One Spanish page refused even a normal browser and now points to the Civil Code on boe.es, arts. 1344 to 1357, reread there. The Portuguese dissertation was read too: writers hold three views on gifts to the spouse; the app follows the first (not evened out, counted on the free part), and gives the same result as its worked example.

Link check of v0.4.1, same day and same Mac: two Luxembourg court rulings on download.data.public.lu are gone (404), so files there should not be used as sources. Both rules now point to ruling 161/2020 on Juricaf, reread for this: it values the assets on the day of the death (art. 922), and applies arts. 1094 and 1527 to children of an earlier marriage. giopas then sent the text of arts. 922 and 1527 and the address of the Civil Code on Legilux (version of 1 January 2020, which the app now links to; check whether a newer one exists), which replaces the ruling as a source and confirms both rules. Art. 1527 covers children one spouse already had on the wedding day, born inside or outside a marriage. Art. 922: a gift sold before the death counts at its value on the day of the sale, or at the value of what was bought with the money: the form now says so for Luxembourg. One point still has no page that opens: that a property counts at its full value when only the use was given (Cour d'appel, 7.12.2016, no 42780). Look for a lasting page. Six other pages refuse the script and open in giopas's browser.

Still "to be confirmed" (`D`):

- The French budget law for 2027: adopted on 18 December 2026, before the Conseil constitutionnel (2026-919 DC) when read on 30 December.
- The Italian budget law for 2027: approved on 29 December 2026, not yet in the Gazzetta Ufficiale when read. Read its final text on inheritance rates.

Sources with a link that should become legal text (`L`):

- The French articles. Legifrance shows a check for robots, so Claude read the rules on public and notaries' pages instead. giopas can open them in a browser.
- Luxembourg arts. 920 to 930, except art. 922. Legilux does not allow automatic reading. The rules were read in a guide by lawyers and in a ruling of the Cour de cassation (161/2020, on Juricaf because the court's own address answers 404), which replaces TAL-2024-06186.
- Italian mortgage and cadastral taxes: read on a notary's site.
- In France, gifts count at their value when the estate is divided (justice.fr). The app asks for the value on the date of death. Decide whether to say so.
- Luxembourg art. 1094 was read in the 2018 consolidated code: check the current one.
- A legal reader for each country, and for the French and English terms. No country has had one so far, and the app says so.

Whose child each one is:

- Luxembourg, tax of a child of the spouse who was not adopted: 15%, as "any other person" on Guichet.lu, which does not name the case. Same for gifts (14.4%).
- Gifts to a surviving spouse, when the law divides the estate. France, spouse who chooses to own a share: corrected in v0.4.2 (arts. 758-5 and 758-6): a quarter of the estate plus the advances, minus the gift, and never more than what is left once the protected shares are safe. Checked against the examples of gdroit.fr, AUREP and the 121st Congress of notaries. One gdroit.fr page takes the gift off the second amount instead (60,000 where the app gives 30,000): a reader should look at it. Not calculated: the same rule for the use for life and for a will that covers only part; a warning appears. Luxembourg: ruling 161/2020 says that a spouse who received gifts cannot claim the share of art. 767-1 too, in a case with children of an earlier marriage and a contract that gave everything to the survivor. Whether this holds in every case has to be read. Until then a warning appears.
- Luxembourg, art. 1098 of the Civil Code: repealed by the law of 26 April 1979 (text sent by giopas), so it limits nothing.
- Italy: the 6% for the spouse's child rests on affinity through marriage. For a civil union, whether affinity exists is debated: the app uses 6% there too.
- Italy, adoption in special cases (art. 44 of Law 184/1983): the effect on the adopter's relatives has changed over time. The app says nothing about it.
- France, art. 1098 for children of another relationship: explained, not calculated.
- A child of a spouse who died before, or was divorced, is entered as a friend.

Italy, bare ownership and use for life:

- A home bought in someone else's name (v0.4.3) rests on the text of art. 809 Civil Code and art. 1, paragraph 4-bis, D.Lgs. 346/1990. The rulings were read in summaries only: Cass. SU 9282/1992, 17604/2015, 11496/2010, 21569/2026.
- When the spouse keeps only their own half of the use for life, no ruling was found on the value of the gift. The notaries' study 81-2023/C says that the other half ends, but the part on its value could not be read. The app explains the case and shows no figure. For an expert.
- Part of the price paid by the deceased: Cass. 10759/2019 counts the matching share of the home, Cass. 16329/2024 (and 2149/2014) does not. Explained, not calculated.
- The use for life that the deceased paid for the spouse can be a gift to the spouse. Not counted, and said under Limits.
- Home bought in a child's name in Luxembourg, Germany, Spain, Portugal, England and Ireland: not researched. France: art. 751 CGI explained, not calculated.
- The table for 2027 (decree of 24 December 2026) was read on a news site. The Finance Department's page did not open. The numbers match the 3.4% rate and two values quoted elsewhere. Read the decree in the Gazzetta when it is there.
- That the gift counts at its full value rests on Cass. 14747/2016 and 20387/2008, read in a legal magazine. The notaries' study 81-2023/C prefers other solutions in some cases.
- If the husband or wife also keeps the use after the death, Cass. 18211/2020 counts only the bare ownership for the advance on a share. Not calculated.
- A will with a use for life: the choice of art. 550 is explained, not calculated. It needs a decision on how to show two possible outcomes.
- The tax is worked out with the percentages of the table. With the official number, which is cut to two decimals, it can differ by a few euros.

Germany, Spain and Portugal, information not found (the app says so):

- Portugal: whether the child of a spouse or partner, not adopted, pays the 10%.
- Portugal: whether gifts to the spouse are evened out. Legal writers disagree. The app counts them on the free part. The press reports that the 0.8% on homes given from the age of 60 ends in 2027: the published text was not read, so 0.8% stays.
- Spain: the tax on gifts made in life, region by region, and the tax of a registered partner where the region's rule was not found.
- Spain, Navarre: how the band above 7,813.16 applies to siblings and further relatives.
- Spain, Balearics: the tax of the spouse's child.
- Aragon and Castile and León: the 2027 laws were read on a tax news site, not in the official bulletins.
- Germany: the 2027 table for the value of a use for life on the ministry's own site, and the outcome of the case on the inheritance tax (1 BvR 804/22).
- Germany, § 2327 BGB: how a person's own gifts count is our reading of the text.

Law and tax of different countries (v0.4.1), information not found:

- Luxembourg: whether the share free of tax is the one of Luxembourg law or of the chosen law. No figure where the two differ.
- German law with the property regime of another country: whether the spouse gets the extra quarter of § 1371 BGB. CJEU C-558/16 says it belongs to inheritance law, but does not settle this case. Not counted, and said.
- How each country values a use for life created by a foreign law. The tax leaves it out, and the app says so.
- The tax of a second country on property located there needs the place of each asset. Proposed for a 0.4.x version, giopas to confirm.
- The French budget for 2027 changes life insurance: read again once it is promulgated.

For Ireland, points for that reader:

- With only grandchildren left, the spouse's legal right share is taken as 1/2: s. 111 speaks of children, not of all descendants.
- An advance to a child (s. 63) changes the shares of the children only. The app puts it at the value entered, and the person chooses whether it counts.
- When a will gives the spouse too little, the app takes the missing part from everyone else in proportion.
- If Irish law applies and there are assets in France, can children left out ask for the share of art. 913? The app says nothing about it. The question is whether a claim under s. 117 is a protected share in the French sense.
- The rate and the tax-free amounts were read on Revenue's pages. The Finance Act that confirms the amounts of 7 October 2026 was not read.
- Stamp duty rates: Revenue's page did not open, so no rate is given.

GitHub's own steps in the workflows are fixed to versions that work. Newer major versions exist (setup-node v7, upload-pages-artifact v5, deploy-pages v5, configure-pages v6): read what changed and move them in a small release.

Checks waiting for giopas:

- The chart that stays on top, on a real iPhone and Android phone, with the keyboard open.

- Print or save as PDF on a real iPhone, on Android and in Safari on the Mac. Claude tested it only in Chromium.
- The web address on a real iPhone and Android phone: is a profile still there after closing the browser?
- Export on one device, import on another.
- v0.4.3 installed on a real iPhone and a real Android phone: does it open in airplane mode? Claude tested installing and updating only in Chromium on a computer.

## Decisions

| Date | Decision |
|---|---|
| 30 Dec 2026 | The home bought in a child's name, with the use for life kept by the couple, goes into v0.4.3. Decided by giopas. Italy only for now. |
| 30 Dec 2026 | v0.4.4 is the whole layout and working-method review; tax in a second country moves to v0.4.5. Decided by giopas. |
| 30 Dec 2026 | "Which law applies?" opens at the top of the form instead of far down the page. Asked for by giopas (a way back to the amounts on the phone), the place chosen by Claude. |
| 30 Dec 2026 | The app starts in the person's own language and keeps it when a country is chosen. Replaces "choosing a law sets its language". Decided by giopas. |
| 30 Dec 2026 | The phone app looks for a new version at its own address and changes only when the person presses the button. The release keeps a single .html file, which never looks. The first by giopas, the second proposed by Claude, giopas to confirm. |
| 30 Dec 2026 | Order of the next versions: v0.4.2 currencies, v0.4.3 the phone app, which can check for a new version, v0.4.4 tax in a second country, v0.5.0 the check of the sources, then the last sources, v0.6.0 the draft will. Decided by giopas. |
| 30 Dec 2026 | "Which law applies?" feeds the result: shares by the law chosen in the will, taxes by the country of habitual residence. Another country can be entered; then no shares are shown. Decided by giopas. |
| 30 Dec 2026 | The value of the use for life is worked out from the age, asked only when it is needed. Decided by giopas. |
| 30 Dec 2026 | Company shares are divided and taxed at full value; the app explains the relief and does not calculate it. Decided by giopas. |
| 30 Dec 2026 | Every amount shows its currency, and the form says plainly who lived in the home. Decided by giopas. |
| 30 Dec 2026 | The country to choose is that of habitual residence, not the place of death. Said on the first page, in the form, in the wiki and in the README. Decided by giopas. |
| 30 Dec 2026 | The percentages of a will describe what is written, so a will below a protected share can be entered. A warning appears next to the percentage, with a button to correct it. Decided by giopas; the button proposed by Claude. |
| 30 Dec 2026 | The chart shows everyone who receives something, also friends, charities and the State, and stays at the top while scrolling. Decided by giopas. |
| 30 Dec 2026 | The printed copy lists only the sources of the chosen country, and for Spain of the chosen region. Decided by giopas. |
| 30 Dec 2026 | Countries first: v0.4.0 has Germany, Spain and Portugal. Tax steps are v0.4.1, currencies v0.4.2, the phone app v0.4.3. Replaces the earlier plan. Decided by giopas. |
| 30 Dec 2026 | v0.4.1 has the tax steps and nine more cases, v0.5.0 the check of the sources and the draft will (see `ROADMAP.md`). The app always writes the draft, with a warning where the law wants a will written by hand, and in two columns if another language is chosen. Decided by giopas. |
| 30 Dec 2026 | Documents fill the window: one line for each paragraph. Decided by giopas. |
| 30 Dec 2026 | All of Spain is covered: regional inheritance laws and every regional tax. What cannot be found is shown as missing information. Decided by giopas. |
| 30 Dec 2026 | v0.5.0: every two weeks a job on GitHub rereads all sources and reports. Nothing changes without giopas's approval. Decided by giopas. |
| 30 Dec 2026 | v0.3.1 asks whose child each one is, and says that parents and grandparents are those of the deceased. Decided by giopas. |
| 30 Dec 2026 | v0.3.2 shows for each person the tax table that applies, the tax-free amount, the rate and the steps. Taxes due after inheriting are not part of it. Decided by giopas. |
| 30 Dec 2026 | A new 0.x version is only for a new country or a major change to the engine, which could also be x.0.0. The rest is 0.x.y. There is no 1.0.0 in the roadmap. Decided by giopas. |
| 30 Dec 2026 | v0.4.0 adds Germany, Spain and Portugal, with languages and sources. The United States, Argentina and Brazil come later, if enough can be found. Decided by giopas. |
| 30 Dec 2026 | A security check is part of the tests of every release, and is reported in the README and the changelog. Decided by giopas. |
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
| 30 Dec 2026 | Everything people read is in plain language: the app in all its languages, the release notes and the documents. |
| 30 Dec 2026 | No reference to the podcast. The app has example families instead. |
| 30 Dec 2026 | The licence is GNU GPL v3, chosen by giopas on GitHub (before: MIT). |
| 30 Dec 2026 | All code and comments in English. Choosing a law sets its language: Italy Italian, Luxembourg and France French, England English. |
| 30 Dec 2026 | The repository is called `inheritance-calculator-tool` (before: `chi-eredita`). |
| 30 Dec 2026 | French law and the law of England and Wales added; the repository and the app are public. |
| 29 Dec 2026 | Same way of working as the other projects: tests, roadmap, work plan, releases from the changelog. |

Readings taken by Claude, giopas to confirm:

- "English law" means England and Wales. Scotland and Northern Ireland are left out and the app says so.
- "Ireland" means the Republic of Ireland.
- English amounts are in pounds, with no currency conversion.
- The language buttons stay, so a person can read a law in another language. The choice lasts until another law is chosen.
