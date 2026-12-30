# 000008 — Atomic Tasks

- [x] **T1 — Add `ReleaseMeta.astro` component and homepage CSS utilities:** Create `src/components/ReleaseMeta.astro` reading `docs-version.json` safely with locale-aware date formatting, and add `.sh-audience`, `.sh-before-after`, `.sh-mid-cta`, `.sh-release-meta`, and `.sh-faq` styles in `src/styles/custom.css`.
- [x] **T2 — Update English homepage (`src/content/docs/index.mdx`):** Implement outcome-first H1, audience line, focused hero CTA + mid-page repeat CTA, Before/After block, Incubator MIT pricing clarity, `<ReleaseMeta />` near Install, *"Who builds this"* + verifiable repo links in trust strip, and 5-question FAQ (keeping avg sentence length `<= 20` words).
- [x] **T3 — Update localized homepages (`it/`, `es/`, `fr/`):** Propagate all homepage messaging, CTA, Before/After, pricing, release meta, maintainer blurb, and 5-question FAQ updates across `src/content/docs/{it,es,fr}/index.mdx`.
- [x] **T4 — Emit homepage `FAQPage` JSON-LD in `src/components/Head.astro`:** Add localized 5-question `FAQPage` structured data on homepages alongside `SoftwareApplication`.
- [x] **T5 — Add regression tests and verify quality gates:** Create `tests/homepage-conversion-faq.test.mjs` covering AC-1 through AC-6, run `make build && make test`, run `spechatch_test_run` and `spechatch_verify`, and sync `specs/ROADMAP.md`.
