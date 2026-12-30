# Changelog

All notable changes to this project are documented in this file. Each
version's section is also its release note on GitHub, so it is written for
the people who use the app.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
A new 0.x version adds a country or a major change to how results are worked
out. Everything else is a 0.x.y version.

## [Unreleased]

## [0.3.1] — 2026-12-30 — Whose child is it, and homes given with the use kept for life

Many families have children from more than one couple. The app now asks whose
child each one is. In Italy it can also handle a home given to a child while the
parent keeps the right to live in it. We have also checked the app for security.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### What is new

- **Whose child is it?** When there is a spouse or a partner, you can say for
  each child whether they are the child of both, only of the person who died, or
  only of the surviving spouse or partner, by birth or by adoption. This matters
  in every country:
  - the children of the person who died all inherit in the same way, whoever the
    other parent is;
  - a child only of the spouse, whom the deceased did not adopt, does not
    inherit by law. A will or a gift can still leave them something, and the app
    works out their tax, which changes a lot from one country to another;
  - in France, if one child is only of the person who died, the spouse gets a
    quarter and cannot choose to use everything for life.
- **Parents and grandparents: whose?** The app now says that they are those of
  the person who died. The parents are the grandparents of their children.
- **Italy: giving the bare ownership (nuda proprietà).** When you add a gift,
  tick "Only the bare ownership" and enter the age the giver had that day. The
  tax is worked out only on the bare ownership. When the giver dies the use for
  life ends, so the gift counts at the full value of the home for the shares of
  the other heirs. The app explains this next to the result.
- **What the use for life is worth.** A table shows, for every age, how much of
  the value is the use for life and how much is the bare ownership. For example,
  for a home worth €200,000 and a person aged 70, the use is worth €80,000 and
  the bare ownership €120,000. The table has the official numbers for 2026 and
  the new ones from 1 January 2027.
- **Two new example families**, "Children of one, of the other and of both" and
  "Home given to a child, use kept for life".

### Security

- We checked the app and its code for anything dangerous. We found no
  password, no personal data, and nothing that sends out what you enter.
- **The app is now locked more tightly.** The page tells your browser to refuse
  any contact with other sites while you use it, and to run only the app's own
  code. When you open a source, that site is not told where you came from.
- The automatic steps that publish the app now have only the permissions they
  need, and use fixed versions of the tools they rely on.
- These checks are now repeated automatically before every release. They are
  made by the AI that writes the app, not by an outside security expert.

### Good to know

- A will that leaves the use for life to one person and the bare ownership to
  others is explained in the app, but its shares are not calculated.
- If the use for life goes on for the husband or wife after the giver's death,
  the gift should count for less. This is not calculated either.
- The numbers for 2027 come from a news site, because the official page could
  not be opened. We compared them with the official interest rate and they
  match.
- In Luxembourg and France a gift of this kind is still counted and taxed at its
  full value.
- The results for the families we already tested are the same. If you had saved a
  family with "At least one child is from another relationship", the app now
  marks the first child as only of the person who died: check that it is right.
- In Luxembourg and France an adoption can be "simple". The app gives these
  children the same tax as the others, which is not always right. The app says
  when, under Limits.
- For the child of the spouse in Luxembourg, we used the rate for people who are
  not related, because the official page does not name this case.
- Three French rules now lead to pages that open: the old ones refused visitors.
- Saved families stay in your browser and are not encrypted. Someone who uses
  the same browser can read them: on a shared computer, use private mode.
- The 2027 budget laws of Italy and France have been voted, but their final
  official texts were not out on 30 December 2026. They are still marked "To be
  confirmed".
- **Made with AI.** The code, the texts and the translations were written by an
  AI (Claude, by Anthropic), guided by one person.
- **Not checked by an expert.** So far no inheritance expert has looked at the
  rules or the results of any country. We do our best, without liability, and
  comments and corrections are welcome.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out
  of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing?
[Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose),
with invented names and amounts, because everyone can read it.

## [0.3.0] — 2026-12-30 — Ireland, and a copy for the notary

The app now covers a fifth country, Ireland, and you can take the result with
you, on paper or as a PDF.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### What is new

- **Ireland.** Choose it like the other countries. You see who inherits with
  and without a will, the share the law keeps for the spouse, how gifts to
  children count, and the tax for each person, with the tax-free amounts in
  force since 7 October 2026. Every rule has a page where you can read it.
- **Five laws side by side.** The comparison, the example families and the
  "Which law applies?" section now include Ireland too.
- **Print the result, or save it as a PDF.** Press "Print or save as PDF" under
  the result. You get a clean copy with the family and the amounts you entered,
  who receives what, the protected shares, the taxes, the reason for each
  result, what the app leaves out, and where to read every rule. At the foot
  of every page you find the date, the version and the address of the app, and
  a reminder that it was made with AI and is not legal advice.
