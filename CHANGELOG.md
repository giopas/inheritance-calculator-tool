# Changelog

All notable changes to this project are documented in this file. Each version's section is also its release note on GitHub, so it is written for the people who use the app.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/). A new 0.x version adds a country or a major change to how results are worked out. Everything else is a 0.x.y version.

## [0.10.0] — 2027-01-01 — Seven more countries: Greece, Malta, Romania, Bulgaria and the Baltics

The app now covers 31 European countries and 33 laws: all of the European Union except Cyprus. **For the countries already in the app, no result changes.**

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Added

- **Greece, Malta, Romania, Bulgaria, Estonia, Latvia and Lithuania.** They have the same things as the others: who inherits without a will, what a will cannot take away, earlier gifts, the tax, and the couples the law recognises. Romania counts in lei, the other six in euro.
- **Greece: the new law.** A law of 2026 changed the shares for deaths from 16 September 2026. Most pages on the internet still show the old ones. With a spouse and one child, the spouse now takes a third. The app has only the new law.
- **Greece and Bulgaria: how long the couple was married.** In Greece it changes the tax of the spouse, in Bulgaria the spouse's share beside siblings. The app asks.
- **Estonia and Lithuania: who needed support.** There the law protects a child, a spouse or a parent only if the deceased had to support them. You tick who did.
- **Malta: a duty on homes and land in place of a tax.** The home that goes to the spouse or the children is exempt.
- **Romania: 1% only when the estate is settled more than two years after the death.** You say if that is the case.
- **Bulgaria: the rate of your municipality.** Spouse, children and parents pay nothing. For the others each municipality sets its own rate, so you type it.
- **Latvia: the fee of the land register**, which is lower for those who lived with the deceased.

### Changed

- **The comparison of the laws** now shows 33 of them.
- **The video and the pictures** were updated for the new countries.

### Still missing

- **Greece: one point is our own reading.** When a parent has died, their part goes to the siblings, or to the spouse if there are none. No court has explained it yet, and the app says so. The relief for a first home is not calculated either, so the tax can be lower. Gifts of money count as sent through a bank: in cash, the tax starts from the first euro.
- **Romania, Bulgaria, Latvia and Lithuania: couples of the same sex.** They cannot marry there. We did not find whether a spouse married in another country inherits: ask a lawyer.
- No draft will for the seven new countries. In Malta a will written only by hand is not valid, and for the others the app does not have their languages.
- Cyprus: its law could not be read yet.
- As before, no inheritance expert has checked any country.

## [0.9.0] — 2027-01-01 — Six more countries, Scotland and Northern Ireland

The app now covers 24 European countries and 26 laws. **For the countries already in the app, one result changes:** England and Wales, when a will leaves only a part of the estate to someone and there are a spouse and children (see “Fixed”).

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Added

- **Poland, Czechia, Slovakia, Hungary, Slovenia and Croatia.** They have the same things as the others: who inherits without a will, what a will cannot take away, earlier gifts, the tax, and the couples the law recognises. Amounts are in zloty, koruna and forint where that is the money of the country.
- **Slovakia has two laws.** A new Civil Code applies to deaths from 1 July 2027 and lowers the protected share of the children. The app asks when the person died.
- **Poland: close family must report.** They pay nothing if they report the inheritance within six months. The app takes it that they did, and you can say they did not.
- **Hungary: the home of the couple.** When there are children, the home goes to them and the spouse uses it for life. The chart and the tax show both.
- **Czechia, Slovakia, Slovenia and Croatia: unmarried partners.** In these four a partner can inherit by law after a time together. The app asks how long.
- **Scotland and Northern Ireland**, each with its own law. In Scotland the spouse first takes the home and some sums, and the spouse and children have legal rights on everything except homes and land. In Northern Ireland nobody has a protected share. Both have a draft will: in Scotland one witness is enough.

### Changed

- **The first page has one list of countries**, in alphabetical order in your language, in place of the buttons. The other lists of countries follow the same order, and so does the page that compares the laws.
- **The comparison of the laws** also shows the part of an unmarried partner where the law gives one.
- **The video** no longer lists every country. It says that the app covers most EU countries.

### Fixed

- **England and Wales: a will for only a part of the estate.** The spouse takes the first £322,000 of the part the will does not mention. The app counted this sum on the whole estate, and gave the spouse too little. Example: £600,000, half of it left to a friend, a spouse and two children. The spouse takes the other £300,000, where the app said £230,500.

### Still missing

- **Scotland and Northern Ireland: some laws are marked “to be confirmed”.** The official site was closed on the day of the check, so they were read from copies.
- In the United Kingdom, a home in one part owned by someone who lived in another follows two laws. The app does not put them together yet, and shows no result.
- No draft will for the six new countries: the app does not have their languages.
- Where a rule was not found, such as the tax of some relatives in Slovenia or of an unmarried partner in Croatia, the app says so and shows no figure.
- As before, no inheritance expert has checked any country.

## [0.8.1] — 2027-01-01 — Who lived where, and a more careful draft will

Corrections after an outside review of the app. No new country. **The example results we keep for comparison do not change.** What can change is the tax in the United Kingdom, Spain and Ireland, once you answer the new questions, small estates in Denmark, and some parts written in the draft will.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Corrected

- **United Kingdom: homes and land abroad.** They are taxed there only if the deceased was a long-term UK resident, that is for at least 10 of the last 20 years. The app always counted them. Now it asks. If you do not know, it shows the tax in both cases, also on paper. Example: one child, £100,000 in the bank and a home in Portugal worth £425,000. The tax in the United Kingdom is £80,000 if the deceased was a long-term resident, and nothing if not.
- **United Kingdom: the spouse.** If the deceased was a long-term UK resident and the spouse or civil partner is not, only £325,000 goes to them free of tax. Before, this was only a note.
- **Spain and Ireland: heirs who live elsewhere.** When a home or land is abroad, the app now asks. In Spain an heir who lives elsewhere pays only on what is in Spain. In Ireland the same is true if the deceased was new to the country, so the app asks that first.
- **The draft will and earlier wills.** The draft always cancelled every earlier will, also one made for a home in another country. Now the app asks first, and writes that sentence only if you want it.
- **Equal parts.** With three, six or seven equal heirs the percentages were rounded, so the draft gave away a little less or a little more than everything. It now says “in equal parts”, or writes a fraction such as 2/9. If you saved a will like this, press “As the law provides” again. Percentages you type stay as you typed them.

