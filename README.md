# Inheritance Calculator Tool

When someone dies, who gets what? This app gives you a first idea in a few
minutes, in plain words, for Italy, Luxembourg, France, and England and Wales.

**Open it: https://giopas.github.io/inheritance-calculator-tool/**

![A family tree with each person's share](screenshots/02-family.png)

You describe the family, the home, the savings and the debts, any large gifts
made in the past, and the will if there is one. The app shows:

- what each person would get;
- the part the law keeps for close family, and the part you can leave to
  anyone;
- whether a will or a gift leaves someone with too little;
- roughly how much tax each person would pay;
- the rule behind each result.

**It is an estimate, not legal advice.** See a notary or a lawyer before you
sign anything.

## What it does

- **Four countries.** Choose one when you start and switch whenever you like.
  One view compares the same family under all four laws.
- **Example families.** Twelve to start from: a married couple with two
  children, an unmarried couple, a couple with no children and a
  father-in-law, and more.
- **Wills.** Say who gets the home and split the rest by percentage, or pick a
  ready-made will such as "as much as possible to the spouse".
- **Which country's law applies**, when a family has ties to more than one.
- **Three languages.** Italian law opens in Italian, Luxembourg and French law
  in French, English law in English. You can switch at any time. The legal
  name of a rule stays next to the plain words, so you can look it up.
- **Saved families.** They stay in your browser. You can move one to another
  device with a file. In private mode nothing is saved.
- **Sources.** Each rule names its source and says whether it has been fully
  checked.
- **Report an error.** The app writes the text, you send it.

![The same family under the four laws](screenshots/03-four-laws.png)

## How to run it

Open the address above, on a phone or a computer. Nothing you enter leaves
your browser.

You can also keep a copy: download the .html file from the
[releases page](https://github.com/giopas/inheritance-calculator-tool/releases)
and open it in a browser on a computer. Phones often open a downloaded page in
a preview, where saving may not work.

To build it yourself you need Node.js 22, and nothing else:

```
npm test
npm run build      # writes dist/index.html
```

## What it leaves out

Trusts, life insurance, company shares, and marriage contracts where
everything goes to the survivor. Scotland and Northern Ireland have their own
rules and are not covered. The full list is in the app, under Limits.

## About

Made by giopas with Claude. Free software under the [GNU GPL v3](LICENSE).
[Changelog](CHANGELOG.md), [roadmap](ROADMAP.md),
[how to contribute](CONTRIBUTING.md).
