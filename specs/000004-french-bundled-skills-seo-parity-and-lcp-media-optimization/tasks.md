# 000004 — Atomic Tasks

- [x] **T1 — Revise `000002` & upgrade `seo-media.mjs`:** Record a `revise` delta on `000002`, update `src/integrations/seo-media.mjs` to mark the first `/images/` image per page `loading="eager" fetchpriority="high"` and support WebP dimensions, and update `tests/seo-media.test.mjs`.
- [x] **T2 — Generate WebP screenshots:** Convert the 4 `bundled-skills-and-rules` screenshots (`agents-catalog`, `agents-sync-9-ides`, `skill-spechatch-ask`, `skill-spechatch-understand`) to `< 200 KB` WebP files in `public/images/`.
- [x] **T3 — Expand French guide to full parity:** Translate and expand `src/content/docs/fr/guides/bundled-skills-and-rules.md` to match the English guide's full coverage of all 30 skills and 19 rule packs, update its `<title>` to include `Règles IA`, and reference the WebP screenshots.
- [x] **T4 — Localize OG/Twitter meta & enrich `TechArticle`:** Move `og:image:alt` into `src/components/Head.astro` per locale, emit `twitter:title`/`twitter:description` on guides, and add `datePublished` + `about` to `TechArticle` JSON-LD.
- [x] **T5 — Add regression tests & verify:** Create `tests/fr-bundled-skills-seo.test.mjs`, link it in `000004` frontmatter, run `make build`, `make test`, `spechatch_test_run(remote=true)`, and `spechatch_verify(mode="all", strict=true)`.
