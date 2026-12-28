---
id: '000007'
kind: spec
title: SpecHatch vs GitHub Spec Kit Competitor Comparison Page
status: done
created: 2026-12-28 14:48
updated: '2026-12-28 17:37'
tests:
  required: true
  files:
  - tests/competitor-comparison.test.mjs
---

# 000007 — SpecHatch vs GitHub Spec Kit Competitor Comparison Page

## 1. Intent & Problem

Developers evaluating Spec-Driven Development (SDD) tools frequently search high-intent comparison queries such as `"SpecHatch vs GitHub Spec Kit"`, `"GitHub Spec Kit alternative"`, and `"GitHub Spec Kit vs SpecHatch"`. While `spechatch.dev` already has a 4-tool roundup (`spec-driven-development-tools-compared`), it has no dedicated head-to-head comparison page targeting GitHub Spec Kit (`github/spec-kit`) directly.

Creating a balanced, fact-checked, SEO-optimized head-to-head comparison page across all 4 locales (`en`, `it`, `es`, `fr`)—complete with a verifiable feature matrix, explicit affiliation and "as of" disclosures, migration guidance, and `ItemList` / `SoftwareApplication` JSON-LD—captures competitive search intent without sacrificing engineering credibility.

## 2. Scope & Non-Goals

### In Scope
- Create `spechatch-vs-github-spec-kit.md` across all 4 locales (`en`, `it`, `es`, `fr`) with unique `<title>` tags ≤ 60 chars, meta descriptions ≤ 160 chars, explicit affiliation disclosure, "Last updated" date stamp, verified public citations (`github.com/github/spec-kit`, `speckit.org`), balanced feature matrix, honest trade-offs for both tools, side-by-side workflow comparison, migration guide (`.specify/` → `specs/`), and clear non-aggressive CTAs.
- Ensure the English comparison page meets the `seo-competitor-pages` depth guideline (`>= 1,500` words) and localized pages (`it`, `es`, `fr`) provide thorough, balanced translations (`>= 800` words each).
- Emit `ItemList` + `SoftwareApplication` JSON-LD (in addition to `TechArticle` and `BreadcrumbList`) in `src/components/Head.astro` for comparison pages (`spechatch-vs-github-spec-kit` and `spec-driven-development-tools-compared`).
- Register `spechatch-vs-github-spec-kit` in `astro.config.mjs` sidebar (**Use Cases**), `scripts/generate-guides-index.mjs` (`CANONICAL_ORDER`), and `src/data/related-guides.ts` (revise `000001` first, ensuring ≥ 2 inbound links from `spec-driven-development-tools-compared` and `spec-driven-development-vs-vibe-coding`).
- Add automated regression tests in `tests/competitor-comparison.test.mjs` linked to this spec.

### Out of Scope
- Dedicated head-to-head pages for AWS Kiro, OpenSpec, or Task Master AI (can be tracked in separate follow-up specs).
- Fabricating third-party review scores (`AggregateRating` is intentionally omitted because neither tool has verified G2/Capterra aggregate scores).

## 3. Acceptance Criteria

- [x] **AC-1 (All 4 Locales Built & SEO-Valid):** **GIVEN** a freshly built `dist/` site (`make build`), **WHEN** `/guides/spechatch-vs-github-spec-kit/` and its `it/`, `es/`, and `fr/` counterparts are audited, **THEN** all 4 pages exist in `dist/sitemap-0.xml` with `<lastmod>`, have unique `<title>` tags ≤ 60 chars, meta descriptions ≤ 160 chars, 5/5 `hreflang` tags, and appear in all 4 `llms.txt` files.
- [x] **AC-2 (Depth, Fairness & Disclosures):** **GIVEN** `dist/guides/spechatch-vs-github-spec-kit/index.html`, **WHEN** `<main>` content is audited, **THEN** it contains `>= 1,500` words, a Markdown comparison table comparing SpecHatch and GitHub Spec Kit, explicit affiliation disclosure, an `"as of"` / `"Last updated"` date stamp, and verifiable links to `https://github.com/github/spec-kit`.
- [x] **AC-3 (Comparison Schema Markup):** **GIVEN** `dist/guides/spechatch-vs-github-spec-kit/index.html` and `dist/guides/spec-driven-development-tools-compared/index.html`, **WHEN** `<script type="application/ld+json">` blocks are parsed, **THEN** both emit valid `ItemList` JSON-LD containing `SoftwareApplication` entries alongside `TechArticle` and `BreadcrumbList`.
- [x] **AC-4 (Internal Cross-Linking & Zero Orphans):** **GIVEN** `src/data/related-guides.ts`, **WHEN** tested via `tests/related-guides.test.mjs`, **THEN** `spechatch-vs-github-spec-kit` maps to 3 distinct valid slugs and receives `>= 2` inbound references from other guides.

## 4. Edge Cases, Empty States & Error Handling

- **Fairness & accuracy:** GitHub Spec Kit is MIT-licensed and now includes a local stdio MCP server (`specify mcp`) and bundled extensions—comparison claims must reflect those current public facts accurately rather than outdated assumptions.
- **No fabricated ratings:** Do not emit `AggregateRating` schema without verified third-party review data.
- **Revising `000001`:** Record a `revise` delta on `000001` before adding `spechatch-vs-github-spec-kit` to `src/data/related-guides.ts`, and re-sync `000001` to `done` once tests pass.

## 5. Clarifications / Open Questions

- None — all competitor facts were verified via web search against public GitHub Spec Kit documentation (`github/spec-kit`, `speckit.org`).
