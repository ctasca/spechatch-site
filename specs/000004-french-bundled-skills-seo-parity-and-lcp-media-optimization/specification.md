---
id: '000004'
kind: spec
title: French Bundled Skills SEO Parity and LCP Media Optimization
status: done
created: 2026-12-28 13:47
updated: '2026-12-28 13:54'
tests:
  required: true
  files:
  - tests/fr-bundled-skills-seo.test.mjs
---

# 000004 — French Bundled Skills SEO Parity and LCP Media Optimization

## 1. Intent & Problem

The `/seo-page` review of `https://spechatch.dev/fr/guides/bundled-skills-and-rules/` (score `88/100`) surfaced five concrete SEO, LCP, and localization improvements:

1. **First content image lazy-loaded (`first-image-lazy-loaded`):** `src/integrations/seo-media.mjs` currently injects `loading="lazy"` on every `/images/` screenshot, including the first above-the-fold image (`/images/agents-catalog.png`), delaying LCP.
2. **Three screenshots exceed 200 KB:** `/images/agents-catalog.png` (`222.9 KB`), `/images/skill-spechatch-ask.png` (`219.3 KB`), and `/images/agents-sync-9-ides.png` (`209.4 KB`) are unoptimized PNGs.
3. **French content depth parity:** `src/content/docs/fr/guides/bundled-skills-and-rules.md` has `421` body words (~31% of the English guide's `1,370` words), listing 16 skills and all 19 rule packs by name only without French descriptions or usage guidance.
4. **French title keyword alignment:** `Guide des Skills et Rule Packs intégrés` omits French developer search modifiers (`IA` / `règles IA`).
5. **Social & schema localization gaps:** `og:image:alt` is hardcoded in English inside `astro.config.mjs`, guide pages omit explicit `twitter:title` and `twitter:description`, and `TechArticle` JSON-LD lacks `datePublished` and `about` entity tags.

## 2. Scope & Non-Goals

### In Scope
- Update `src/integrations/seo-media.mjs` so the **first** `/images/` content image per HTML page receives `loading="eager"` and `fetchpriority="high"` (never `loading="lazy"`), while all subsequent `/images/` images continue receiving `loading="lazy"` and `decoding="async"`. Support WebP dimension parsing alongside PNG if WebP assets are used.
- Optimize or convert to WebP the 4 screenshots used by `bundled-skills-and-rules` (`agents-catalog`, `agents-sync-9-ides`, `skill-spechatch-ask`, `skill-spechatch-understand`) so every referenced image is strictly `< 200 KB` (target `< 100 KB`).
- Expand `src/content/docs/fr/guides/bundled-skills-and-rules.md` to full functional parity with `src/content/docs/guides/bundled-skills-and-rules.md` (French descriptions for all 30 skills and 19 rule packs, daily workflow usage, and updated French title `Guide des Skills et Règles IA intégrés` ≤ 60 chars with `| SpecHatch`).
- Move `og:image:alt` from `astro.config.mjs` into `src/components/Head.astro` with localized strings (`en`, `it`, `es`, `fr`), emit explicit `twitter:title` and `twitter:description` on guide pages, and add `datePublished` and `about` (`Spec-Driven Development`, `AI Coding Agents`) to `TechArticle` JSON-LD.
- Add automated test coverage validating all ACs (`tests/seo-audit.test.mjs` and `tests/seo-media.test.mjs`).

### Out of Scope
- Translating or expanding `it/` or `es/` copies of `bundled-skills-and-rules.md` (can be tracked in a follow-up spec if desired).
- Bulk-converting all remaining PNG screenshots in `public/images/` unrelated to this page.
- Modifying `scripts/sync-docs.mjs` image sync behavior for unrelated guides.

## 3. Acceptance Criteria

- [x] **AC-1 (LCP First Image):** **GIVEN** any built guide HTML page containing one or more `<img src="/images/...">` tags, **WHEN** `seoMediaIntegration` runs on `astro:build:done`, **THEN** the first `/images/` image on the page receives `loading="eager"` and `fetchpriority="high"` (not `loading="lazy"`), and all subsequent `/images/` images receive `loading="lazy"` and `decoding="async"` alongside exact `width` and `height`.
- [x] **AC-2 (Image Weight < 200 KB):** **GIVEN** the built `dist/fr/guides/bundled-skills-and-rules/index.html`, **WHEN** every content `<img>` asset referenced in `<main>` is measured on disk in `dist/`, **THEN** every image file is strictly under `200 KB` and has valid `width`, `height`, and descriptive French `alt` text.
- [x] **AC-3 (French Content Parity & Title):** **GIVEN** `src/content/docs/fr/guides/bundled-skills-and-rules.md`, **WHEN** built into `dist/fr/guides/bundled-skills-and-rules/index.html`, **THEN** the `<title>` includes `IA` / `Règles IA` within ≤ 60 characters (`Guide des Skills et Règles IA intégrés | SpecHatch`), the meta description is ≤ 160 characters, and the main body contains ≥ 900 words with French descriptions for all 30 skills and 19 rule packs.
- [x] **AC-4 (Localized OG, Twitter & TechArticle Schema):** **GIVEN** `dist/fr/guides/bundled-skills-and-rules/index.html`, **WHEN** `<head>` meta tags and JSON-LD are parsed, **THEN** `og:image:alt` is localized in French, explicit `twitter:title` and `twitter:description` match the page metadata, and `TechArticle` JSON-LD includes valid `datePublished`, `dateModified`, and `about` entries.

## 4. Edge Cases, Empty States & Error Handling

- **Pre-existing `loading` attribute:** If an `<img>` tag already explicitly specifies `loading="..."`, `seo-media.mjs` must preserve the author's explicit attribute rather than duplicating or overwriting it.
- **Revising `000002` contract:** Because `src/integrations/seo-media.mjs` is governed by completed spec `000002`, update `000002` via `spechatch_spec_lifecycle(action="revise")` before modifying `seo-media.mjs` so specifications remain aligned with code.
- **WebP vs. PNG fallback:** If WebP images are generated alongside existing PNGs, keep the original PNGs intact so any other locale or external link referencing `.png` never breaks (0 broken assets).

## 5. Clarifications / Open Questions

- None — all requirements are directly derived from the `/seo-page` review of `/fr/guides/bundled-skills-and-rules/`.
