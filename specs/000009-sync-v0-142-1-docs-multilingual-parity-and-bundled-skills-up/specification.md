---
id: '000009'
kind: spec
title: Sync v0.142.1 Docs, Multilingual Parity, and Bundled Skills Update
status: done
created: 2027-01-01 13:20
updated: '2027-01-01 13:25'
tests:
  required: true
  files:
  - tests/docs-v0142-parity.test.mjs
  - tests/homepage-content-eeat.test.mjs
  - tests/fr-bundled-skills-seo.test.mjs
---

# 000009 — Sync v0.142.1 Docs, Multilingual Parity, and Bundled Skills Update

## 1. Intent & Problem

`spechatch` has advanced from `v0.139.3` to `v0.142.1`, shipping three feature releases and one hotfix:

- **`v0.140.0` (spec `000156`):** Added `spechatch ci pr-comment` for deterministic, sticky Markdown/JSON PR review comments (`--base`/`--diff`, `--lint-tests`, `--include-security`, `--no-roadmap`, `--no-footer`, `--markdown`, `--json`, `-o`/`--output`).
- **`v0.141.0` & `v0.142.1` (spec `000157`, `HF-0037`):** Added sliding Live Spec Board cookie sessions with 3 new environment variables in `project-config-reference.md`: `SPECHATCH_BOARD_SESSION_TTL_SECONDS` (`28800`), `SPECHATCH_BOARD_SESSION_SLIDING` (`true`), and `SPECHATCH_BOARD_SESSION_MAX_LIFETIME_SECONDS` (`604800`).
- **`v0.142.0` (spec `000158`):** Added the 19th Core bundled skill (`spechatch-setup-wizard`) — bringing total bundled skills from **30** to **31** (`19` Core + `12` Optional Methodology) — and added `--global` user-level skill installation flags (`--global`, `--ide`, `--target-dir`, `--force`, `--dry-run`) to `spechatch agents add`, `spechatch rules add`, and `spechatch skills add`.

Per active architectural decision **`DEC-0001`** (*Maintain 100% multilingual guide and CLI command parity across `en`, `it`, `es`, and `fr` on every docs sync*), running `npm run sync-docs` alone only updates English guides. All `v0.142.1` changes must be propagated across `en`, `it`, `es`, and `fr` — including the site-authored `bundled-skills-and-rules.md` guide across all 4 locales (especially `fr/guides/bundled-skills-and-rules.md`, which also has strict `000004` SEO parity gates) and the homepage capability trust strip (`30` → `31` bundled skills).

## 2. Scope & Non-Goals

### In Scope
- Run `npm run sync-docs` to sync English `cli-reference.md` and `project-config-reference.md` and bump `docs-version.json` from `0.139.3` to `0.142.1`.
- Propagate `v0.142.1` `project-config-reference.md` updates (the 3 `SPECHATCH_BOARD_SESSION_*` env vars) to `it/`, `es/`, and `fr/`.
- Propagate `v0.142.1` `cli-reference.md` updates (`spechatch ci pr-comment` subcommand + `--global`/`--ide`/`--target-dir`/`--force`/`--dry-run` flags on `agents add`, `rules add`, and `skills add`) to `it/`, `es/`, and `fr/`.
- Update `bundled-skills-and-rules.md` across all 4 locales (`en`, `it`, `es`, `fr`):
  - Update total bundled skill count from `30` to `31` and Core Skills heading from `(18)` to `(19)`.
  - Add `spechatch-setup-wizard` to the Core Skills table.
  - Document global user-level skill installation (`spechatch skills add spechatch-setup-wizard --global --ide auto`) in the installation section.
  - Preserve all `000004` French SEO parity thresholds (title `<= 60` chars with `Règles IA`, description `<= 160` chars, body `>= 900` words) and `000005` Italian parity thresholds.
