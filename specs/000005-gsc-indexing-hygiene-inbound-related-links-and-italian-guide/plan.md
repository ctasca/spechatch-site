# 000005 — Technical Plan

## 1. Architecture & Modules

1. **Cloudflare Header Rules (`public/_headers`):**
   - Append explicit `X-Robots-Tag: noindex` blocks for `/guides/index.json`, `/it/guides/index.json`, `/es/guides/index.json`, and `/fr/guides/index.json`.
2. **Inbound Cross-Link Graph (`src/data/related-guides.ts`):**
   - Record a `revise` delta on `000001` via `spechatch_spec_lifecycle(action="revise")`.
   - Update `RELATED_GUIDES` so every one of the 22 guide slugs has >= 1 inbound link and the 4 newly added guides (`bundled-skills-and-rules`, `retrospectives-and-planning-poker`, `spec-driven-development-tools-compared`, `harness-engineering-beyond-prompting`) each have >= 2 inbound links from high-authority core guides.
   - Extend `tests/related-guides.test.mjs` to enforce zero inbound-orphan guides.
3. **Italian Guide Expansion (`src/content/docs/it/guides/bundled-skills-and-rules.md`, `src/content/docs/it/guides/retrospectives-and-planning-poker.md`):**
   - Expand `it/guides/bundled-skills-and-rules.md` to full parity with the English guide (all 18 core skills, 12 optional methodology skills, 19 rule packs, daily workflow, and `< 200 KB` WebP screenshots).
   - Expand `it/guides/retrospectives-and-planning-poker.md` to full parity with the English guide (all 4 sections, token-splitting rationale, `spechatch estimate` / `spechatch retro` workflows, and all 3 screenshots).

## 2. Data Contracts & Dependencies

- **Zero new dependencies** — uses existing Astro build (`make build`) and Node test runner (`make test`).

## 3. Test Strategy

- Extend `tests/related-guides.test.mjs` to assert every guide has >= 1 inbound link in `RELATED_GUIDES`.
- Add `tests/indexing-hygiene.test.mjs` (linked to `000005`) covering AC-1, AC-2 (the 4 target guides >= 2 inbound links), and AC-3 (Italian guide word counts, titles, descriptions, and JSON-LD).