- **Denmark: small estates.** The amounts for 2027 came out in December: the surviving spouse can always take enough to reach DKK 980,000, counting their own half. The app now works this out, where before it showed no shares. Example: a couple with one child shared DKK 1,000,000. The spouse keeps their half and gets 480,000 of the other half, the child 20,000. With a will or an advance on the share there is still no figure, because we did not find how the rules work together.
- **Denmark: marriages made abroad.** The app now says when they count.
- **Two links** to sources, for Denmark and Norway, no longer worked and have new addresses.

### Changed

- **The first page** explains which country to choose before the list of countries, not after it.

### Still missing

- Money and shares abroad have no place of their own in the form: for the cases above they are still counted in the tax, and the app says so.
- Someone who left the United Kingdom a few years ago can still be taxed there on everything. The app says so when the deceased had British nationality or a property there, and under “Which law applies?”. It does not calculate it.
- As before, no inheritance expert has checked any country.

## [0.8.0] — 2026-12-31 — Denmark, Sweden, Finland, Norway and Iceland

The app now covers eighteen countries. The five new ones have the same things as the others: who inherits without a will, what a will cannot take away, earlier gifts, the tax, and the source of each rule. **No result of the thirteen earlier countries changes.** As for the others, no inheritance expert has checked them yet.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### New countries

- **Denmark.** With children, the spouse gets half. A will can take away most of it: only a quarter of each share is protected. The tax is taken from the whole estate, with one tax-free amount, and people outside the close family pay more. From 2027 brothers and sisters no longer do.
- **Sweden.** The spouse comes before the children the couple had together, who inherit when the spouse dies too. A child from another relationship can take their part at once. There is no inheritance tax.
- **Finland.** Next to children the spouse inherits nothing, but keeps their half of the couple's property and can stay in the home. Each heir pays tax on what they receive. The amounts are those in force since 2026.
- **Norway.** With children, the spouse gets a quarter and at least a fixed sum. A partner who had a child with the deceased gets a fixed sum too, without a will. There is no inheritance tax.
- **Iceland.** With children, the spouse gets a third. Two thirds of the estate are protected. The tax is 10% above one tax-free amount.

### Changes in the app

- **Kroner, kronor and krónur.** For Denmark, Sweden, Norway and Iceland all amounts are in their own currency. Finland uses the euro. To compare with another currency, type the exchange rate, as before.
- **The example families** use larger amounts in these currencies, so that they stay realistic. If you change country before you change an example, its amounts follow.
- **What the couple shared.** In Denmark, Sweden, Finland and Iceland this is normally everything, also what each one had before the wedding. Half belongs to the survivor and is not part of the estate. The app explains it and asks.
- **Wills.** In these five countries a will needs two witnesses, or in Denmark and Iceland a notary. One only written by hand is normally not valid. The app gives the rules and no draft, because it does not have their languages.
- **A home in one of the new countries.** Sweden and Norway do not tax it. Denmark, Finland and Iceland do: the app says so, and does not calculate it yet.

### What is still missing

The app says each of these where it matters, and shows no figure:

- **Denmark, 2027.** Two fixed amounts of the inheritance law were not found for 2027: the least the spouse can always reach, and the most a will can leave as a child's protected share. For a small Danish estate where you enter what the couple shared, the app shows no shares.
- **Iceland.** We did not find whether the part of the tax-free amount that falls on the spouse is lost for the others.
- **Norway and Finland.** Some laws were read in the text voted by parliament or in an official translation, not in the version in force today.

## [0.7.0] — 2026-12-31 — Switzerland, Liechtenstein, Austria, Belgium and the Netherlands

The app now covers thirteen countries. The five new ones have the same things as the others: who inherits without a will, what a will cannot take away, earlier gifts, the tax, and the source of each rule. **No result of the eight earlier countries changes.** As for the others, no inheritance expert has checked them yet.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### New countries

- **Switzerland.** The shares are the same everywhere, the tax is not. Choose the canton: the app has the tables of all 26. In most cantons the spouse and the children pay nothing. The tables are those of 2026, and of 2027 for Nidwalden: for several cantons we could not check whether 2027 changes them, and the app says so.
- **Liechtenstein.** There is no inheritance tax, and no gift tax.
- **Austria.** There is no inheritance tax, but homes and land pay the land transfer tax. The app works it out.
- **Belgium.** With children, the spouse can use the whole estate for life and the children own it. Choose the region, because Flanders, Wallonia and Brussels each have their own tax.
- **Netherlands.** The spouse takes everything, and the children have a claim in money that they can ask for later. The tax uses the amounts of 2027.

### Changes in the app

- **Swiss francs.** For Switzerland and Liechtenstein all amounts are in francs. To compare with a country in euros or pounds, type the exchange rate, as before.
- **Unmarried couples.** In some cantons and in Belgium the tax depends on how long the couple lived together. The app asks for the years.
- **Married, registered or living together?** The five countries have their own explanation, also for couples of the same sex and couples married abroad.
- **A home in one of the new countries.** Someone who lived in Italy and had a house in Austria, for example, can see the tax of both countries.
- **The draft will** is there for Switzerland, Liechtenstein, Austria and Belgium. In the Netherlands a will needs a notary, so the app gives the rules on wills and no draft.

### What is missing

- **Vaud, Glarus and Ticino** have no figure for some relatives, because we could not read the table or were not sure which rate applies.
- **Fribourg, Graubünden and Lucerne** let the commune add its own tax. Type its rate, or the app says what is missing.
- **Belgium.** Some reductions are explained and not calculated, for example the Flemish one for a bequest to a friend.
- **Homes and land in Switzerland** owned by someone who lived in another country: no figure, because each canton has its own rule. For someone who lived in Switzerland, the Netherlands, Wallonia or Brussels, the app does not say how much of the tax paid abroad is taken off.
- The full list is in the app under Limits, and in the [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki).

