# SPECS-ROADMAP

<!-- managed-by: spechatch -->

## Specs

| ID | Title | Status | Epic | Version | Tasks | Updated |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `000001` | [Related Guides](000001-related-guides/specification.md) | `done` | - | - | 2/2 | 2026-12-28 13:15 |
| `000002` | [Seo Media](000002-seo-media/specification.md) | `done` | - | - | 2/2 | 2026-12-28 13:15 |
| `000003` | [SEO Audit Quick Wins and Schema Enrichment](000003-seo-audit-quick-wins-and-schema-enrichment/specification.md) | `done` | - | - | 5/5 | 2026-12-28 13:31 |
| `000004` | [French Bundled Skills SEO Parity and LCP Media Optimization](000004-french-bundled-skills-seo-parity-and-lcp-media-optimization/specification.md) | `done` | - | - | 5/5 | 2026-12-28 13:54 |
| `000005` | [GSC Indexing Hygiene, Inbound Related Links, and Italian Guide Parity](000005-gsc-indexing-hygiene-inbound-related-links-and-italian-guide/specification.md) | `done` | - | - | 4/4 | 2026-12-28 14:04 |
| `000006` | [Homepage E-E-A-T Trust Strip, Readability, and AI Citation Readiness](000006-homepage-e-e-a-t-trust-strip-readability-and-ai-citation-rea/specification.md) | `done` | - | - | 3/3 | 2026-12-28 14:12 |
| `000007` | [SpecHatch vs GitHub Spec Kit Competitor Comparison Page](000007-spechatch-vs-github-spec-kit-competitor-comparison-page/specification.md) | `done` | - | - | 5/5 | 2026-12-28 17:37 |
| `000008` | [Homepage Messaging, Conversion, Trust Signals, and FAQ](000008-homepage-messaging-conversion-trust-signals-and-faq/specification.md) | `done` | - | - | 5/5 | 2026-12-30 11:48 |
| `000009` | [Sync v0.142.1 Docs, Multilingual Parity, and Bundled Skills Update](000009-sync-v0-142-1-docs-multilingual-parity-and-bundled-skills-up/specification.md) | `done` | - | - | 5/5 | 2027-01-01 13:25 |
| `000010` | [Sync v0.144.0 Docs and Maintain 4-Locale Parity](000010-sync-v0-144-0-docs-and-maintain-4-locale-parity/specification.md) | `abandoned` | - | - | 0/2 | 2027-01-02 13:11 |
| `000011` | [Sync v0.147.1 Docs and 4-Locale Parity](000011-sync-v0-147-1-docs-and-4-locale-parity/specification.md) | `done` | - | - | 5/5 | 2027-01-02 13:16 |

## Architectural Decisions

| ID | Version | Date | Status | Choice | Rejected | Affected Specs | Scope |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| [`DEC-0001`](decisions/DEC-0001-maintain-100-multilingual-guide-and-cli-command.md) | `v0.1.0` | 2026-12-31 | `active` | Maintain 100% multilingual guide and CLI command parity across en, it, es, and fr on every docs sync | English-only docs syncs with deferred manual translations, Unreviewed machine translation at build time | - | `src/content/docs/guides/**`, `src/content/docs/it/guides/**`, … (+4) |
