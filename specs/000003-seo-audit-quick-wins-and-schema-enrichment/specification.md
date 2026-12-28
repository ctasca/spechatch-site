---
id: '000003'
kind: spec
title: SEO Audit Quick Wins and Schema Enrichment
status: done
created: 2026-12-28 13:26
updated: '2026-12-28 13:31'
tests:
  required: true
  files:
  - tests/seo-audit.test.mjs
---

# 000003 — SEO Audit Quick Wins and Schema Enrichment

## 1. Intent & Problem

The `/seo audit` of `https://spechatch.dev` (92 built pages across `en`, `it`, `es`, and `fr`) identified four high-impact, low-effort technical and on-page SEO gaps introduced as new guides were added:

1. **Title & snippet hygiene:** 1 duplicate `<title>` (`Harness Engineering in SpecHatch | SpecHatch`), 3 localized titles exceeding 60 characters (`harness-engineering-beyond-prompting` in `en`, `es`, `it`), and 16 meta descriptions exceeding 160 characters.
2. **Sitemap crawl-priority signal:** `dist/sitemap-0.xml` emits `<loc>` entries without `<lastmod>` timestamps, depriving Googlebot of its primary change-detection signal for static sites.
3. **Homepage LCP impact:** All 4 localized homepages embed `<video controls autoplay ... preload="metadata">`; because `autoplay` overrides `preload="metadata"`, mobile browsers eagerly download the `.mp4` payload on initial load without a `poster` frame.
4. **Entity & article schema completeness:** Homepage `SoftwareApplication` JSON-LD lacks `sameAs` (GitHub / PyPI) and `softwareVersion`, and guide `TechArticle` JSON-LD in `src/components/Head.astro` lacks `dateModified`.

Addressing these four items and guarding them with an automated Node test suite prevents future doc syncs or new guides from reintroducing SEO regressions.

## 2. Scope & Non-Goals

### In Scope
- Deduplicate `Harness Engineering in SpecHatch` across locales and trim the 3 titles > 60 chars and 16 meta descriptions > 160 chars across `src/content/docs/` (plus matching entries in `scripts/sync-docs.mjs` where applicable).
- Emit valid ISO-8601 `<lastmod>` timestamps for every `<url>` entry in `dist/sitemap-0.xml` during `make build`.
- Remove `autoplay` from the 4 homepage `<video>` tags (keeping `controls loop muted playsinline preload="metadata"` and adding a `poster` attribute).
- Enrich homepage `SoftwareApplication` JSON-LD with `sameAs` (`https://github.com/ctasca/spechatch`, `https://pypi.org/project/spechatch/`) and `softwareVersion`, and enrich guide `TechArticle` JSON-LD in `src/components/Head.astro` with `dateModified`.
- Add automated regression tests in `tests/seo-audit.test.mjs` linked to this spec.

### Out of Scope
- Off-site link building, external blog syndication, or Google Search Console manual submissions.
- Converting `public/images/*.png` screenshots to WebP/AVIF.
- Adding new guides or rewriting guide body copy beyond frontmatter titles/descriptions and homepage `<video>` attributes.

## 3. Acceptance Criteria

- [x] **AC-1:** **GIVEN** a freshly built `dist/` site (`make build`), **WHEN** all non-404 HTML pages across `en`, `it`, `es`, and `fr` are audited, **THEN** there are zero duplicate `<title>` values, zero `<title>` tags exceeding 60 characters, and zero `<meta name="description">` tags exceeding 160 characters.
- [x] **AC-2:** **GIVEN** the generated `dist/sitemap-0.xml`, **WHEN** every `<url>` element is parsed, **THEN** every entry contains a valid ISO-8601 `<lastmod>` timestamp.
- [x] **AC-3:** **GIVEN** the 4 localized homepages (`/`, `/it/`, `/es/`, `/fr/`), **WHEN** their `<video>` elements are inspected, **THEN** none use `autoplay`, all set `preload="metadata"`, and all specify a valid `poster` asset path present in `dist/`.
- [x] **AC-4:** **GIVEN** the rendered JSON-LD scripts across `dist/`, **WHEN** parsed as JSON, **THEN** every homepage `SoftwareApplication` includes `sameAs` (GitHub + PyPI URLs) and `softwareVersion`, and every guide `TechArticle` includes a valid ISO-8601 `dateModified`.

## 4. Edge Cases, Empty States & Error Handling

- **Missing `docs-version.json` or Git history:** Fall back cleanly to the source file mtime (or build timestamp) for `<lastmod>` and `dateModified`, and omit `softwareVersion` only if unreadable rather than crashing the build.
- **Sync-docs drift:** Any trimmed English guide description in `src/content/docs/guides/` must also be updated in `scripts/sync-docs.mjs` so subsequent `npm run sync-docs` runs do not revert the description length.
- **Non-guide pages:** `404.html`, localized `/404/` pages, and Google verification HTML files are excluded from content SEO assertions and sitemap entries.

## 5. Clarifications / Open Questions

- None — all four items are fully specified from the `/seo audit` evidence.
