# Inheritance Calculator Tool

Who inherits, how much, and what can be freely left: the law of Italy,
Luxembourg, France, and England and Wales, side by side, in Italian, English
and French.

**Open it: https://giopas.github.io/inheritance-calculator-tool/**

![A family tree with each person's share](screenshots/02-family.png)

You describe a family, an estate, past gifts and a will if there is one. The
app shows each person's share, the part the law protects (*legittima* in
Italy, *réserve héréditaire* in Luxembourg and France; England has none), the part that can be left to
anyone, whether a will or a gift goes too far, and an estimate of the taxes.
Every result says which rule produced it and links to its source.

**It is a rough estimate, not legal advice.** See a notary before signing
anything.

## What it does

- **Four laws, kept apart.** Choose the country when you start and switch
  whenever you like. One view compares the same family under all four.
- **Each law in its own language.** Italian law opens in Italian, Luxembourg
  and French law in French, English law in English, so names and references
  match the legal texts. You can still read any of them in another language.
- **Which law applies.** Residence, nationality and a choice made in the
  will decide it. The app shows the outcome, including the British case.
- **Wills and gifts.** Percentages, a home to one person, ready-made
  templates such as "maximum to the spouse". It shows what happens if a
  protected heir brings a claim.
- **Named profiles**, kept in your browser only. Export one to a file to
  move it to another device. In private mode nothing is saved.
- **Sources you can check.** Each rule has a source and a state: legal text,
  official source, secondary source, or still to be confirmed.
- **Report an error** from inside the app. It copies a text for you to send;
  nothing leaves the page by itself.

![The same family under the four laws](screenshots/03-four-laws.png)

## How to run it

Open the address above, on a phone or a computer. What you enter stays in
your browser: the page sends nothing.

The app is also one HTML file with no server, account or network access.
Download it from the releases page and open it in a browser on a computer. Phones
often open a downloaded page in a preview, where saving may not work.

To build it yourself you need Node.js 22, and nothing else:

```
npm test
npm run build      # writes dist/index.html
```

## What it leaves out

Trusts, life insurance, company shares, usufruct left by will under Italian
law, and universal community of property. Scotland and Northern Ireland have
their own rules and are not covered. The full list is in
the app, under Limits.

## About

Made by giopas with Claude. The first set of cases comes from an episode of
the Italian podcast *Grano*, checked against the law. Free, under the GNU GPL v3 licence.
[Changelog](CHANGELOG.md), [roadmap](ROADMAP.md),
[how to contribute](CONTRIBUTING.md).
