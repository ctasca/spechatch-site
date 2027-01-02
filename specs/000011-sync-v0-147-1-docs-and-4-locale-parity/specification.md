---
id: '000011'
kind: spec
title: Sync v0.147.1 Docs and 4-Locale Parity
status: done
created: 2027-01-02 13:08
updated: '2027-01-02 13:16'
tests:
  required: true
  files:
  - tests/docs-v0147-parity.test.mjs
  - tests/homepage-content-eeat.test.mjs
  - tests/fr-bundled-skills-seo.test.mjs
---

# 000011 — Sync v0.147.1 Docs and 4-Locale Parity

## 1. Intent & Problem

`spechatch` has advanced from `v0.142.1` to `v0.147.1`, shipping five minor/patch releases:

- **`v0.143.0` (`000159`):** Added orphan/unspecced code coverage detection (`--coverage`, `--allow-orphan` on `spechatch verify` and `spechatch ci pr-comment`; `verify.coverage` and `verify.coverage_ignore` in `project-config-reference.md`).
- **`v0.144.0` (`000161`):** Added the `typed-config` methodology rule pack — bumping bundled rule packs from **19** to **20** (`4` Core + `12` Methodology + `4` Tooling).
- **`v0.145.0` (`000162`) & `v0.146.0` (`000163`) & `v0.147.0` (`000164`, `E-0015`):** Added 3 new Core skills (`spechatch-workspace`, `spechatch-spec-ops`, `spechatch-incubator-ops`) — bumping bundled skills from **31** to **34** (`22` Core + `12` Optional Methodology).

Per active architectural decision **`DEC-0001`**, all `v0.147.1` documentation, CLI, config, bundled skills/rules, and homepage capability count updates must be propagated with 100% parity across all 4 locales (`en`, `it`, `es`, `fr`).

## 2. Scope & Non-Goals

### In Scope
- Run `npm run sync-docs` to sync English `cli-reference.md` and `project-config-reference.md` and bump `docs-version.json` from `0.142.1` to `0.147.1`.
- Propagate `project-config-reference.md` updates (`verify.coverage`, `verify.coverage_ignore`) to `it/`, `es/`, and `fr/`.
- Propagate `cli-reference.md` updates (`--coverage`, `--allow-orphan` on `spechatch ci pr-comment` and `spechatch verify`) to `it/`, `es/`, and `fr/`.
- Update `bundled-skills-and-rules.md` across all 4 locales (`en`, `it`, `es`, `fr`):
  - Update counts to **34 bundled skills** (`22` Core + `12` Methodology) and **20 rule packs** (`4` Core + `12` Methodology + `4` Tooling).
  - Add `spechatch-workspace`, `spechatch-spec-ops`, and `spechatch-incubator-ops` to the Core Skills section.
  - Add `typed-config` to the Methodology Rule Packs section.
  - Preserve all `000003`, `000004` (French SEO parity), and `000005` (Italian SEO parity) thresholds.
- Update the homepage trust strip across all 4 locales (`src/content/docs/{,it/,es/,fr/}index.mdx`) from `31` skills / `19` rule packs to `34` skills / `20` rule packs, and update `tests/homepage-content-eeat.test.mjs`.
- Make `tests/docs-v0142-parity.test.mjs` forward-compatible with newer synced versions (without weakening its `v0.142.1` feature assertions) and add `tests/docs-v0147-parity.test.mjs` for `000011`.
- Regenerate localized `public/*/guides/index.json` and `public/*/llms.txt` via `make build`.

### Out of Scope
- Modifying unrelated guides unchanged between `v0.142.1` and `v0.147.1`.
- Changing Starlight navigation, CSS, or JSON-LD structure.
- Modifying `.agents/` managed skills in this spec (can be synced separately via `spechatch agents sync`).

## 3. Acceptance Criteria

- [x] **AC-1 (Version & Build Metadata Sync):** **GIVEN** `docs-version.json` and the built site (`dist/`), **WHEN** inspected after `npm run sync-docs` and `make build`, **THEN** `docs-version.json` reports `spechatch_version: "0.147.1"` and all 4 built homepages render `v0.147.1` in `.sh-release-meta` and `SoftwareApplication.softwareVersion`.
- [x] **AC-2 (4-Locale `project-config-reference.md` Parity — `DEC-0001`):** **GIVEN** `project-config-reference.md` in `en`, `it`, `es`, and `fr`, **WHEN** inspected, **THEN** all 4 locales document `verify.coverage` and `verify.coverage_ignore`.
- [x] **AC-3 (4-Locale `cli-reference.md` Parity — `DEC-0001`):** **GIVEN** `cli-reference.md` in `en`, `it`, `es`, and `fr`, **WHEN** inspected, **THEN** all 4 locales document `--coverage` and `--allow-orphan` on `spechatch ci pr-comment` and `spechatch verify`, with `0` missing top-level commands vs English.
- [x] **AC-4 (4-Locale `bundled-skills-and-rules.md` Parity & SEO Gates):** **GIVEN** `bundled-skills-and-rules.md` in `en`, `it`, `es`, and `fr`, **WHEN** inspected and built, **THEN** all 4 locales reflect `34` bundled skills (`22` Core + `12` Methodology) and `20` rule packs (`12` Methodology), document `spechatch-workspace`, `spechatch-spec-ops`, `spechatch-incubator-ops`, and `typed-config`, and pass `000003`, `000004`, and `000005` tests.
- [x] **AC-5 (Homepage Capability Count Consistency):** **GIVEN** all 4 built homepages (`dist/{,it/,es/,fr/}index.html`), **WHEN** `.sh-trust-strip` is inspected, **THEN** each page reports `34` bundled skills and `20` rule packs alongside `9` AI IDEs, `11` MCP tools, and `Python 3.11+`, and `tests/homepage-content-eeat.test.mjs` passes.

## 4. Edge Cases, Empty States & Error Handling

- **Meta description length (`000003` AC-1):** Replacing `31` → `34` and `19` → `20` in `bundled-skills-and-rules.md` frontmatter preserves exact character counts (`<= 160` chars across all 4 locales).
- **Forward-compatible parity tests:** `tests/docs-v0142-parity.test.mjs` must continue asserting that `v0.142.1` features (`SPECHATCH_BOARD_SESSION_*`, `ci pr-comment`, `--global`, `spechatch-setup-wizard`) remain present across all 4 locales without failing on newer versions (`0.147.1`) or higher skill counts (`34`).

## 5. Clarifications / Open Questions

- None — all updates are deterministically grounded in the `v0.142.1..v0.147.1` upstream diff, live `skills`/`rules` catalogs, and `DEC-0001`.
