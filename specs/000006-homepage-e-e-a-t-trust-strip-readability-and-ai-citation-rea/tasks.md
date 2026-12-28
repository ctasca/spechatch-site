# 000006 — Atomic Tasks

- [x] **T1 — Style `.sh-trust-strip`:** Add dark/light-theme-aware, mobile-responsive `.sh-trust-strip` styles to `src/styles/custom.css`.
- [x] **T2 — Update all 4 homepages:** Add the localized trust & quotable fact strip and tighten long compound sentences in `src/content/docs/{,it/,es/,fr/}index.mdx`.
- [x] **T3 — Add regression tests & verify:** Create `tests/homepage-content-eeat.test.mjs`, link it in `000006` frontmatter, run `make build`, `make test`, `spechatch_test_run(remote=true)`, and `spechatch_verify(mode="all", strict=true)`.
