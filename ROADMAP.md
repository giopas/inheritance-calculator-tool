# Roadmap

A wish list, not a commitment. The goal that orders it: a person who is not a lawyer understands their own case, and can check every rule behind it.

## Released

| Version | Highlights |
|---|---|
| **v0.4.0** | **Germany, Spain with all its regions, and Portugal, in their languages. Homes bought before or after the wedding, separate properties, explanations in the form, and the chart always in sight** |
| **v0.3.1** | **Whose child each one is, in all five countries. Italy: homes given with the use kept for life, with the table of values, and a security check for every release** |
| **v0.3.0** | **Ireland, and the result on paper or as a PDF, to take to the notary** |
| **v0.2.0** | **Twenty more rules with a page to check them, and how cash gifts count in Italy** |
| **v0.1.0** | **First version: who inherits and how much under four laws, wills, gifts, taxes, example families, saved profiles** |

## Next

A new 0.x version is for a new country or a major change to how results are worked out. Everything else is a 0.x.y version.

- **0.4.1, how each tax is worked out.** Next to the result, for each person: the national or local table that applies, the tax-free amount, the rate and the calculation step by step.
- **0.4.1, more cases.**
  - Under Italian law, the shares when a will leaves someone the use of a home for life, and a gift whose use goes on for the husband or wife.
  - In Luxembourg and France, a gift of the bare ownership.
  - In Luxembourg and France, marriage contracts where everything goes to the survivor.
  - Life insurance and company shares.
  - The Italian allowance for heirs with a severe disability.
  - In a will, a home split between several people, and single items such as a car or a painting.
  - Leaving something to the State or a town by will, as an entry of its own.
  - Two deaths in a row: what the children receive after both parents.
  - For Ireland: the tax exemption for the home, the €3,000 a year for gifts, and gifts received from other people in the same group.
- **0.4.2, other currencies.** An amount, a past gift above all, can be entered in another currency: you type the exchange rate and the date it refers to, and the app shows both. No rate is fetched.
- **0.4.3, on the phone.** The web address can be installed on the home screen and works offline.
- **0.4.x, the last sources.** The final 2027 budget laws of Italy, France and Portugal and the 2027 laws of some Spanish regions are read once they are published, and the legal text or an official page replaces the other sources where one exists. So is the information the app now shows as missing.
- **0.5.0, a check of the sources every two weeks.** A scheduled job on GitHub, outside the app, reads again every linked source of every country. It looks for changes and for newer or better sources, and writes a report. It never changes a rule or a figure: giopas approves each change first. Some sites refuse automatic reading: the report lists them, giopas opens them and passes on the text or a picture. The app itself still has no server and contacts no one.
- **0.5.0, a draft will.** The app always writes a first draft from what you entered, as a starting point for anyone, in the official language and form of the chosen country. Where the law wants a will written by hand, a warning says that the draft must be copied out by hand to be valid. You can also choose another of the app's languages: the draft then has two columns, the official language of the country and the one you chose. A notary or a lawyer should read it before it is signed.
- **Cases and countries from users.** What people send decides what comes first.

## Asked for by giopas, no version yet

In the order they build on each other.

- **How to make a will.** For each country: which kinds of will exist, what makes one valid or void, who can be a witness, where to keep it and how to change it. Every rule with its source, like the others.

Later:

- **Look up a past exchange rate.** Only if you ask for it, because it would be the first time the app contacts another site.
- **Use it from Claude.** The same rules as a skill or a connector (MCP), so a person can ask in a conversation.
- **Check an existing will.** Open a will and see whether its form is valid and whether someone gets less than the law protects. It has to be decided first how to do this while nothing leaves the page.

## Wish list

- The United States, Argentina and Brazil, if enough can be found to do it well.
- More countries, each with its own approved results. Scotland and Northern Ireland too.
- A password on exported profiles.
