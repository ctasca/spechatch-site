# 000005 — Atomic Tasks

- [x] **T1 — Add `X-Robots-Tag: noindex` for JSON indexes:** Update `public/_headers` with `X-Robots-Tag: noindex` for `/guides/index.json` and `/{it,es,fr}/guides/index.json`.
- [x] **T2 — Revise `000001` & rebalance `RELATED_GUIDES`:** Record a `revise` delta on `000001`, update `src/data/related-guides.ts` so every guide has >= 1 inbound link and the 4 newer guides each have >= 2 inbound links, and update `tests/related-guides.test.mjs`.
- [x] **T3 — Expand Italian guides to full parity:** Expand `src/content/docs/it/guides/bundled-skills-and-rules.md` (with WebP screenshots) and `src/content/docs/it/guides/retrospectives-and-planning-poker.md` to match English depth.
- [x] **T4 — Add regression tests & verify:** Create `tests/indexing-hygiene.test.mjs`, link it in `000005` frontmatter, run `make build`, `make test`, `spechatch_test_run(remote=true)`, and `spechatch_verify(mode="all", strict=true)`.
