---
id: '000008'
kind: spec
title: Homepage Messaging, Conversion, Trust Signals, and FAQ
status: done
created: 2026-12-30 11:27
updated: '2026-12-30 11:48'
tests:
  required: true
  files:
  - tests/homepage-conversion-faq.test.mjs
---

# 000008 — Homepage Messaging, Conversion, Trust Signals, and FAQ

## 1. Intent & Problem

A first-time-visitor messaging and conversion review of `https://spechatch.dev/` identified concrete clarity and trust gaps on the homepage across eight dimensions:

1. **Outcome-first headline (5/10):** The current hero H1 (*"Spec-Driven Development, versioned in Git"*) names the methodology rather than the problem solved or outcome achieved. Visitors should immediately see what SpecHatch does for them while keeping *"Spec-Driven Development"* in the subheadline and `<title>` for SEO.
2. **Explicit audience ("Who it's for", 5/10):** The homepage does not clearly state which roles, team sizes, and AI editors SpecHatch is built for right under the hero headline.
3. **Concrete Before/After differentiation (8/10):** Adding a compact before-and-after contrast near the top makes it immediately obvious why SpecHatch beats maintaining editor rules by hand or relying on chat prompts alone.
4. **Focused primary CTA + repeated mid-page CTA (6/10):** The top hero currently gives equal visual weight to multiple actions (`Get Started`, `How SDD Works`, `GitHub`) and does not repeat a primary CTA after *"How it works"*.
5. **Explicit pricing clarity for Incubator (7/10):** The CLI is clearly MIT-licensed, but the optional Incubator server is mentioned without explicitly stating that it is also free and MIT-licensed (self-hosted).
6. **Release freshness & maintainer trust (6/10):** The homepage lacks a visible latest release version + date near the Install section (even though `docs-version.json` already tracks both) and a concise *"Who builds this"* maintainer blurb with a contact path.
7. **Objection-handling FAQ (7/10):** Common developer doubts (data privacy/telemetry, setup time, lock-in/removal, editor compatibility, and repo footprint) are not answered directly on the homepage.
8. **External proof (2/10):** Self-reported capability counts alone lack external signals; however, external badges or quotes should only be added if accurate, non-harmful, and genuinely verifiable.

## 2. Scope & Non-Goals

### In Scope
- Update the hero headline, tagline, and audience line across all 4 localized homepages (`src/content/docs/{,it/,es/,fr/}index.mdx`):
  - Lead H1 with the outcome (e.g., *"Keep AI coding agents aligned with specs in Git"*), keeping *"Spec-Driven Development"* in the subheadline and preserving `<title>` (`<= 60` chars) and meta description (`<= 160` chars).
  - Explicitly name target users and editors (*"For solo developers and teams using Cursor, Claude Code, Copilot, Codex, or Antigravity in Git repositories"*).
- Streamline hero CTAs to a single `primary` button and demote the other two hero actions to `minimal` text links; add a repeated conversion CTA block immediately after *"How it works"* across all 4 locales.
- Add a compact **Before vs. After** comparison block near *"What SpecHatch does"* across all 4 locales.
- Clarify pricing explicitly near *"Scaling from solo repos to teams"* and/or the trust strip: state that SpecHatch is free and MIT-licensed, including the self-hosted Incubator server (pending confirmation in Section 5).
- Display the latest release version and release date near `## Install` dynamically from `docs-version.json` (via a lightweight Astro component so it never drifts on future `npm run sync-docs` runs).
- Add a concise **"Who builds this"** maintainer blurb with a contact path (GitHub Discussions/Issues and/or email per Section 5).
- Add a **5-question FAQ** section using accessible native `<details>`/`<summary>` elements across all 4 locales answering:
  1. Does it send code anywhere?
  2. How long does setup take?
  3. Can I stop using it?
  4. Does it work with my editor?
  5. What does it add to my repo?
- Emit `FAQPage` JSON-LD on the homepage alongside the existing `SoftwareApplication` schema (or verify valid schema structure in `Head.astro`).
- Add automated regression tests in `tests/homepage-conversion-faq.test.mjs` linked to this spec while keeping all existing `000003` and `000006` tests green.

### Out of Scope
- Fabricating user testimonials, logos, or press mentions.
- Redesigning Starlight's global navigation, typography, or color palette.
- Changing guide pages under `src/content/docs/*/guides/`.
- Adding third-party analytics, tracking scripts, or runtime client-side JavaScript frameworks.

## 3. Acceptance Criteria

