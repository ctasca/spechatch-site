# 000007 — Technical Plan

## 1. Architecture & Modules

1. **Head-to-Head Comparison Content (`src/content/docs/{,it/,es/,fr/}guides/spechatch-vs-github-spec-kit.md`):**
   - English page (`>= 1,500` words): affiliation & "Last updated" disclosure, TL;DR verdict, verified side-by-side feature matrix, deep dive on architecture & enforcement (prompt-guided vs. deterministic pre-commit/CI), MCP comparison (`specify mcp` vs. `spechatch mcp`), team scaling (Git PRs vs. Incubator Live Spec Board), side-by-side workflow example, migration guide (`.specify/` → `specs/`), honest "When to choose each" verdict, and clean CTAs.
   - Full localized translations in `it/`, `es/`, and `fr/` (`>= 800` words each) with unique titles ≤ 60 chars and meta descriptions ≤ 160 chars.
2. **Comparison Structured Data (`src/components/Head.astro`):**
   - Detect comparison guide slugs (`spechatch-vs-github-spec-kit`, `spec-driven-development-tools-compared`) and append an `ItemList` node containing `SoftwareApplication` items (`SpecHatch`, `GitHub Spec Kit`, and for the roundup `AWS Kiro` and `OpenSpec`) inside the `@graph` JSON-LD.
3. **Navigation, Search Index & Internal Linking (`astro.config.mjs`, `scripts/generate-guides-index.mjs`, `src/data/related-guides.ts`):**
   - Add `guides/spechatch-vs-github-spec-kit` under **Use Cases** in `astro.config.mjs` with `it`/`es`/`fr` sidebar translations.
   - Add `'spechatch-vs-github-spec-kit'` to `CANONICAL_ORDER` in `scripts/generate-guides-index.mjs`.
   - Record a `revise` delta on `000001`, add `'spechatch-vs-github-spec-kit'` to `RELATED_GUIDES`, and point `spec-driven-development-tools-compared` and `spec-driven-development-vs-vibe-coding` to it (`>= 2` inbound links).

## 2. Data Contracts & Dependencies

- **Zero new dependencies** — pure Markdown, Astro `Head.astro`, and Node `node:test`.
- **Canonical entrypoints:** `make build` and `make test`.

## 3. Test Strategy

- **`tests/competitor-comparison.test.mjs`** (linked to `000007`):
  - Asserts AC-1 (all 4 locale pages built, in sitemap with `<lastmod>`, unique titles ≤ 60 chars, descs ≤ 160 chars, in `llms.txt`).
  - Asserts AC-2 (EN word count `>= 1,500`, comparison table, affiliation disclosure, date stamp, `github.com/github/spec-kit` citation).
  - Asserts AC-3 (`ItemList` + `SoftwareApplication` JSON-LD on both comparison pages).
  - Asserts AC-4 (`>= 2` inbound references in `RELATED_GUIDES`).
