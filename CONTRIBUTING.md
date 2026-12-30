# Contributing

This is a small public service, written by an AI (Claude) guided by one
person. The most useful help comes from people who know the law, or who have a
family the app does not handle.

## Reporting a wrong rule

Use the **Wrong rule** issue template, with the article and a link. Use an
invented family: no real names and no real amounts, because issues can be
read by others.

## Sharing a case

Use the **Share a case** template. Describe the family, what the app shows and
what you expected. Invent the names and the amounts.

## Adding a country

Use the **Add a country** template. You do not need to write code. What helps:

- who inherits when there is no will, for the usual families;
- whether the law protects a share for close family, and how much;
- the tax rates and the tax-free amounts;
- where each rule can be read, official pages first.

A country is added only when each rule has a source. So far no
inheritance expert has looked at the rules or the results of any country, and
the app says so. If you work with one of these laws, your comments are the most
useful help.

## Code

1. Fork, and make your change on a branch with a clear name.
2. A change to a rule comes with its source in `sources.json` and a case in
   `tests/golden.mjs`.
3. A new or changed sentence is written in English in the code, with its Italian, French,
   German, Spanish and Portuguese in `src/i18n.json`, in the same commit.
4. `npm test` passes. One change per pull request.

[DEVELOPMENT.md](DEVELOPMENT.md) describes how the project is worked on.