- Update the homepage capability trust strip across all 4 locales (`src/content/docs/{,it/,es/,fr/}index.mdx`) from `<strong>30</strong>` to `<strong>31</strong>` bundled skills, and update the matching assertion token in `tests/homepage-content-eeat.test.mjs` (`'30'` → `'31'`).
- Regenerate all 4 localized `public/*/guides/index.json` and `public/*/llms.txt` files via `make build`.
- Add automated regression test `tests/docs-v0142-parity.test.mjs` asserting `v0.142.1` sync and `DEC-0001` 4-locale parity across all affected files.

### Out of Scope
- Modifying unrelated guides that did not change between `v0.139.3` and `v0.142.1`.
- Adding new screenshots or modifying video embeds.
- Changing Starlight navigation, CSS styles, or JSON-LD structure.

## 3. Acceptance Criteria

- [x] **AC-1 (Version & Build Metadata Sync):** **GIVEN** `docs-version.json` and the built site (`dist/`), **WHEN** inspected after `npm run sync-docs` and `make build`, **THEN** `docs-version.json` reports `spechatch_version: "0.142.1"` and all 4 built homepages render `v0.142.1` in `.sh-release-meta` and `SoftwareApplication.softwareVersion`.
- [x] **AC-2 (4-Locale `project-config-reference.md` Parity — `DEC-0001`):** **GIVEN** `project-config-reference.md` in `en`, `it`, `es`, and `fr`, **WHEN** inspected, **THEN** all 4 locales document `SPECHATCH_BOARD_SESSION_TTL_SECONDS`, `SPECHATCH_BOARD_SESSION_SLIDING`, and `SPECHATCH_BOARD_SESSION_MAX_LIFETIME_SECONDS`.
- [x] **AC-3 (4-Locale `cli-reference.md` Parity — `DEC-0001`):** **GIVEN** `cli-reference.md` in `en`, `it`, `es`, and `fr`, **WHEN** inspected, **THEN** all 4 locales document `spechatch ci pr-comment` and the `--global` / `--ide` / `--target-dir` flags on `spechatch agents add`, `spechatch rules add`, and `spechatch skills add`, with `0` top-level commands missing relative to English.
- [x] **AC-4 (4-Locale `bundled-skills-and-rules.md` Parity & SEO Gates):** **GIVEN** `bundled-skills-and-rules.md` in `en`, `it`, `es`, and `fr`, **WHEN** inspected and built, **THEN** all 4 locales reflect `31` bundled skills (`19` Core + `12` Methodology), list `spechatch-setup-wizard` in the Core Skills table, document `--global` user-level skill installation, and pass `000003`, `000004` (French SEO parity), and `000005` (Italian SEO parity) tests.
- [x] **AC-5 (Homepage Capability Count Consistency):** **GIVEN** all 4 built homepages (`dist/{,it/,es/,fr/}index.html`), **WHEN** `.sh-trust-strip` is inspected, **THEN** each page reports `31` bundled skills alongside `19` rule packs, `9` AI IDEs, `11` MCP tools, and `Python 3.11+`, and `tests/homepage-content-eeat.test.mjs` passes.

## 4. Edge Cases, Empty States & Error Handling

- **Meta description length (`000003` AC-1):** Updating `30` → `31` in `bundled-skills-and-rules.md` frontmatter descriptions keeps character counts identical (`<= 160` chars across all 4 locales).
- **French & Italian SEO parity (`000004` & `000005`):** Adding `spechatch-setup-wizard` and `--global` installation examples increases word count safely above the `>= 900` word floor without altering title length (`<= 60` chars) or LCP image ordering.
- **No stale `30` skill references:** Verify via grep that no stale `30 bundled skills` / `30 skills` / `(18)` Core Skills references remain in updated homepages or `bundled-skills-and-rules.md` across any locale.

## 5. Clarifications / Open Questions

- None — all changes are deterministically grounded in the `v0.139.3..v0.142.1` upstream `spechatch` release diff, `spechatch skills catalog`, and active decision `DEC-0001`.