### Checks

- **Security.** The security check passed. The page still contacts no other site and sends nothing you enter.
- **Not checked by an expert.** No lawyer or notary has checked any country yet. There is no guarantee.


## [0.6.1] — 2026-12-31 — Married, registered or living together, and the 2027 budget laws

It was not clear which answer a couple should choose, above all a same-sex couple or one that married abroad. The app now explains it for each country. Italy and France also published their 2027 budget laws on 30 December: we read what they say about inheritance and gifts. **No result in the app changes.** Some cases in France have new rules, and the app now explains them.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Couples

- **Which answer to choose.** Under “Partner of the deceased” there is now a part called “Married, registered or living together?”. For each of the eight countries it says which couples inherit like spouses, which ones need a will and, for some countries, what changes for the tax. It covers same-sex marriage, civil unions, registered partnerships, the Pacs and living together.
- **Couples married or registered in another country.** Example: two people of the same sex who live in Italy and married in Spain. In Italy they inherit like any married couple, so the answer is “Spouse or civil union”.
- **One couple, two countries.** A French Pacs can count like a marriage in England and give no share in France. The app now says so next to the comparison of the eight laws, and when the law of another country divides the estate.
- **What we did not find.** For some partnerships registered abroad there is no clear rule. The app says which ones, and sends you to a notary.

### France

- **Gifts of money made in 2027.** Each giver can give each person up to €70,000 free of tax, and up to €150,000 more taxed at 6%. This is for adult children, grandchildren and great-grandchildren, or for nieces and nephews when there are no descendants. The app explains this but counts these gifts in the ordinary way, so the real tax can be different.
- **Life insurance.** For deaths from 1 July 2027, a policy that does not meet new conditions is taxed like the estate. The app takes it that the policy meets them, and says so.
- **Unchanged.** The tax-free amounts and the rates for inheritance and gifts.

### Italy

- **Unchanged.** The 2027 budget law does not touch the rates or the tax-free amounts for inheritance and gifts. The official site has the law only as a scanned document so far, so we searched the text that Parliament approved.

### Sources

- **Pages that could not be checked by a program.** Seven sources were articles on sites that refuse programs. Five now point to the text of the law or to a page of the French Senate, and one was taken out because the law itself was already listed. The seventh, about gifts to the spouse in Portugal, stays: we found no official page that settles that question.
- **Ireland.** The guide on company shares is now the 2025 edition. The relief and its conditions are the same.
- **Still to be confirmed.** The Portuguese budget law for 2027. We did not find the published text.

### For those who work on the project

- **German laws.** The site of the German laws does not answer GitHub, so the check twice a month could not read them. They are now read with one command from a computer at home, and each report says so.

### Checks

- **Security.** The security check passed. The page still contacts no other site and sends nothing you enter.
- **Not checked by an expert.** No lawyer or notary has checked any country yet. There is no guarantee.

## [0.6.0] — 2026-12-31 — A list of what you own, and a draft will

Write down what you own, say who should receive each thing, and see whether everyone gets at least what the law protects. The app then writes a first draft of the will.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### A list of what you own

- **Down to single things.** Homes, accounts, earrings, a painting. Each has a name, a rough value and a few words to recognise it. Something without a price can stay without a value: it is in the will and counts as zero.
- **Who owned it.** Say whether something belonged only to the deceased or to others too. The draft then writes “only my part” where needed.
- **England and Wales, and Ireland.** A home owned as joint tenants goes to the other owner, whatever the will says. The app now asks, and leaves such a home out of the shares. It does not calculate the tax that can still be due on it, and says so. If you do not know how a home is shared, the app shows no result, because the two cases differ.
- **On paper.** The list prints on its own.

### Who receives what

- **The sum for each person.** Single things and everything else, next to the share the law protects, with how much is missing if it is too little.
- **A way to put it right.** If giving one thing to someone else is enough to respect every protected share, a button does it.
- **On top of a share, or part of it.** When someone gets one thing and also a share of the rest, you choose which of the two you mean. The app works out “part of it” for Italy, Luxembourg, Germany and the Spanish Civil Code. For the others we did not find the rule, so the thing always counts on top.
- **If someone dies first.** For each person in the will, choose who takes their place.

### The draft will

- **In the language of the country.** If you use the app in another language, you see the two side by side. On paper, the text to use has a page of its own.
- **It is a starting point, not a finished will.** In Italy, Luxembourg, France, Germany and Spain, a will made without a notary is valid only if you copy all of it by hand and sign it. In Portugal you need a notary. In England and Wales and in Ireland you can print it and sign it in front of two witnesses. The app tells you which case is yours. For Galicia we could not confirm that a will written by hand is valid, so the app sends you to a notary.
- **What to settle first.** A list of what is missing or unclear, and what to know about wills in that country, with the sources. What we could not find is said there too.
- **What it does not cover.** Guardians for children, conditions, funeral wishes, digital accounts and animals. It is for one person, not for a couple together.

### What stays the same

- **Results.** Families you saved give the same results as before, unless you change something in them.

### Checks

- **Security.** The security check passed. A second reading of the changes, by a Claude that had not written them, found no way for a profile file to do harm. It found eleven other points, such as percentages rounded in the draft, and all are corrected. The page still contacts no other site and sends nothing you enter.
- **Not checked by an expert.** No lawyer or notary has checked any country yet, nor the words of the draft. Ask one to read your will before you sign it. There is no guarantee.

## [0.5.0] — 2026-12-31 — The sources, read again twice a month

Laws change. Twice a month, a program on GitHub now opens every page behind the rules of the app and lists what is different. A person then reads the changes and decides whether a rule in the app changes. There is also a short video about the app.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### A check of the sources

