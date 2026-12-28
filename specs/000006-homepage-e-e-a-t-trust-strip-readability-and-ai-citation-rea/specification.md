---
id: '000006'
kind: spec
title: Homepage E-E-A-T Trust Strip, Readability, and AI Citation Readiness
status: done
created: 2026-12-28 14:08
updated: '2026-12-28 14:12'
tests:
  required: true
  files:
  - tests/homepage-content-eeat.test.mjs
---

# 000006 — Homepage E-E-A-T Trust Strip, Readability, and AI Citation Readiness

## 1. Intent & Problem

The `/seo-content` E-E-A-T review of `https://spechatch.dev/` (`81/100` Content Quality, `84/100` AI Citation Readiness) identified three concrete on-page content improvements:

1. **Missing visible "Who" & open-source trust signals on the homepage:** License (`MIT`), maintainer/repository attribution (`ctasca/spechatch`), and real-world dogfooding proof are not visible in the homepage body copy.
2. **No compact, quotable capability block for AI extraction:** Concrete product facts (`9 AI IDEs`, `30 bundled skills`, `19 rule packs`, `11 MCP tools`, `Python 3.11+`, `MIT license`) are scattered or omitted on the homepage.
3. **Long compound sentences:** Average prose sentence length on `/` is `21.9` words (above the `15–20` word readability sweet spot), driven by a 51-word sentence in *"What SpecHatch does"* and a multi-clause sentence in *"Scaling from solo repos to teams"*.

## 2. Scope & Non-Goals

### In Scope
- Add a compact, editorial open-source trust & quotable capability strip (`.sh-trust-strip` in `src/styles/custom.css`) across all 4 localized homepages (`src/content/docs/{,it/,es/,fr/}index.mdx`) stating: MIT open-source license, maintainer/repo link (`github.com/ctasca/spechatch`), PyPI package link, Python 3.11+, 9 AI IDEs, 30 bundled skills & 19 rule packs, 11 MCP tools, and dogfooded with SpecHatch itself.
- Tighten the long compound sentences in *"What SpecHatch does"* and *"Scaling from solo repos to teams"* across all 4 localized homepages so English prose averages ≤ 20 words per sentence without adding hype or AI-cliché phrasing.
- Add automated regression tests in `tests/homepage-content-eeat.test.mjs` linked to this spec.

### Out of Scope
- Off-site backlink outreach, external blog publishing, or third-party directory submissions (non-code marketing activities).
- Redesigning the homepage layout, colors, or hero section.
- Changing any guide pages under `src/content/docs/*/guides/`.

## 3. Acceptance Criteria

- [x] **AC-1 (Visible Trust & Quotable Fact Strip):** **GIVEN** all 4 built homepages (`dist/index.html`, `dist/it/index.html`, `dist/es/index.html`, `dist/fr/index.html`), **WHEN** `<main>` is inspected, **THEN** each page renders `.sh-trust-strip` containing MIT license, maintainer/GitHub link (`https://github.com/ctasca/spechatch`), PyPI link (`https://pypi.org/project/spechatch/`), and concrete capability counts (`9`, `30`, `19`, `11`, `Python 3.11+`).
- [x] **AC-2 (Readability & Concise Sentences):** **GIVEN** the built English homepage (`dist/index.html`), **WHEN** prose sentences in `<main>` (excluding code/script/style blocks) are measured, **THEN** average sentence length is `<= 20` words and total `<main>` word count remains `>= 500` words.
- [x] **AC-3 (Zero AI-Cliché & Zero Invisible Watermarks):** **GIVEN** all 4 source homepages (`src/content/docs/{,it/,es/,fr/}index.mdx`), **WHEN** scanned for invisible Unicode characters (ZWSP, ZWNJ, BOM, directional overrides, tag characters) and banned AI-cliché phrases (`delve`, `supercharge`, `seamlessly`, `leverage`, `cutting-edge`, `game-changer`, `revolutionize`), **THEN** zero matches are found.

## 4. Edge Cases, Empty States & Error Handling

- **Dark & light theme parity:** `.sh-trust-strip` must use Starlight CSS variables (`--sl-color-hairline-shade`, `--sl-color-bg-nav`, `--sl-color-gray-2`) so contrast stays readable in both themes and stacks cleanly on narrow mobile viewports (`<= 50rem`).
- **Existing SEO invariants:** Editing the 4 homepages must preserve all `000003` invariants (`<title>` ≤ 60 chars, meta description ≤ 160 chars, `<video>` without `autoplay` + `poster="/og-card.png"`, valid `SoftwareApplication` JSON-LD).

## 5. Clarifications / Open Questions

- None — all requirements map directly to the `/seo-content` findings.
