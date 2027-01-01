# 000009 — Atomic Tasks

- [x] **T1 — Run `npm run sync-docs` for `v0.142.1`:** Sync English `cli-reference.md`, `project-config-reference.md`, and `docs-version.json` (`0.139.3` → `0.142.1`).
- [x] **T2 — Propagate `project-config-reference.md` & `cli-reference.md` diffs to `it/`, `es/`, `fr/`:** Add the 3 `SPECHATCH_BOARD_SESSION_*` env vars, `spechatch ci pr-comment`, and `--global` flags across all 3 translated locales per `DEC-0001`.
- [x] **T3 — Update `bundled-skills-and-rules.md` across all 4 locales (`en`, `it`, `es`, `fr`):** Update skill counts (`30` → `31`, Core `18` → `19`), add `spechatch-setup-wizard` to the Core Skills table, and document `--global` user-level installation while preserving `000004`/`000005` SEO gates.
- [x] **T4 — Update homepage trust strip (`30` → `31` skills) across all 4 locales:** Update `src/content/docs/{,it/,es/,fr/}index.mdx` and `tests/homepage-content-eeat.test.mjs`.
- [x] **T5 — Add `tests/docs-v0142-parity.test.mjs` and verify all gates:** Run `make build && make test`, `spechatch_test_run`, `spechatch_verify`, and sync `specs/ROADMAP.md`.