- **When.** On the 1st and the 15th of each month.
- **What it looks at.** The pages of all eight countries. It lists the pages that changed, the links that no longer open, the guides that seem to have a newer edition, and new laws by their title in the official collections of the United Kingdom, Germany, Spain and Ireland.
- **What it cannot see.** Some sites do not let a program in: a person has to open them, and the list says which ones. It cannot tell whether a change matters, so some entries will be about nothing. For Italy, France, Luxembourg and Portugal we found no official search for new laws that a program can use. There, only a change on a page already linked is seen.
- **It changes nothing by itself.** No rule and no figure in the app changes without a person who has read the source.
- **Where to read it.** Each list is public, on the [page for reports](https://github.com/giopas/inheritance-calculator-tool/issues?q=%22Check+of+the+sources%22).
- **Your data.** The check runs on GitHub, not in the app. The app still contacts no other site.

### A video

- **The app in two minutes.** [A short video](https://giopas.github.io/inheritance-calculator-tool/video/) shows how the app works, from choosing the country to the taxes. It is in English, with captions. The families in it are invented and the voice is made by a computer. It is made again with every version.

### The app itself

- **Same results.** No rule and no figure changed in this version.

### Checks

- **Security.** The security check passed. The program that opens the pages of others cannot write anything in the project, and it keeps only fingerprints of the pages. The list quotes a few new sentences from those that changed.
- **Not checked by an expert.** No lawyer or notary has checked any country yet. The results are a rough idea, with no guarantee.

## [0.4.5.1] — 2026-12-30 — A name for each gift

You can give a name to each gift, go back to the first page or share the app from the result, and the part “If the survivor dies later” is simpler.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Names

- **A name or an address for each gift.** For example “Flat in Lisbon” or “Money for the shop”. It takes the place of “Gift 1” in the form, and it appears in the result and in the printed copy. As with the other names, the button to share the app and the reports to the author leave it out.
- **Homes and land abroad.** If you gave a name to a property in another country, it now also appears next to the tax there.

### Next to the result

- **“Back to the first page”.** The first page has your families, the country and the examples. In private mode the button asks for a second press, because everything you entered is erased.
- **“Share the app”.** The same button as at the bottom of the page. It sends only the link and a short description, nothing you entered.

### If the survivor dies later

- **Only this estate.** The app no longer asks what the survivor already owns. It shows what the survivor receives from this estate, life insurance included, where it goes next, and what each child has in all.
- **No taxes for the second death.** They depend on everything the survivor owns, so a figure based on one part would be wrong. For the full picture, start a new family for the survivor and enter everything they own.
- **Different figures.** In this part the amounts are lower than in 0.4.5, because the survivor's own property and their half of shared property are left out. A figure you typed there in a saved family is ignored. All the other results are the same as before.

### Corrected

- **Italy, steps of the tax.** When a will leaves the use of the home to one person and the home has a low cadastral value, the steps of another heir could show a small amount below zero. The tax itself was right.

### Checks

- **Security.** The security check passed. The page still contacts no other site and sends nothing you enter.
- **Not checked by an expert.** No lawyer or notary has checked any country yet. The results are a rough idea, with no guarantee.

## [0.4.5] — 2026-12-30 — A home in another country

Say where each home or piece of land is, and the app shows the tax there and what the country of residence takes off for it. You can also give names to people and homes, share the app with a button, and move a family with a code. Private mode comes first, and the printed copy has page numbers.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Homes and land in another country

- **“Where it is”.** Each property now has a country. At first it is the one where the deceased lived. For Spain you also choose the region.
- **Both taxes.** Under “Estimated taxes” you find the tax in the other country for each person, what the country of residence takes off, and the total of all the countries.
- **How it works.** The country where the property is always taxes it. Italy, France, Germany, Spain, the United Kingdom and Ireland then take off the tax paid there, but never more than their own tax on that property. Luxembourg and Portugal do not tax homes and land abroad. Between France and Spain a treaty says that only the country where the property is taxes it.
- **Example.** Someone who lived in Italy leaves €600,000 to a sister: a home worth €250,000 and savings of €100,000 in Italy, and a house worth €250,000 in France. The tax in France is about €103,000, and on everything together Italy asks €30,000. Italy takes off €12,500, its own tax on the French house. The taxes on passing on the Italian home are added.
- **A seventeenth example family,** “A sister, and a house in France”.

### Names and page numbers

- **Your own names.** You can type a name for each person, and a name or an address for the home, each property and each single item. They take the place of “Child 1” or “Property 1” in the form, the result and the printed copy. In the results and in the table of the printed copy, “Child 1” stays next to the name. The chart shows the names of the people, cut if they are too long.
- **Where the names go.** Nothing is sent anywhere. But the printed copy, the exported file and the code hold the names you typed. The button to share the app and the reports to the author leave them out.
- **Page numbers.** The printed copy and the PDF show the page and the total, such as 1 / 4. This works in Chrome and Edge, version 131 or later. Firefox and Safari, also on the iPhone, do not support it yet.

### Share and move

- **Share the app.** A button on the first page and under the results sends the link and a short description in your language, for example with WhatsApp. Nothing you entered is in it. The small preview with the app's icon is made by WhatsApp from the page, and is the same in English for everyone.
- **A family as a code.** “Copy as a code” gives you a text to paste in the app on another device. It holds the whole family, like the exported file.
- **With a password.** You can leave it empty, but we recommend one. The code then opens only with that password. The app does not keep it: if it is forgotten, no one can open the code. Without a password, anyone who has the code can read it.

### Private mode first

- **Private mode is now the first choice** on the first page. Nothing is saved, as before.
- **Save as a profile.** If you started in private mode and want to keep the family, press this button at the top or under the result, and write a name. Until you do, nothing is saved.

### Changed

- The button “Copy summary” is gone. A result leaves the app only when you choose it, as a PDF or as a family with a password, so that it does not end up in a message by mistake.
- Italy no longer adds its 3% for passing on property to a home that is in another country, once you say where it is.
- Luxembourg and Portugal leave out each property abroad, so a will that gives it to one person changes the tax of that person only. In Luxembourg this replaces the field “Of which property outside Luxembourg”, which stays only in families where you had filled it in.

### Is it safe?

The security check passed. The page still contacts no other site. Two links can open another app, WhatsApp or your mail, and only when you press them. We tried damaged codes, foreign texts and a code made to fill the memory: the app refuses them all. A password protects only as well as you choose it: a short one can be guessed.

### Good to know

- **Only homes and land.** Accounts, shares and other things abroad can be taxed there too, but the rules change from one pair of countries to the next. The app says so and gives no figure.
- **Left out in the other country:** debts, past gifts, the use of a home for life and the reliefs for a family home. The tax there can be lower or higher than shown.
- **Not calculated, and said:** Navarre and the Basque provinces when the deceased lived abroad, an unmarried partner, and in some cases the spouse's extra tax-free amount in Germany.
- An heir who lives in another country can owe tax there too. The app does not calculate it.
- If the debts use up everything that the will does not leave to someone by name, the app does not calculate the tax abroad, and says so.
- We tried the page in Chromium only. We have not tried the share button on a real iPhone or Android phone.
- So far no inheritance expert has checked the rules or the results of any country. We do our best, without liability. Comments and corrections are welcome.

## [0.4.4] — 2026-12-30 — A clearer page

The form is shorter and opens in parts, you choose a light or dark look, and the text follows the size set in your browser. No result changes.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Easier to use

- **The form opens and closes in parts.** “The family” and “The estate” are open when you start. Press a title to open gifts, life insurance, the will and the rest. A closed part says in a few words what it holds, for example the number of gifts and their total.
- **Examples in one list.** The sixteen example families are now one menu, “Start from an example”. “Back to my data” still brings back what you had entered.
- **Country and language are two menus** at the top of the page. On a phone they take the place of several rows of buttons.
- **Light or dark.** Under “Look”, choose automatic, light or dark. Automatic follows your device, as before. The first page now follows the look too: until now it was always dark. Your choice is remembered together with your saved families, never in private mode.
- **Sources by topic.** The list is closed at first and grouped: who inherits, the couple and the home, the will, gifts, taxes, and so on. Each group says how many sources it has, and how many still have to be confirmed.

### Clearer questions

- **Gifts already made.** Each gift now has a title over every field. “How this gift counts” explains the choice you made, with a small example. Two children, €100,000 left, and one of them had already received €50,000. If the gift is part of the inheritance received early, that child now gets €25,000 and the other €75,000. If it is an extra, each gets €50,000. When the choice changes nothing for your family, the app says so. For a friend, a charity or a public body the question no longer appears, because it never applied to them.
- **Life insurance.** The app asks who receives the money, that is the beneficiary named in the policy, and how much the insurer pays them.
- **Who gets the use of the home for life, in an Italian will.** The spouse is not one of the choices, and the app now says why: the law normally already gives them the right to live in the family home for life, without a will. It also says that it does not calculate a will that leaves this use to someone with a protected share, such as the spouse or the children.

### Chart and figures

- **The chart is now on the printed copy and in the PDF.** It stands at the top, in colors for white paper, with the three main figures: the estate after debts, the protected share and the free share.
- **Why two figures add up to more than the estate.** When there are gifts already made, a note under the figures says how much the law adds. Example in Italy: a spouse, one child, an estate of €600,000 and gifts of €60,000. The protected share (two thirds) is €440,000 and the free share is €220,000, because both are worked out on €660,000.

### Easier to read

- **The text follows the size set in your browser.** Before, that setting had no effect. The words inside the family chart keep their size.
- **Clearer borders** around fields and buttons, and a darker red for links on a light page.
- **Screen readers** now hear a short summary and any warning when the result changes, not the whole result again.

### On your phone

- **You see which version you have,** on the first page and at the bottom, with a link to what is new.
- **After an update, the app says so once.** Saved families stay.

### Is it safe?

The security check passed. The page still contacts no other site and sends nothing you enter. The app looks for a new version in the same way as 0.4.3, at its own address.

### Good to know

- We tried the page in Chromium only, at the size of a phone and of a computer. We have not tried it on a real iPhone or Android phone, or with a real screen reader.
- So far no inheritance expert has checked the rules or the results of any country. We do our best, without liability. Comments and corrections are welcome.

## [0.4.3] — 2026-12-30 — On your phone, also without internet

You can install the app on a phone or a computer. It opens without internet, and tells you when a new version is out. It also starts, and stays, in your own language.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### New

- **Install it.** The steps for iPhone, iPad, Android and computers are at the bottom of the first page, in six languages.
- **Use it without internet.** Open the app once with a connection. After that it opens anywhere, also in airplane mode.
- **New versions.** When there is a connection, the app checks whether a new version is out. A message appears, and nothing changes until you press “Update now”. A button on the first page checks at once.
- **Nothing you enter is sent.** The check only asks the app's own address for its latest files.
- **Easier to change language.** “Change language” now stands above the six languages, on the first page and on the results page.
- **It starts in your language.** The first page uses the language of your browser. If the app does not have it, the time zone of your device suggests one: French in Luxembourg, for example. Otherwise it starts in English. Nothing is asked and nothing is sent.
- **It stays in your language.** Choosing a country no longer changes the language of the page. If you pick another language, the app remembers it together with your saved families, never in private mode. The legal names stay in the language of the country, next to the plain words.

### New for Italy

- **A home bought in a child's name.** The parents had the use for life (usufrutto), the child the bare ownership (nuda proprietà), and the parent who died had paid the price. Add it under “Gifts already made” and tick the new box. The home is not divided among the heirs, but it counts as a gift already made to that child. The app asks what the spouse still uses for life: nothing, their own half, or all of it.
- **Example.** A parent leaves €400,000, a spouse aged 68 and two children. A home worth €200,000 was bought in the name of Child 1. If only the parent who died had the use, Child 1 gets nothing more, and the spouse and Child 2 get €200,000 each. If the deed says the use passes to the spouse, Child 1 gets €60,000 and the others €170,000 each.
- **No gift tax on it,** when the purchase already paid registration tax in proportion to the price or VAT.
- **What we could not settle.** When the spouse keeps only their own half of the use for life, we found no ruling on how much the gift counts: the app explains it and shows no figure. The courts also disagree when the parent paid only part of the price. For the other countries the app counts the home as an ordinary gift and says so. In France the tax office can also treat the whole home as part of the estate: the app says it, but does not calculate it.
- A new example family shows this case.

### Easier on a phone

- **“Which law applies?” is now at the top of the form.** It opens where you are, with the questions on residence, nationality and the law chosen in a will. Then “Continue with the family and the amounts” takes you on. Before, it was far down the page, with no way back.
- **“Back to the form”.** When you read the result, this link at the bottom of the screen takes you back to the field you used last.
- **Ready-made wills.** The button you chose now stays highlighted, until you change something by hand.

### Good to know

- On an iPhone, iPad or Mac, the installed app does not see the families saved in Safari. Export them first, then open the file in the installed app.
- In private mode, what you entered is lost when you update. The message says so.
- The .html file below stays a single file. It never looks for a new version.
- No other result has changed since version 0.4.2.
- As before every release, a security check looked at the app and found nothing dangerous.
- Installing was not yet tried on a real iPhone or Android phone. If something does not work, please [tell us](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose).
- Made with AI, and not checked by an inheritance expert. A first idea, not legal advice, and no guarantee. Comments and corrections are welcome.

## [0.4.2] — 2026-12-30 — Other currencies, and a correction for France

You can enter any amount in another currency. This version also corrects the spouse's share in France after a gift.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### Corrected

- **France, gifts already made to the husband or wife.** When there is no will and the spouse chooses to own a share, the app now takes the gift off that share, as the law says. Until version 0.4.1 it did not, so the spouse's part was too high. Example: €300,000 left, two children, and an earlier gift of €100,000 to the spouse. The spouse now gets nothing more instead of €75,000.
- **France, large gifts and the spouse's share.** The spouse now never takes from the part the law protects for the children.
- **France and Luxembourg.** A warning appears where a gift to the spouse can still make the spouse's part too high.
- **Luxembourg, gifts sold before the death.** The form now says which value to enter: the one on the day of the sale or, if something else was bought with the money, what that is worth on the date of death.
- **Luxembourg, marriage contracts.** The app now says precisely which children can object when everything goes to the survivor: those one spouse already had on the wedding day.

### New in the form

- **Other currencies.** Press € (or £) next to any amount. Choose the currency, type the amount, the exchange rate and its date. The app converts it and shows both, on the page and in the printed copy. You can type the rate either way round.
- **Old currencies.** For lire, francs, marks, pesetas and the other currencies replaced by the euro, the rate is already there, because the law fixed it.
- **No rate is looked up.** The app still contacts no other site: you type the rate.
- **English law chosen by someone who lives in the euro area.** English law gives the spouse the first £322,000. Type the rate, and the app now shows the result. Before, it showed none.

### Good to know

- For Luxembourg, the app now cites the Civil Code itself for four more rules.
- As before every release, a security check looked at the app and found nothing dangerous.
- Made with AI, and not checked by an inheritance expert. A first idea, not legal advice, and no guarantee. Comments and corrections are welcome.

## [0.4.1] — 2026-12-30 — How each tax is worked out, and more cases

You can now follow every tax step by step. The section on which law applies changes the result, and the app handles many cases it used to leave out.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### New in the result

- **How each tax is worked out.** Under each person, open "How this tax is worked out". You see what they receive, the taxed value, the tax-free amount, each rate and what it adds, earlier gifts, and the discounts of the Spanish regions. Links lead to the pages the rates come from. The printed copy has it too.
- **"Which law applies?" now changes the numbers.** If the will validly chooses the law of a citizenship, the shares follow that law. The taxes stay those of the country of habitual residence.
- **Other countries.** You can enter a residence, a citizenship or a chosen law outside the eight countries. The app does not know those laws: it says so and shows no shares, instead of showing wrong ones.
- **The value of the use for life, worked out for you (Italy, Luxembourg, France).** The app takes the values and ages from your case and asks for an age only when it is needed. You can try other values, and the whole table is still there.
- **When the survivor dies too.** See what each child has after both deaths.

### New in the form

- **Every amount shows its currency.**
- **The home is clearer.** Say whether the couple lived there together, or only one of them.
- **Single items**, such as a car, a painting or company shares, each left to a different person. Company shares are counted and taxed at their full value, and the app explains which relief may exist.
- **Life insurance**, with the person named in it and the tax where there is one.
- **A home left to several people**, each with a percentage.
- **The State, a town or another public body** has its own entry in a will.
- **A property of which the person had only the bare ownership**, because someone else uses it for life (Italy, Luxembourg, France).

### New rules

- **Italy:** the shares when a will leaves someone the use of the home for life, a gift whose use goes on for the husband or wife, and the €1,500,000 tax-free amount for heirs with a severe disability.
- **Luxembourg and France:** gifts of the bare ownership, and marriage contracts where everything goes to the survivor.
- **Ireland:** the tax exemption for the home, the €3,000 a year free on gifts, and gifts received from other people in the same group.

### Results that change

Some taxes are lower than in version 0.4.0, because the app now applies rules it left out. The shares do not change.

- **Ireland:** past gifts are taxed after taking off €3,000 for each year. Someone who had received one gift can pay €990 less, and with two gifts €1,980 less.
- **Luxembourg and France:** for a home given while keeping the use for life, only the bare ownership is taxed.

### Good to know

- **Still missing.** A second country can also tax property located there: the app says so but does not calculate it. When someone lived in Luxembourg and chose a foreign law, we did not find which law sets the share free of tax. Where it matters, the app shows no figure.
- The French budget for 2027 was not in force on 30 December 2026. The app says where it may change something.
- As before every release, a security check looked at the app and found nothing dangerous.
- The documents, the wiki and the release notes now use the whole width of the window.
- Made with AI, and not checked by an inheritance expert. A first idea, not legal advice, and no guarantee. Comments and corrections are welcome.

## [0.4.0] — 2026-12-30 — Germany, Spain and Portugal

Three new countries, each in its own language. The app also asks what the couple owned before and after the wedding, takes as many properties as you need, and keeps the chart in sight while you try things out.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### New countries

- **Germany.** Who inherits, the share close family can claim in money (Pflichtteil), gifts of the last ten years, and the inheritance tax.
- **Spain, all of it.** The Civil Code, and the separate rules of Catalonia, Aragon, Navarre, the Basque Country, Galicia, Mallorca and Menorca, and Ibiza and Formentera. Choose the region for the tax: every region is there.
- **Portugal.** Who inherits, the protected shares, and the tax (imposto do selo).
- **The app now speaks German, Spanish and Portuguese too.** The wiki has a guide in each language.

### Which country to choose

- The country where the person who died had their **habitual residence**, that is where they normally lived. The place of death does not count. The app now says so on the first page and next to the form.

### New in the form

- **Before or after the wedding.** Choose the couple's property regime (in Italy, regime patrimoniale). Where it makes a difference, say for each thing whether it was bought during the marriage, owned before it, inherited or received as a gift.
- **Separate properties.** Add one line for each home or piece of land, with its own value. In a will, each can go to a different person.
- **"?" buttons.** They explain the difficult words with examples, such as a house by the sea or in the mountains. The wiki has the same explanations.
- **The least the law protects, next to each percentage of a will.** If you go below it, a warning on that line says how much is missing. The will still stands until someone claims, so the app lets you write it. One button corrects the percentages.
- Long choices are no longer cut off on a phone.

### New in the result

- **The chart shows everyone**: also a friend, a charity, other relatives or the State. A red frame marks whoever gets too little.
- **The chart stays on top while you scroll**, smaller, so you see at once what a change does. You can close it.
- **The printed copy lists only the sources of the country you chose.** For Spain, only those of the region.
- **A new example family**, "Home bought before the wedding, seaside house after".

### What we could not find

Where a rule or a rate is missing, the app writes "not calculated: information missing" and leaves it out of the total. It does not guess. This is the case for:

- Portugal: the tax of a child of the spouse or partner who was not adopted;
- Spain: the tax on gifts made in life, and the tax of a registered partner. Both change from region to region, and we have not confirmed each one;
- the Balearics: the tax of the spouse's child.

Three more points are less certain, and the app says so:

- Navarre: how the higher rates apply to siblings and more distant relatives;
- Aragon, and Castile and León: the 2027 tax rules come from a tax news site, because we have not read the official text;
- Portugal: legal writers disagree on how gifts to the spouse count.

### Security

- We read all the changes and searched the whole history of the project for passwords and personal data. We found nothing dangerous.
- The app still sends nothing out, has no server and needs no code from others. A profile file made to do harm does nothing in the new fields either.
- These checks are made by the AI that writes the app, not by an outside security expert.

### Good to know

- The results for the families we had already tested in the first five countries are the same.
- If you had saved a family with "other property", it is now "Property 1".
- In Spain the app takes each heir as aged 21 or over, with little property of their own. Otherwise the tax can change.
- Germany's Constitutional Court is looking at the inheritance tax. We found no decision on 30 December 2026.
- We tested printing only in one browser on a computer, not on a real phone.
- **Made with AI.** The code, the texts and the translations were written by an AI (Claude, by Anthropic), guided by one person.
- **Not checked by an expert.** So far no inheritance expert has looked at the rules or the results of any country. We do our best, without liability, and comments and corrections are welcome.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing? [Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose), with invented names and amounts, because everyone can read it.

## [0.3.1] — 2026-12-30 — Whose child is it, and homes given with the use kept for life

Many families have children from more than one couple. The app now asks whose child each one is. In Italy it can also handle a home given to a child while the parent keeps the right to live in it. We have also checked the app for security.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### What is new

- **Whose child is it?** When there is a spouse or a partner, you can say for each child whether they are the child of both, only of the person who died, or only of the surviving spouse or partner, by birth or by adoption. This matters in every country:
  - the children of the person who died all inherit in the same way, whoever the other parent is;
  - a child only of the spouse, whom the deceased did not adopt, does not inherit by law. A will or a gift can still leave them something, and the app works out their tax, which changes a lot from one country to another;
  - in France, if one child is only of the person who died, the spouse gets a quarter and cannot choose to use everything for life.
- **Parents and grandparents: whose?** The app now says that they are those of the person who died. The parents are the grandparents of their children.
- **Italy: giving the bare ownership (nuda proprietà).** When you add a gift, tick "Only the bare ownership" and enter the age the giver had that day. The tax is worked out only on the bare ownership. When the giver dies the use for life ends, so the gift counts at the full value of the home for the shares of the other heirs. The app explains this next to the result.
- **What the use for life is worth.** A table shows, for every age, how much of the value is the use for life and how much is the bare ownership. For example, for a home worth €200,000 and a person aged 70, the use is worth €80,000 and the bare ownership €120,000. The table has the official numbers for 2026 and the new ones from 1 January 2027.
- **Two new example families**, "Children of one, of the other and of both" and "Home given to a child, use kept for life".

### Security

- We checked the app and its code for anything dangerous. We found no password, no personal data, and nothing that sends out what you enter.
- **The app is now locked more tightly.** The page tells your browser to refuse any contact with other sites while you use it, and to run only the app's own code. When you open a source, that site is not told where you came from.
- The automatic steps that publish the app now have only the permissions they need, and use fixed versions of the tools they rely on.
- These checks are now repeated automatically before every release. They are made by the AI that writes the app, not by an outside security expert.

### Good to know

- A will that leaves the use for life to one person and the bare ownership to others is explained in the app, but its shares are not calculated.
- If the use for life goes on for the husband or wife after the giver's death, the gift should count for less. This is not calculated either.
- The numbers for 2027 come from a news site, because the official page could not be opened. We compared them with the official interest rate and they match.
- In Luxembourg and France a gift of this kind is still counted and taxed at its full value.
- The results for the families we already tested are the same. If you had saved a family with "At least one child is from another relationship", the app now marks the first child as only of the person who died: check that it is right.
- In Luxembourg and France an adoption can be "simple". The app gives these children the same tax as the others, which is not always right. The app says when, under Limits.
- For the child of the spouse in Luxembourg, we used the rate for people who are not related, because the official page does not name this case.
- Three French rules now lead to pages that open: the old ones refused visitors.
- Saved families stay in your browser and are not encrypted. Someone who uses the same browser can read them: on a shared computer, use private mode.
- The 2027 budget laws of Italy and France have been voted, but their final official texts were not out on 30 December 2026. They are still marked "To be confirmed".
- **Made with AI.** The code, the texts and the translations were written by an AI (Claude, by Anthropic), guided by one person.
- **Not checked by an expert.** So far no inheritance expert has looked at the rules or the results of any country. We do our best, without liability, and comments and corrections are welcome.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing? [Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose), with invented names and amounts, because everyone can read it.

## [0.3.0] — 2026-12-30 — Ireland, and a copy for the notary

The app now covers a fifth country, Ireland, and you can take the result with you, on paper or as a PDF.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### What is new

- **Ireland.** Choose it like the other countries. You see who inherits with and without a will, the share the law keeps for the spouse, how gifts to children count, and the tax for each person, with the tax-free amounts in force since 7 October 2026. Every rule has a page where you can read it.
- **Five laws side by side.** The comparison, the example families and the "Which law applies?" section now include Ireland too.
- **Print the result, or save it as a PDF.** Press "Print or save as PDF" under the result. You get a clean copy with the family and the amounts you entered, who receives what, the protected shares, the taxes, the reason for each result, what the app leaves out, and where to read every rule. At the foot of every page you find the date, the version and the address of the app, and a reminder that it was made with AI and is not legal advice.
- **In your language.** The copy is in the language you are using: Italian, French or English.

### Good to know

- To get a file, choose the option to save as PDF in the print window of your phone or computer.
- The copy leaves out the name you gave to the family, but it holds your figures. Think about who you give it to.
- Nothing is sent anywhere: the copy is made on your device.
- This is the Republic of Ireland. Northern Ireland has its own rules and is not covered.
- For Ireland the app leaves out some tax reliefs, such as the one for a home you already lived in. The full list is in the app, under Limits.
- The results for the other four countries are the same as before. Three French tax rules now point to pages that open more easily.
- **Made with AI.** The code, the texts and the translations were written by an AI (Claude, by Anthropic), guided by one person.
- **Not checked by an expert.** So far no inheritance expert has looked at the rules or the results of any country. We do our best, without liability, and comments and corrections are welcome.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing? [Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose), with invented names and amounts, because everyone can read it.

## [0.2.0] — 2026-12-30 — Rules you can check yourself

This version is about trust: almost every rule in the app now leads to a page where you can read it. The results are the same as before.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### What is better

- **You can check more of the rules yourself.** Twenty rules that were marked "To be confirmed" now have a page you can open. You find them all in the app, under Sources, and in the [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki).
- **Cash gifts in Italy.** We checked how they count when someone dies: at the amount given, with nothing added for inflation. The app already did this.
- **Cash given to buy a home, in Italy.** The app now tells you that it normally counts as the home, so you should enter what the home is worth.

### Good to know

- Two sources are still "To be confirmed": the 2027 budget laws of Italy and France, which were not final on 30 December 2026. If they change the taxes, the app will be updated.
- Some French, Luxembourg and Italian rules were read on the pages of public bodies, notaries or lawyers, not in the law itself. The app shows which ones.
- **Made with AI.** The code, the texts and the translations were written by an AI (Claude, by Anthropic), guided by one person. No lawyer or notary has checked the rules.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing? [Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose), with invented names and amounts, because everyone can read it.

## [0.1.0] — 2026-12-30 — First version

When someone dies, who gets what? The answer changes a lot from one country to another, and the law is hard to read. This app gives you a first idea in a few minutes, in plain words.

**Open it here: https://giopas.github.io/inheritance-calculator-tool/**

### Please read this first

- **Made with AI.** The code, the texts, the translations and the tests were written by an AI (Claude, by Anthropic), guided by one person. AI makes mistakes. No lawyer or notary has checked the rules.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out of date. There is no guarantee and, as far as the law allows, the author is not responsible for decisions taken or losses suffered because of it. Before you act, ask a notary or a lawyer.

### What you can do

- **Describe a family and see who inherits.** Enter the partner, children, parents and siblings, the home, the savings and the debts. A family tree shows each person's share.
- **Choose the country.** The app knows the rules of Italy, Luxembourg, France, and England and Wales. It also compares your family under all four.
- **Try a will.** See who would get what, and whether someone would receive less than the law protects.
- **Add past gifts.** In some countries they count as an advance on a share. The app takes this into account.
- **Get an idea of the taxes** for each person.
- **Find out which country's law applies** when a family has ties to more than one.
- **Start from an example.** Twelve ready-made families, such as a married couple with two children, an unmarried couple, or a couple with no children and a father-in-law.
- **Read the rules.** The [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki) shows them in tables, country by country, with a guide to the app and simple definitions.

### Your data stays with you

- Nothing you enter is sent anywhere.
- You can save a family under a name in your own browser, or use private mode, which saves nothing.
- You can export a saved family to a file and open it on another device.

### Languages

Italian law opens in Italian, Luxembourg and French law in French, English law in English. The legal name of each rule stays next to the plain explanation, so you can look it up. You can switch language at any time.

### Good to know

- Every rule is listed with its source. Some sources still have to be checked again: the app marks them "To be confirmed".
- Scotland and Northern Ireland have their own rules and are not covered.
- Trusts, life insurance and company shares are not calculated. The full list is in the app, under Limits.

### Help it grow

This is a small public service: free, no adverts, no account. You can report a mistake, describe a family the app does not handle, or help add another country. [Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose), with invented names and amounts, because everyone can read it.
