# 000011 — Atomic Tasks

- [x] **T1 — Run `npm run sync-docs` for `v0.147.1`:** Sync English `cli-reference.md`, `project-config-reference.md`, and `docs-version.json` (`0.142.1` → `0.147.1`).
- [x] **T2 — Propagate `project-config-reference.md` & `cli-reference.md` diffs to `it/`, `es/`, `fr/`:** Add `verify.coverage` / `verify.coverage_ignore` and `--coverage` / `--allow-orphan` across all 3 translated locales per `DEC-0001`.
- [x] **T3 — Update `bundled-skills-and-rules.md` across all 4 locales (`en`, `it`, `es`, `fr`):** Update counts to `34` skills (`22` Core) and `20` rule packs (`12` Methodology), add `spechatch-workspace`, `spechatch-spec-ops`, `spechatch-incubator-ops`, and `typed-config`.
- [x] **T4 — Update homepage trust strip (`34` skills / `20` rule packs) across all 4 locales:** Update `src/content/docs/{,it/,es/,fr/}index.mdx`, `tests/homepage-content-eeat.test.mjs`, and make `tests/docs-v0142-parity.test.mjs` forward-compatible.
- [x] **T5 — Add `tests/docs-v0147-parity.test.mjs` and verify all gates:** Run `make build && make test`, `spechatch_test_run`, `spechatch_verify`, and sync `specs/ROADMAP.md`.
