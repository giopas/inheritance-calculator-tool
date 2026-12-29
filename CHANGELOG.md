# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).
Versions follow semver (MAJOR.MINOR.PATCH).

## [Unreleased]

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
