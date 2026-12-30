# Inheritance Calculator Tool

When someone dies, who gets what? This app gives you a first idea in a few
minutes, in plain words, for Italy, Luxembourg, France, England and Wales, and
Ireland.

**Open it: https://giopas.github.io/inheritance-calculator-tool/**

![A family tree with each person's share](screenshots/02-family.png)

You describe the family, the home, the savings and the debts, any large gifts
made in the past, and the will if there is one. The app shows:

- what each person would get;
- the part the law keeps for close family, and the part you can leave to
  anyone;
- whether a will or a gift leaves someone with too little;
- roughly how much tax each person would pay;
- the rule behind each result;
- a clean copy to print, or to save as a PDF, for the notary.

## Please read this first

- **Made with AI.** The code, the texts, the translations and the tests were
  written by an AI (Claude, by Anthropic), guided by one person. AI makes
  mistakes.
- **Not checked by an expert.** So far no inheritance expert has looked at the
  rules or the results of any country. We do our best, without liability.
  Comments and corrections are welcome: [write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose).
- **A first idea, not legal advice.** Use it to understand and to prepare your
  questions, not to decide. A result may be wrong, incomplete or out of date.
- **No guarantee.** As far as the law allows, the author is not responsible
  for decisions taken or losses suffered because of it. Before you act, ask a
  notary or a lawyer.

## Why it exists

The law on inheritance is hard to read, and it changes at every border. This
is a small public service for anyone who wants a quick, rough picture before
talking to a professional: free, no adverts, no account.

It is inspired by
[Dove vanno i nostri soldi](https://www.dovevannoinostrisoldi.com/), an open
project that explains how public money is spent in Italy and shows the source
of every number. No code or data comes from it.

## Is it safe?

- **Nothing you enter leaves your browser.** There is no server, no account and
  no tracking. The page also tells your browser to refuse any contact with
  other sites while you use it, and to run only the app's own code.
- **A security check before every release.** Automatic tests look for passwords
  or personal data left in the code, anything that sends data out, and files
  made to do harm. A version that fails is not published. The last check, for
  version 0.3.1, found nothing dangerous in the app.
- **What it does not promise.** The checks are made by the AI that writes the
  app. No outside security expert has looked at it.
- **On a shared computer, use private mode.** Saved families are not encrypted:
  someone who uses the same browser can read them. So can anyone who has a file
  you exported.

## Learn more

The [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki) has a
guide to the app in English, Italian and French, the rules of each country in
tables, and the legal words explained simply.

## You can help

- **Report a mistake.** A wrong rule, figure or translation.
- **Share a case.** A family the app does not handle, with invented names and
  amounts.
- **Add a country.** You know the rules of another country, or where to read
  them.

[Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose).
It is public: never write real names or real amounts.

## What it does

- **Five countries.** Choose one when you start and switch whenever you like.
  One view compares the same family under all five laws.
- **Example families.** Fourteen to start from: a married couple with two
  children, an unmarried couple, a couple with no children and a
  father-in-law, and more.
- **Wills.** Say who gets the home and split the rest by percentage, or pick a
  ready-made will such as "as much as possible to the spouse".
- **Whose child each one is.** Of both, only of the person who died, or only of
  the surviving spouse or partner, by birth or by adoption.
- **Homes given with the use kept for life (Italy).** The app works out the tax
  on the bare ownership (nuda proprietà) from the giver's age, and shows the
  table of values.
- **Which country's law applies**, when a family has ties to more than one.
- **Three languages.** Italian law opens in Italian, Luxembourg and French law
  in French, English and Irish law in English. You can switch at any time. The legal
  name of a rule stays next to the plain words, so you can look it up.
- **Saved families.** They stay in your browser. You can move one to another
  device with a file. In private mode nothing is saved.
- **Sources.** Each rule names its source and says whether it has been fully
  checked.
- **Report an error.** The app writes the text, you send it.

![The same family under the five laws](screenshots/03-five-laws.png)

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

Trusts, life insurance, company shares, wills that leave someone only the use of
a home for life, and marriage contracts where
everything goes to the survivor. Scotland and Northern Ireland have their own
rules and are not covered. The full list is in the app, under Limits.

## Licence

[GNU GPL v3](LICENSE). Anyone can use, study and change the code. Anyone who
passes on a changed version must share its code too, under the same licence.

See also the [changelog](CHANGELOG.md), the [roadmap](ROADMAP.md) and
[how to contribute](CONTRIBUTING.md).
