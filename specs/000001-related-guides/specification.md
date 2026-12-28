---
id: '000001'
kind: spec
title: Related Guides
status: done
created: 2026-12-28 13:02
updated: '2026-12-28 13:15'
tests:
  required: true
  files:
  - tests/related-guides.test.mjs
hatched_from:
- src/data/related-guides.ts
---

# 000001 — Related Guides

## 1. Intent & Problem

Brownfield baseline specification hatched from existing `typescript` module `src/data/related-guides.ts`.

Provide deterministic, localized 3-guide cross-link recommendations (RELATED_GUIDES) and section headings (RELATED_HEADINGS) for src/components/Footer.astro so every guide page across en, it, es, and fr strengthens internal SEO linking and lowers crawl depth without editing synced Markdown guides.

## 2. Scope & Non-Goals

### In Scope
- **Language:** `typescript`
- **Source:** `src/data/related-guides.ts`
- **Public Symbols (2):** `RELATED_HEADINGS`, `RELATED_GUIDES`

### Out of Scope
- Dynamic runtime recommendations, client-side fetching, modifying synced Markdown guide files directly, or rendering related-guide blocks on non-guide pages (homepage, 404).

## 3. Acceptance Criteria

- [x] **AC-1:** **GIVEN** the set of guide slugs in `src/content/docs/guides/`, **WHEN** `RELATED_GUIDES` is indexed by any active guide slug, **THEN** it returns exactly 3 distinct, existing guide slugs with no self-links.
- [x] **AC-2:** **GIVEN** any supported locale (`en`, `it`, `es`, `fr`), **WHEN** `RELATED_HEADINGS` is queried, **THEN** it returns a non-empty localized heading string (falling back to `en` for unknown locales).

## 4. Edge Cases, Empty States & Error Handling

- Invalid / empty input: Unknown guide slugs yield an empty array so Footer.astro omits the related-guides block; unknown locale codes fall back to RELATED_HEADINGS.en and English guide metadata.
- Failure / auth boundaries: Pure static TypeScript data module evaluated at Astro build time with no auth, network I/O, or runtime timeout boundary; missing collection entries are skipped gracefully.

## 5. Clarifications / Open Questions

- Run `spechatch clarify 000001` to resolve the markers above before promoting this draft.

## Clarifications

- **Q:** Specify authorization, timeout, and failure behavior.
  **A (2026-12-28):** Pure static TypeScript data module evaluated at Astro build time with no auth, network I/O, or runtime timeout boundary; missing collection entries are skipped gracefully.
- **Q:** Specify validation and error responses.
  **A (2026-12-28):** Unknown guide slugs yield an empty array so Footer.astro omits the related-guides block; unknown locale codes fall back to RELATED_HEADINGS.en and English guide metadata.
- **Q:** List explicit non-goals and excluded responsibilities.
  **A (2026-12-28):** Dynamic runtime recommendations, client-side fetching, modifying synced Markdown guide files directly, or rendering related-guide blocks on non-guide pages (homepage, 404).
- **Q:** Summarize the business purpose and user-facing intent of this module.
  **A (2026-12-28):** Provide deterministic, localized 3-guide cross-link recommendations (RELATED_GUIDES) and section headings (RELATED_HEADINGS) for src/components/Footer.astro so every guide page across en, it, es, and fr strengthens internal SEO linking and lowers crawl depth without editing synced Markdown guides.
- **Q:** No matching test files were discovered; add automated test coverage.
  **A (2026-12-28):** Add automated Node test coverage verifying that every guide in src/content/docs/guides/ has 3 unique valid slugs in RELATED_GUIDES (no self-links) and all 4 locales exist in RELATED_HEADINGS.

## Revision 2 — Change Delta (2026-12-28 14:01)

**Summary:** Enforce zero inbound-orphan guides and rebalance inbound links for newer guides (per spec 000005).

### Added
- Require every active guide slug to have at least 1 inbound reference in RELATED_GUIDES (zero orphan guides).

### Modified
- Rebalance RELATED_GUIDES so bundled-skills-and-rules, retrospectives-and-planning-poker, spec-driven-development-tools-compared, and harness-engineering-beyond-prompting each receive >= 2 inbound links.

## Revision 3 — Change Delta (2026-12-28 17:30)

**Summary:** Add spechatch-vs-github-spec-kit to RELATED_GUIDES with inbound links (per spec 000007).

### Added
- Add spechatch-vs-github-spec-kit entry to RELATED_GUIDES with >= 2 inbound links from comparison guides.
