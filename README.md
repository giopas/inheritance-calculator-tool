# Chi eredita

Who inherits, how much, and what can be freely left: Italian and Luxembourg
law, side by side, in Italian, English and French.

![A family tree with each person's share](screenshots/02-family.png)

You describe a family, an estate, past gifts and a will if there is one. The
app shows each person's share, the part the law protects (*legittima* in
Italy, *réserve héréditaire* in Luxembourg), the part that can be left to
anyone, whether a will or a gift goes too far, and an estimate of the taxes.
Every result says which rule produced it and links to its source.

**It is a rough estimate, not legal advice.** See a notary before signing
anything.

## What it does

- **Two laws, kept apart.** Choose the country when you start and switch
  whenever you like. One view compares the same family under both.
- **Wills and gifts.** Percentages, a home to one person, ready-made
  templates such as "maximum to the spouse". It shows what happens if a
  protected heir brings a claim.
- **Named profiles**, kept in your browser only. Export one to a file to
  move it to another device. In private mode nothing is saved.
- **Sources you can check.** Each rule has a source and a state: legal text,
  official source, secondary source, or still to be confirmed.
- **Report an error** from inside the app. It copies a text for you to send;
  nothing leaves the page by itself.

![The same family under the two laws](screenshots/03-two-laws.png)

## How to run it

The app is one HTML file with no server, account or network access. Download
it from the releases page and open it in a browser on a computer. Phones
often open a downloaded page in a preview, where saving may not work.

To build it yourself you need Node.js 22, and nothing else:

```
npm test
npm run build      # writes dist/index.html
```

## What it leaves out

Trusts, life insurance, company shares, usufruct left by will under Italian
law, and universal community of property in Luxembourg. The full list is in
the app, under Limits.

## About

Made by giopas with Claude. The first set of cases comes from an episode of
the Italian podcast *Grano*, checked against the law. Free, MIT licence.
[Changelog](CHANGELOG.md), [roadmap](ROADMAP.md),
[how to contribute](CONTRIBUTING.md).
