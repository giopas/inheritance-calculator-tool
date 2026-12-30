# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versions follow semver (MAJOR.MINOR.PATCH).

## [Unreleased]

## [0.5.0] — 2026-12-30 — France, and England and Wales

The app covered two countries. A family with ties to France or England could
not see its own case, and nobody could open the app without being sent it.

### Added

- **French law**: shares with and without children, the spouse's choice
  between the life interest and a quarter, children from another union, the
  reserved share, gifts, and inheritance and gift tax with the 15 year rule.
- **The law of England and Wales**: the intestacy rules with the first
  £322,000 to the spouse, no reserved share, claims for reasonable provision,
  inheritance tax with both thresholds, the 7 year rule and the charity rate.
  Amounts are in pounds.
- The comparison shows the same family under four laws.
- "Which law applies" covers four countries and more than one nationality,
  and explains that the United Kingdom does not apply the EU regulation.
- Each law opens in its own language: Italian for Italy, French for
  Luxembourg and France, English for England and Wales. The language buttons
  still change it.
- A public web address, updated on every release.
- A link to open an issue from the error report.
- `tools/check_links.py` opens every source address.

### Changed

- The licence is GNU GPL v3 instead of MIT.
- The source sentences in the code are in English; Italian and French are
  translations. Profiles saved before are kept.
- The golden cases run under four laws, with four new families. No Italian or
  Luxembourg result changed.
- The EU succession regulation is now read from the legal text.

### Fixed

- The tests workflow names the branches it runs on.

## [0.4.0] — 2026-12-29 — Three languages and open sources

The app was in Italian only, and a reader had no way to see which rules had
been checked or to say that one was wrong. This is also the first version
with a repository, tests and a release.

### Added

- **English and French**, chosen on the start screen or from the top of the
  page. The rules are the same: Italian and Luxembourg law.
- **Sources and verification status.** Each rule is listed with its source
  and whether it is a legal text, an official source, a secondary source or
  still to be confirmed. The explanation of a result links to the source.
- **Report an error.** Writes a report to copy, with the case data only if
  you tick the box, and never the profile name.
- Tests: rules, the two worked examples on Guichet.lu, 40,000 random
  families, 19 golden cases under both laws, translations, and the page in a
  browser in every language.

### Fixed

- Italian mortgage and cadastral taxes were counted when the estate went to
  the State or to an exempt charity.

### Changed

- The Luxembourg surcharge table is confirmed line by line against a second
  source.

## [0.3.0] — 2026-12-29 — Profiles and private mode

### Added

- The country is chosen first. Named profiles saved in the browser, private
  mode, export and import, and a version in one file that works offline.

## [0.2.0] — 2026-12-29 — Cases from the podcast

### Added

- Five ready-made cases from an episode of *Grano* and a check of 18
  statements made in it. A home can be left to one person. Warnings for
  property owned in common and for heirs under 18.

## [0.1.0] — 2026-12-29 — First version

### Added

- Shares by law, protected shares, wills, gifts, claims and taxes for Italy
  and Luxembourg, with a family tree and a comparison of the two laws.
