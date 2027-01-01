# 000009 — Technical Plan

## 1. Architecture & Modules

- **Upstream sync (`scripts/sync-docs.mjs` + `docs-version.json`):** Run `npm run sync-docs` to pull `v0.142.1` updates into English `src/content/docs/guides/cli-reference.md` and `src/content/docs/guides/project-config-reference.md`, bump `docs-version.json` to `0.142.1`, and regenerate search indexes + `llms.txt`.
- **Localized reference guides (`src/content/docs/{it,es,fr}/guides/`):**
  - `project-config-reference.md`: Append the 3 `SPECHATCH_BOARD_SESSION_*` environment variables to the Incubator env var table in Italian, Spanish, and French.
  - `cli-reference.md`: Add `### spechatch ci pr-comment` (and update `spechatch ci <init|pr-comment|summary>`), plus add `--global`, `--ide`, `--target-dir`, `--force`, `--dry-run` to `agents add`, `rules add`, and `skills add` across Italian, Spanish, and French.
- **Bundled Skills & Rule Packs guide (`src/content/docs/{,it/,es/,fr/}guides/bundled-skills-and-rules.md`):**
  - Update `30` → `31` bundled skills in frontmatter description and intro paragraph.
  - Update Core Skills heading `(18)` → `(19)` and add `spechatch-setup-wizard` row.
  - Add a concise global installation example (`spechatch skills add spechatch-setup-wizard --global --ide auto`) in the installation section.
- **Localized homepages (`src/content/docs/{,it/,es/,fr/}index.mdx`):**
  - Update `<strong>30</strong>` → `<strong>31</strong>` in `.sh-trust-strip`.
- **Tests:**
  - Update `'30'` → `'31'` in `tests/homepage-content-eeat.test.mjs`.
  - Add `tests/docs-v0142-parity.test.mjs` verifying AC-1 through AC-5 across all 4 locales.

## 2. Data Contracts & Dependencies

- **Upstream source:** `/Users/carlo.tasca/spechatch` at tag `v0.142.1`.
- **Active governance:** `DEC-0001` requires 100% 4-locale parity (`en`, `it`, `es`, `fr`) whenever `docs-version.json` or any guide under `src/content/docs/*/guides/**` is updated.
- **Existing SEO/E-E-A-T gates:** Must keep all 8 existing test suites (`000001`–`000008`, 30 tests) green alongside the new `000009` suite.

## 3. Test Strategy

- **`tests/docs-v0142-parity.test.mjs` (new, linked to `000009`):**
  - Asserts `docs-version.json` is `0.142.1` and built homepages render `v0.142.1`.
  - Asserts all 4 locales of `project-config-reference.md` contain the 3 `SPECHATCH_BOARD_SESSION_*` env vars.
  - Asserts all 4 locales of `cli-reference.md` contain `spechatch ci pr-comment` and `--global` on `agents add`, `rules add`, and `skills add`, and have 0 missing top-level `## spechatch ...` commands vs English.
  - Asserts all 4 locales of `bundled-skills-and-rules.md` contain `31`, `spechatch-setup-wizard`, and `--global` with no stale `30` skill counts.
- **Full suite (`make build && make test` + `spechatch_test_run`):** Verifies all 9 test suites and attributes JUnit results to `000009` in Incubator.
