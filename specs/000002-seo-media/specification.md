---
id: '000002'
kind: spec
title: Seo Media
status: done
created: 2026-12-28 13:02
updated: '2026-12-28 13:15'
tests:
  required: true
  files:
  - tests/seo-media.test.mjs
hatched_from:
- src/integrations/seo-media.mjs
---

# 000002 — Seo Media

## 1. Intent & Problem

Brownfield baseline specification hatched from existing `typescript` module `src/integrations/seo-media.mjs`.

Astro build integration (seoMediaIntegration) that injects exact PNG width, height, loading="lazy", and decoding="async" onto /images/*.png <img> tags in built HTML during astro:build:done to prevent CLS and improve Core Web Vitals without legacy remark/rehype dependencies.

## 2. Scope & Non-Goals

### In Scope
- **Language:** `typescript`
- **Source:** `src/integrations/seo-media.mjs`
- **Public Symbols (1):** `seoMediaIntegration`

### Out of Scope
- Image compression or format conversion, resizing files on disk, mutating external/non-/images/ images, or overwriting width, height, loading, or decoding attributes already declared on an <img> tag.

## 3. Acceptance Criteria

- [x] **AC-1:** **GIVEN** a built HTML file in `dist/` containing `<img src="/images/<file>.png">` where `<file>.png` exists in `public/images/`, **WHEN** `seoMediaIntegration` runs on `astro:build:done`, **THEN** it injects exact PNG IHDR `width` and `height` integers plus `loading="lazy"` and `decoding="async"` without overwriting pre-existing attributes.
- [x] **AC-2:** **GIVEN** an `<img>` referencing a missing or non-PNG file, **WHEN** `seoMediaIntegration` runs, **THEN** it completes without throwing and leaves `width`/`height` omitted while adding `loading="lazy"` and `decoding="async"`.

## 4. Edge Cases, Empty States & Error Handling

- Invalid / empty input: Missing files or non-PNG/invalid-signature files return null from readPngDimensions, omitting width/height without throwing while still adding loading="lazy" and decoding="async".
- Failure / auth boundaries: Build-time local filesystem hook only (no auth or network I/O); filesystem read errors are caught and cached as null so a missing asset never fails astro build.

## 5. Clarifications / Open Questions

- Run `spechatch clarify 000002` to resolve the markers above before promoting this draft.

## Clarifications

- **Q:** Specify authorization, timeout, and failure behavior.
  **A (2026-12-28):** Build-time local filesystem hook only (no auth or network I/O); filesystem read errors are caught and cached as null so a missing asset never fails astro build.
- **Q:** Specify validation and error responses.
  **A (2026-12-28):** Missing files or non-PNG/invalid-signature files return null from readPngDimensions, omitting width/height without throwing while still adding loading="lazy" and decoding="async".
- **Q:** List explicit non-goals and excluded responsibilities.
  **A (2026-12-28):** Image compression or format conversion, resizing files on disk, mutating external/non-/images/ images, or overwriting width, height, loading, or decoding attributes already declared on an <img> tag.
- **Q:** Summarize the business purpose and user-facing intent of this module.
  **A (2026-12-28):** Astro build integration (seoMediaIntegration) that injects exact PNG width, height, loading="lazy", and decoding="async" onto /images/*.png <img> tags in built HTML during astro:build:done to prevent CLS and improve Core Web Vitals without legacy remark/rehype dependencies.
- **Q:** No matching test files were discovered; add automated test coverage.
  **A (2026-12-28):** Add automated Node test coverage for PNG IHDR dimension parsing, HTML attribute injection idempotency, preservation of existing attributes, and graceful handling of missing or non-PNG files.

## Revision 2 — Change Delta (2026-12-28 13:49)

**Summary:** Support WebP dimension parsing and eager/high-priority loading on the first /images/ image per page (per spec 000004).

### Added
- Support WebP (VP8/VP8L/VP8X) header dimension parsing alongside PNG IHDR.
- Inject loading="eager" and fetchpriority="high" on the first /images/ content image per page for LCP.

### Modified
- Apply loading="lazy" only to the 2nd+ /images/ image per page instead of the first above-the-fold image.
