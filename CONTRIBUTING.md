# Contributing

A personal project, built step by step with AI assistance. Corrections to
the law are the most useful contribution.

## Reporting a wrong rule

Use the **Wrong rule** issue template, with the article and a link. Use an
invented family: no real names and no real amounts, because issues can be
read by others.

## Code

1. Fork, and make your change on a branch with a clear name.
2. A change to a rule comes with its source in `sources.json` and a case in
   `tests/golden.mjs`.
3. A new or changed sentence is written in English in the code, with its Italian and French in
   `src/i18n.json`, in the same commit.
4. `npm test` passes. One change per pull request.

[DEVELOPMENT.md](DEVELOPMENT.md) describes how the project is worked on.
