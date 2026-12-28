# 000003 — Atomic Tasks

- [x] **T1 — Fix duplicate & oversized titles and meta descriptions:** Deduplicate `Harness Engineering in SpecHatch`, shorten the 3 titles > 60 chars and 16 descriptions > 160 chars across `en`/`it`/`es`/`fr`, and sync matching descriptions in `scripts/sync-docs.mjs`.
- [x] **T2 — Add `<lastmod>` to sitemap:** Inject ISO-8601 `<lastmod>` timestamps into every `<url>` entry of `dist/sitemap-0.xml` during build.
- [x] **T3 — Optimize homepage `<video>` embeds:** Remove `autoplay` and add a valid `poster` attribute on `/`, `/it/`, `/es/`, and `/fr/`.
- [x] **T4 — Enrich JSON-LD structured data:** Add `sameAs` and `softwareVersion` to homepage `SoftwareApplication` JSON-LD and `dateModified` to guide `TechArticle` JSON-LD in `src/components/Head.astro`.
- [x] **T5 — Add regression tests & verify:** Create `tests/seo-audit.test.mjs`, run `make build`, `make test`, `spechatch_test_run(remote=true)`, and `spechatch_verify(mode="all", strict=true)`.
