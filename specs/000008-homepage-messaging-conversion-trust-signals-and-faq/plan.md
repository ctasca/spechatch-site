# 000008 — Technical Plan

## 1. Architecture & Modules

- **`src/components/ReleaseMeta.astro` (new):** Lightweight server-rendered Astro component that reads `docs-version.json` at build time and renders a localized inline release-freshness line (e.g., `Latest release: v0.139.1 · synced Dec 30, 2026` with a direct link to GitHub Releases). Accepts a `lang` prop (`en` | `it` | `es` | `fr`) and renders nothing if `docs-version.json` is missing or invalid.
- **`src/styles/custom.css`:** Add editorial Starlight-variable-backed styles for:
  - `.sh-audience` (explicit "Who it's for" line under/near the hero or top section)
  - `.sh-before-after` (2-column Before vs. After comparison grid collapsing to 1 column below `50rem`)
  - `.sh-mid-cta` (repeated mid-page primary CTA bar after *"How it works"*)
  - `.sh-release-meta` (compact release version + date line near `## Install`)
  - `.sh-faq` (accessible `<details>`/`<summary>` 5-question FAQ list with dark/light parity)
- **`src/content/docs/{,it/,es/,fr/}index.mdx` (all 4 locales):**
  - Update `hero.title` to outcome-first copy (*"Keep AI coding agents aligned with specs in Git"* and localized equivalents) while keeping *"Spec-Driven Development"* in `hero.tagline` and `<title>` (`<= 60` chars).
  - Add an explicit audience line naming solo developers, teams, and AI editors (Cursor, Claude Code, Copilot, Codex, Antigravity).
  - Keep `"Get Started"` (`/guides/getting-started/` and localized paths) as the sole `primary` hero CTA; demote `How SDD Works` and `GitHub` to `minimal` text links.
  - Add `.sh-before-after` contrast inside *"What SpecHatch does"*.
  - Add `.sh-mid-cta` repeating `"Get Started"` immediately after *"How it works"*.
  - Clarify pricing in *"Scaling from solo repos to teams"* and `.sh-trust-strip`: explicitly state that both the CLI and the optional self-hosted Incubator server are free and MIT-licensed.
  - Render `<ReleaseMeta lang="..." />` near `## Install`.
  - Expand `.sh-trust-strip` with a concise *"Who builds this"* blurb attributing Carlo Tasca, linking to GitHub Discussions/Issues for contact, plus verifiable links to GitHub Releases and dogfooded `specs/ROADMAP.md` (preserving all `000006` AC-1 tokens).
  - Add `.sh-faq` with 5 concise `<details><summary>` Q&As (code privacy, setup time, lock-in/removal, editor compatibility, repo footprint).
- **`src/components/Head.astro`:** Emit a localized `FAQPage` JSON-LD block on the 4 homepages (matching the 5 visible FAQ questions/answers) alongside the existing `SoftwareApplication` schema.

## 2. Data Contracts & Dependencies

- **Input contract (`docs-version.json`):**
  ```json
  {
    "spechatch_version": "0.139.1",
    "synced_at": "2026-12-30T10:21:58.000Z"
  }
  ```
  `ReleaseMeta.astro` validates `spechatch_version` (non-empty string) and `synced_at` (parseable ISO date) and formats the date per locale (`Intl.DateTimeFormat`).
- **SEO & E-E-A-T contracts preserved:**
  - `000003`: unique `<title>` `<= 60` chars, meta description `<= 160` chars, `<video>` without `autoplay` + `poster="/og-card.png"`, valid `SoftwareApplication` JSON-LD.
  - `000006`: `.sh-trust-strip` retains `MIT`, GitHub link, PyPI link, `Python 3.11+`, `9`, `30`, `19`, `11`; English homepage prose averages `<= 20` words/sentence and `>= 500` total words; `0` banned AI clichés and `0` invisible Unicode watermarks across all 4 locales.
- **No new npm dependencies:** Zero external runtime packages or third-party badge image requests.

## 3. Test Strategy

- **`tests/homepage-conversion-faq.test.mjs` (new, linked to `000008`):**
  - Verifies AC-1 (outcome-first `<h1>`, *"Spec-Driven Development"* in tagline, explicit audience/editor mention across all 4 built homepages).
  - Verifies AC-2 (single `primary` hero CTA + `minimal` secondary actions, and `.sh-mid-cta` after *"How it works"*).
  - Verifies AC-3 (`.sh-before-after` present and explicit free + MIT Incubator pricing copy across all 4 locales).
  - Verifies AC-4 (dynamic `spechatch_version` from `docs-version.json` rendered in `.sh-release-meta`, plus *"Who builds this"* attribution with GitHub Discussions/Issues contact link and verifiable Releases/ROADMAP links).
  - Verifies AC-5 (`.sh-faq` contains 5 `<details><summary>` items across all 4 locales and `FAQPage` JSON-LD has 5 `Question` entities).
- **Existing test suites (`make test`):** All 7 existing suites (`000001`–`000007`) must continue to pass after `make build`.
