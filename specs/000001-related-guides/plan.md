# 000001 — Technical Plan

## 1. Architecture & Modules

- `src/data/related-guides.ts` (`typescript`)

## 2. Data Contracts & Dependencies

- No explicit routes/CLI commands/models detected; review public symbols in source.

## 3. Test Strategy

- Add automated Node test coverage verifying that every guide in src/content/docs/guides/ has 3 unique valid slugs in RELATED_GUIDES (no self-links) and all 4 locales exist in RELATED_HEADINGS.
