# 000011 — Technical Plan

## 1. Architecture & Modules

- **Upstream sync (`scripts/sync-docs.mjs` + `docs-version.json`):** Run `npm run sync-docs` to sync English `cli-reference.md` and `project-config-reference.md` and update `docs-version.json` (`0.142.1` → `0.147.1`).
- **Localized reference guides (`src/content/docs/{it,es,fr}/guides/`):**
  - `project-config-reference.md`: Add `verify.coverage` and `verify.coverage_ignore` inside the `verify:` example block.
  - `cli-reference.md`: Add `--coverage` and `--allow-orphan` to `spechatch ci pr-comment` and `spechatch verify`.
- **Bundled Skills & Rule Packs guide (`src/content/docs/{,it/,es/,fr/}guides/bundled-skills-and-rules.md`):**
  - Update counts to `34` bundled skills (`22` Core) and `20` rule packs (`12` Methodology).
  - Add `spechatch-workspace`, `spechatch-spec-ops`, `spechatch-incubator-ops` to Core Skills and `typed-config` to Methodology Rule Packs across all 4 locales.
- **Homepages (`src/content/docs/{,it/,es/,fr/}index.mdx`):**
  - Update `.sh-trust-strip` to `<strong>34</strong>` skills & `<strong>20</strong>` rule packs.
- **Tests:**
  - Update `tests/homepage-content-eeat.test.mjs` (`'31'` → `'34'`, `'19'` → `'20'`).
  - Make `tests/docs-v0142-parity.test.mjs` forward-compatible on version & skill-count growth while keeping all `v0.142.1` feature parity assertions intact.
  - Add `tests/docs-v0147-parity.test.mjs` covering `AC-1`–`AC-5`.

## 2. Data Contracts & Dependencies

- **Upstream source:** `/Users/carlo.tasca/spechatch` at tag `v0.147.1`.
- **Active governance:** `DEC-0001` (100% 4-locale parity across `en`, `it`, `es`, `fr`).
- **Existing SEO/E-E-A-T gates:** All 9 existing test suites (`000001`–`000009`) must remain green alongside `000011`.

## 3. Test Strategy

- **`tests/docs-v0147-parity.test.mjs` (new, linked to `000011`):**
  - Asserts `docs-version.json` is `0.147.1` and built homepages render `v0.147.1`.
  - Asserts all 4 locales of `project-config-reference.md` contain `verify.coverage` and `verify.coverage_ignore`.
  - Asserts all 4 locales of `cli-reference.md` contain `--coverage` and `--allow-orphan` on `ci pr-comment` and `verify`, and `0` missing top-level commands vs English.
  - Asserts all 4 locales of `bundled-skills-and-rules.md` reflect `34` skills (`22` Core), `20` rule packs, `spechatch-workspace`, `spechatch-spec-ops`, `spechatch-incubator-ops`, and `typed-config`.
- **Full suite (`make build && make test` + `spechatch_test_run`):** Verifies all 10 test suites and attributes JUnit results in Incubator.