- [x] **AC-1 (Outcome-First Hero & Audience Line):** **GIVEN** all 4 built homepages (`dist/{,it/,es/,fr/}index.html`), **WHEN** the hero section is inspected, **THEN** the `<h1>` leads with the AI-agent alignment outcome (not the generic *"Spec-Driven Development, versioned in Git"*), the tagline retains *"Spec-Driven Development"*, and an explicit audience line names target users and AI editors (Cursor, Claude Code, Copilot).
- [x] **AC-2 (Focused Hero CTA & Mid-Page Repeat CTA):** **GIVEN** all 4 built homepages, **WHEN** hero and body CTAs are inspected, **THEN** the hero contains exactly one `primary` action button (with secondary links styled as `minimal`), and a repeated CTA block (`.sh-mid-cta`) appears after the *"How it works"* section.
- [x] **AC-3 (Before/After Contrast & Pricing Clarity):** **GIVEN** all 4 built homepages, **WHEN** `<main>` is inspected, **THEN** a compact Before/After comparison block (`.sh-before-after`) renders near the top of the page, and the copy explicitly states that both the CLI and optional Incubator server are free and MIT-licensed.
- [x] **AC-4 (Dynamic Release Version/Date & Maintainer Blurb):** **GIVEN** `docs-version.json` and all 4 built homepages, **WHEN** the Install and Trust sections are inspected, **THEN** the Install section displays the exact `spechatch_version` (e.g. `v0.139.1`) and formatted sync/release date from `docs-version.json`, and a *"Who builds this"* blurb attributes Carlo Tasca with a clickable contact link.
- [x] **AC-5 (5-Question Accessible FAQ):** **GIVEN** all 4 built homepages, **WHEN** the FAQ section (`.sh-faq`) is inspected, **THEN** it renders 5 `<details><summary>` Q&A pairs covering code privacy, setup time, lock-in/removal, editor compatibility, and repo footprint.
- [x] **AC-6 (Existing SEO, E-E-A-T, and Readability Invariants Preserved):** **GIVEN** `make build && make test`, **WHEN** the full test suite runs, **THEN** all `000003` SEO invariants, `000006` readability (`<= 20` avg words/sentence on English `/`, zero AI clichés, zero invisible Unicode characters), and `000008` tests pass with zero failures.
- [x] **AC-7 (AEO Schema Freshness, Organization Attribution & Question Headings):** **GIVEN** all 4 built homepages, **WHEN** HTML and JSON-LD are inspected, **THEN** each page emits `SoftwareApplication.dateModified`, `<time datetime="...">` in `.sh-release-meta`, top-level `Organization` JSON-LD with `founder` (Carlo Tasca) and LinkedIn `sameAs` (`https://www.linkedin.com/in/carlo-tasca`), at least 3 question-phrased `<h2>` subheadings, and an explicit `$0` price figure.

## 4. Edge Cases, Empty States & Error Handling

- **Missing or malformed `docs-version.json`:** The release-badge component must gracefully omit the version/date line instead of throwing a build error if `docs-version.json` is absent or unreadable.
- **Dark & light theme + mobile layout:** `.sh-before-after`, `.sh-mid-cta`, and `.sh-faq` must use Starlight CSS variables (`--sl-color-hairline`, `--sl-color-bg-nav`, `--sl-color-text-accent`) and stack cleanly to a single column below `50rem`.
- **Readability budget (`000006` AC-2):** New copy (Before/After, Who builds this, 5-question FAQ) must use crisp, short sentences so English homepage prose stays `<= 20` words per sentence on average.
- **Zero third-party layout shift / privacy:** Avoid external hotlinked badge images that block rendering or fail under ad-blockers unless explicitly approved in Section 5.

## 5. Clarifications / Open Questions

- Skip external shields.io star/download badges; link to verifiable GitHub Releases and dogfooded specs/ROADMAP.md (no user quotes yet). **Proof signals (Item 5):** Should we include live external shields.io badges for GitHub stars / PyPI downloads (note: small early-stage counts can backfire and add third-party image requests), or instead surface verifiable in-repo proof (direct links to GitHub Releases, dogfooded `specs/ROADMAP.md`, and CI/test suite)? Also, do you have 1–2 real, permissioned user quotes or named teams to include?
- Use "Get Started" linking to /guides/getting-started/ as the single primary hero button (with How SDD Works and GitHub demoted to minimal links) and repeat it after "How it works". **Primary CTA label & destination (Item 4):** Do you prefer `"Install in 1 minute"` scrolling to `#install`, or keeping `"Get Started"` linking to `/guides/getting-started/`?
- Confirmed: Incubator server is 100% free and MIT-licensed (self-hosted). Use GitHub Discussions/Issues as the contact channel in the "Who builds this" blurb. **Pricing & contact details (Items 6 & 7):** Please confirm (a) that the optional Incubator server is 100% free and MIT-licensed (no paid tier), and (b) what contact address/channel to publish in the *"Who builds this"* blurb (e.g., a public email address vs. GitHub Discussions / Issues).

## Clarifications

- **Q:** Clarification required
  **A (2026-12-30):** Confirmed: Incubator server is 100% free and MIT-licensed (self-hosted). Use GitHub Discussions/Issues as the contact channel in the "Who builds this" blurb.
- **Q:** Clarification required
  **A (2026-12-30):** Use "Get Started" linking to /guides/getting-started/ as the single primary hero button (with How SDD Works and GitHub demoted to minimal links) and repeat it after "How it works".
- **Q:** Clarification required
  **A (2026-12-30):** Skip external shields.io star/download badges; link to verifiable GitHub Releases and dogfooded specs/ROADMAP.md (no user quotes yet).