- **In your language.** The copy is in the language you are using: Italian,
  French or English.

### Good to know

- To get a file, choose the option to save as PDF in the print window of your
  phone or computer.
- The copy leaves out the name you gave to the family, but it holds your
  figures. Think about who you give it to.
- Nothing is sent anywhere: the copy is made on your device.
- This is the Republic of Ireland. Northern Ireland has its own rules and is not
  covered.
- For Ireland the app leaves out some tax reliefs, such as the one for a home
  you already lived in. The full list is in the app, under Limits.
- The results for the other four countries are the same as before. Three French
  tax rules now point to pages that open more easily.
- **Made with AI.** The code, the texts and the translations were written by an
  AI (Claude, by Anthropic), guided by one person.
- **Not checked by an expert.** So far no inheritance expert has looked at the
  rules or the results of any country. We do our best, without liability, and
  comments and corrections are welcome.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out
  of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing?
[Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose),
with invented names and amounts, because everyone can read it.

## [0.2.0] — 2026-12-30 — Rules you can check yourself

This version is about trust: almost every rule in the app now leads to a page
where you can read it. The results are the same as before.

**Open the app: https://giopas.github.io/inheritance-calculator-tool/**

### What is better

- **You can check more of the rules yourself.** Twenty rules that were marked
  "To be confirmed" now have a page you can open. You find them all in the app,
  under Sources, and in the
  [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki).
- **Cash gifts in Italy.** We checked how they count when someone dies: at the
  amount given, with nothing added for inflation. The app already did this.
- **Cash given to buy a home, in Italy.** The app now tells you that it normally
  counts as the home, so you should enter what the home is worth.

### Good to know

- Two sources are still "To be confirmed": the 2027 budget laws of Italy and
  France, which were not final on 30 December 2026. If they change the taxes,
  the app will be updated.
- Some French, Luxembourg and Italian rules were read on the pages of public
  bodies, notaries or lawyers, not in the law itself. The app shows which ones.
- **Made with AI.** The code, the texts and the translations were written by an
  AI (Claude, by Anthropic), guided by one person. No lawyer or notary has
  checked the rules.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out
  of date, and there is no guarantee. Before you act, ask a notary or a lawyer.

Did you find a mistake, or is your kind of family missing?
[Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose),
with invented names and amounts, because everyone can read it.

## [0.1.0] — 2026-12-30 — First version

When someone dies, who gets what? The answer changes a lot from one country
to another, and the law is hard to read. This app gives you a first idea in a
few minutes, in plain words.

**Open it here: https://giopas.github.io/inheritance-calculator-tool/**

### Please read this first

- **Made with AI.** The code, the texts, the translations and the tests were
  written by an AI (Claude, by Anthropic), guided by one person. AI makes
  mistakes. No lawyer or notary has checked the rules.
- **A first idea, not legal advice.** A result may be wrong, incomplete or out
  of date. There is no guarantee and, as far as the law allows, the author is
  not responsible for decisions taken or losses suffered because of it. Before
  you act, ask a notary or a lawyer.

### What you can do

- **Describe a family and see who inherits.** Enter the partner, children,
  parents and siblings, the home, the savings and the debts. A family tree
  shows each person's share.
- **Choose the country.** The app knows the rules of Italy, Luxembourg,
  France, and England and Wales. It also compares your family under all four.
- **Try a will.** See who would get what, and whether someone would receive
  less than the law protects.
- **Add past gifts.** In some countries they count as an advance on a share.
  The app takes this into account.
- **Get an idea of the taxes** for each person.
- **Find out which country's law applies** when a family has ties to more
  than one.
- **Start from an example.** Twelve ready-made families, such as a married
  couple with two children, an unmarried couple, or a couple with no children
  and a father-in-law.
- **Read the rules.** The
  [wiki](https://github.com/giopas/inheritance-calculator-tool/wiki) shows them
  in tables, country by country, with a guide to the app and simple
  definitions.

### Your data stays with you

- Nothing you enter is sent anywhere.
- You can save a family under a name in your own browser, or use private mode,
  which saves nothing.
- You can export a saved family to a file and open it on another device.

### Languages

Italian law opens in Italian, Luxembourg and French law in French, English law
in English. The legal name of each rule stays next to the plain explanation,
so you can look it up. You can switch language at any time.

### Good to know

- Every rule is listed with its source. Some sources still have to be checked
  again: the app marks them "To be confirmed".
- Scotland and Northern Ireland have their own rules and are not covered.
- Trusts, life insurance and company shares are not calculated. The full list
  is in the app, under Limits.

### Help it grow

This is a small public service: free, no adverts, no account. You can report a
mistake, describe a family the app does not handle, or help add another
country. [Write here](https://github.com/giopas/inheritance-calculator-tool/issues/new/choose),
with invented names and amounts, because everyone can read it.
