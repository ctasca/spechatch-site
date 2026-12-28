---
id: '000005'
kind: spec
title: GSC Indexing Hygiene, Inbound Related Links, and Italian Guide Parity
status: done
created: 2026-12-28 14:00
updated: '2026-12-28 14:04'
tests:
  required: true
  files:
  - tests/indexing-hygiene.test.mjs
---

# 000005 — GSC Indexing Hygiene, Inbound Related Links, and Italian Guide Parity

## 1. Intent & Problem

Google Search Console reported **10 URLs** under *"Crawled – currently not indexed"* on `spechatch.dev` (crawled Dec 26, 2026). Diagnosing all 10 URLs revealed three actionable on-site causes:

1. **Machine-readable JSON endpoint crawled for Search (`/it/guides/index.json`):** `guides/index.json` (across `en`, `it`, `es`, `fr`) is a structured search index for `spechatch ask` and LLMs, not an HTML landing page. Without an `X-Robots-Tag: noindex` response header, Googlebot crawls it and flags it as unindexed noise.
2. **Zero inbound contextual `RELATED_GUIDES` links on newer guides:** `bundled-skills-and-rules`, `retrospectives-and-planning-poker`, and `spec-driven-development-tools-compared` each have **0** other guides pointing to them in `src/data/related-guides.ts`, and `harness-engineering-beyond-prompting` has only **1**. Strengthening contextual inbound links from core guides improves crawl priority across all 4 locales.
3. **Condensed Italian guide parity:** `it/guides/bundled-skills-and-rules.md` (`567` words, `42%` of EN) and `it/guides/retrospectives-and-planning-poker.md` (`535` words, `56%` of EN) are substantially thinner than their English counterparts.

## 2. Scope & Non-Goals

### In Scope
- Add `X-Robots-Tag: noindex` rules in `public/_headers` for `/guides/index.json`, `/it/guides/index.json`, `/es/guides/index.json`, and `/fr/guides/index.json` (preserving normal HTTP 200 access for `spechatch ask` and LLM clients).
- Rebalance `RELATED_GUIDES` in `src/data/related-guides.ts` (after recording a `revise` delta on `000001`) so **every** active guide slug in `src/content/docs/guides/` has at least **1** inbound link from another guide, and the 4 newer guides (`bundled-skills-and-rules`, `retrospectives-and-planning-poker`, `spec-driven-development-tools-compared`, `harness-engineering-beyond-prompting`) each have at least **2** inbound links.
- Expand `src/content/docs/it/guides/bundled-skills-and-rules.md` (with WebP screenshots) and `src/content/docs/it/guides/retrospectives-and-planning-poker.md` to full functional parity with their English counterparts (`>= 900` words and `>= 800` words respectively).
- Add automated regression tests in `tests/related-guides.test.mjs` (enforcing >= 1 inbound link per guide) and `tests/indexing-hygiene.test.mjs` (verifying `public/_headers` `X-Robots-Tag: noindex` and Italian parity).

### Out of Scope
- Deploying to Cloudflare Workers (`npm run deploy`) or manually clicking "Request Indexing" in Google Search Console (performed by the user after commit).
- Adding `Disallow` rules in `robots.txt` for `guides/index.json` (we rely on `X-Robots-Tag: noindex` so Googlebot can observe the directive and drop the URL cleanly).
- Expanding `es/` or `fr/` copies of `spec-driven-development-tools-compared.md` (already > 1,050 words each).

## 3. Acceptance Criteria

- [x] **AC-1 (JSON Index Noindex Header):** **GIVEN** `public/_headers` (and built `dist/_headers`), **WHEN** inspected for Cloudflare static asset header rules, **THEN** `/guides/index.json`, `/it/guides/index.json`, `/es/guides/index.json`, and `/fr/guides/index.json` each declare `X-Robots-Tag: noindex` without blocking HTTP 200 retrieval.
- [x] **AC-2 (Zero Orphan Guides in `RELATED_GUIDES`):** **GIVEN** all active guide slugs in `src/content/docs/guides/`, **WHEN** inbound references across `RELATED_GUIDES` in `src/data/related-guides.ts` are counted, **THEN** every guide slug has at least `1` inbound link (no orphan guides), and `bundled-skills-and-rules`, `retrospectives-and-planning-poker`, `spec-driven-development-tools-compared`, and `harness-engineering-beyond-prompting` each have at least `2` inbound links.
- [x] **AC-3 (Italian Guide Parity):** **GIVEN** the built `dist/it/guides/bundled-skills-and-rules/index.html` and `dist/it/guides/retrospectives-and-planning-poker/index.html`, **WHEN** audited, **THEN** both have `<title>` ≤ 60 chars, meta description ≤ 160 chars, valid `TechArticle` JSON-LD, and main content word counts of at least `900` words (`bundled-skills-and-rules`) and `800` words (`retrospectives-and-planning-poker`).

## 4. Edge Cases, Empty States & Error Handling

- **Cloudflare `_headers` inheritance:** In Cloudflare Assets `_headers`, per-path blocks apply alongside `/*` rules; adding explicit `/guides/index.json` and `/{it,es,fr}/guides/index.json` blocks ensures every locale's JSON index receives `X-Robots-Tag: noindex` without affecting any HTML page.
- **Revising `000001` contract:** Because `src/data/related-guides.ts` is governed by completed spec `000001`, record a `revise` delta on `000001` before editing `src/data/related-guides.ts` and re-sync `000001` to `done` once tests pass.
- **No self-links or broken slugs:** Rebalancing `RELATED_GUIDES` must preserve `000001` invariants (exactly 3 distinct, existing, non-self slugs per guide).

## 5. Clarifications / Open Questions

- None — all requirements are directly grounded in the 10 GSC URLs and local parity audit.
