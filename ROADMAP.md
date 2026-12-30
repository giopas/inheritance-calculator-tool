# Roadmap

A wish list, not a commitment. The goal that orders it: a person who is not a lawyer understands their own case, and can check every rule behind it.

## Released

| Version | Highlights |
|---|---|
| **v0.4.5.1** | **A name for each gift, the way back and the share button next to the result, and a simpler “If the survivor dies later”, which counts only this estate** |
| **v0.4.5** | **Homes and land in a second country: the tax there and what the country of residence takes off. Names for people, homes and items, and page numbers in the printed copy. A button to share the app, and a family as a code, with a password if you want** |
| **v0.4.4** | **A clearer page: a form in parts, a light or dark look, menus for country and language, text that follows the size set in the browser** |
| **v0.4.3** | **On the phone: install the app, use it without internet, get told when a new version is out, and stay in your own language. Italy: a home bought in a child's name** |
| **v0.4.2** | **Amounts in other currencies, old ones included, and the spouse's share in France after a gift** |
| **v0.4.1** | **How each tax is worked out, the law chosen in a will, the value of the use for life from the age, life insurance, single items, and two deaths in a row** |
| **v0.4.0** | **Germany, Spain with all its regions, and Portugal, in their languages. Homes bought before or after the wedding, separate properties, explanations in the form, and the chart always in sight** |
| **v0.3.1** | **Whose child each one is, in all five countries. Italy: homes given with the use kept for life, with the table of values, and a security check for every release** |
| **v0.3.0** | **Ireland, and the result on paper or as a PDF, to take to the notary** |
| **v0.2.0** | **Twenty more rules with a page to check them, and how cash gifts count in Italy** |
| **v0.1.0** | **First version: who inherits and how much under four laws, wills, gifts, taxes, example families, saved profiles** |

## Next

A new 0.x version is for a new country or a major change to how results are worked out. Everything else is a 0.x.y version.

- **0.5.0, a check of the sources every two weeks.** A scheduled job on GitHub, outside the app, reads again every linked source of every country. It looks for changes and for newer or better sources, and writes a report. It never changes a rule or a figure: giopas approves each change first. Some sites refuse automatic reading: the report lists them, giopas opens them and passes on the text or a picture. The app itself still has no server and contacts no one.
- **After 0.5.0, the last sources.** The final 2027 budget laws of Italy, France and Portugal and the 2027 laws of some Spanish regions are read once they are published, and the legal text or an official page replaces the other sources where one exists. So is the information the app now shows as missing.
- **0.6.0, a list of what you own, and a draft will.** It helps a person write down what they really want, and shows whether each choice stays within what the law protects. Four parts, built in this order:
  1. **A list of what you own.** Homes, accounts and company shares, down to single things such as earrings or a painting. Each has a name, a rough value and a few words to recognise it. It starts from the properties and single items the app already has. Something dear to you but worth little can stay without a price: it is in the will and counts as zero, and the app says so. The list can be printed on its own.
  2. **Who receives what.** For each thing, one person or several with their parts. For everything not on the list, one or more people with a percentage, so that nothing is forgotten and a new purchase does not make the will incomplete.
  3. **The sum for each person.** Next to each name, the total of what they receive and the share the law protects for them, with debts and earlier gifts counted. If someone gets too little, the app says how much is missing and shows ways to put it right, such as moving one thing or leaving a sum of money. The person decides, and can keep the will as it is, with a warning.
  4. **The draft.** The app always writes a first draft from these choices, in the official language and form of the chosen country. Things are named by their description, not by their value. Where the law wants a will written by hand, a warning says that the draft must be copied out by hand to be valid. If you choose another of the app's languages, the draft has two columns, the official language and yours. A notary or a lawyer should read it before it is signed.

  To settle before building, with a source for each country: what happens when values change, or a thing is sold, between the will and the death; how a single thing left to someone differs from a share of the whole, also for the debts; whether such a thing counts towards the protected share; which forms of will are valid.
- **Cases and countries from users.** What people send decides what comes first.

## Asked for by giopas, no version yet

In the order they build on each other.

- **How to make a will.** For each country: which kinds of will exist, what makes one valid or void, who can be a witness, where to keep it and how to change it. Every rule with its source, like the others.

Later:

- **Accounts and shares in a second country.** The treaties differ from one pair of countries to the next, so each pair has to be read.
- **Look up a past exchange rate.** Only if you ask for it, because it would be the first time the app contacts another site.
- **Use it from Claude.** The same rules as a skill or a connector (MCP), so a person can ask in a conversation.
- **Check an existing will.** Open a will and see whether its form is valid and whether someone gets less than the law protects. It has to be decided first how to do this while nothing leaves the page.

## Wish list

- The United States, Argentina and Brazil, if enough can be found to do it well.
- More countries, each with its own approved results. Scotland and Northern Ireland too.
- A password on exported profiles.
