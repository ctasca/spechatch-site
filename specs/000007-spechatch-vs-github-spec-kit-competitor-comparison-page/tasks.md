# 000007 — Atomic Tasks

- [x] **T1 — Author English comparison page:** Write `src/content/docs/guides/spechatch-vs-github-spec-kit.md` (`>= 1,500` words, verified facts, feature matrix, migration guide, affiliation/date disclosure).
- [x] **T2 — Localize for `it`, `es`, and `fr`:** Write translated versions in `src/content/docs/{it,es,fr}/guides/spechatch-vs-github-spec-kit.md` with unique titles ≤ 60 chars and descriptions ≤ 160 chars.
- [x] **T3 — Add `ItemList` + `SoftwareApplication` JSON-LD:** Update `src/components/Head.astro` to emit comparison structured data on `spechatch-vs-github-spec-kit` and `spec-driven-development-tools-compared`.
- [x] **T4 — Wire sidebar, index, and related guides:** Update `astro.config.mjs`, `scripts/generate-guides-index.mjs`, revise `000001`, and update `src/data/related-guides.ts` with ≥ 2 inbound links.
- [x] **T5 — Add regression tests & verify:** Create `tests/competitor-comparison.test.mjs`, link it in `000007` frontmatter, run `make build`, `make test`, `spechatch_test_run(remote=true)`, and `spechatch_verify(mode="all", strict=true)`.
