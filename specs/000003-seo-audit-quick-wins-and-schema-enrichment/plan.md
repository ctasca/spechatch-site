# 000003 — Technical Plan

## 1. Architecture & Modules

1. **Frontmatter & Sync Hygiene (`src/content/docs/`, `scripts/sync-docs.mjs`):**
   - Localize the duplicate `Harness Engineering in SpecHatch` title so every locale has a unique `<title>`.
   - Shorten the 3 titles > 60 chars (`harness-engineering-beyond-prompting` in `en`, `es`, `it`) and 16 meta descriptions > 160 chars across `en`, `it`, `es`, `fr`.
   - Mirror English description updates in `scripts/sync-docs.mjs` where those guides are managed by `sync-docs`.
2. **Sitemap `<lastmod>` (`src/integrations/seo-media.mjs` or Astro sitemap integration):**
   - During `astro:build:done` (or `@astrojs/sitemap` `serialize` hook), inject `<lastmod>` derived from the corresponding source Markdown/MDX file's Git last-commit date (falling back to file `mtime` / build date) into every `<url>` entry in `dist/sitemap-0.xml`.
3. **Homepage `<video>` LCP Optimization (`src/content/docs/{,it/,es/,fr/}index.mdx`):**
   - Remove `autoplay` from the homepage `<video>` tag across all 4 locales and set `poster="/og-card.png"` (or a dedicated lightweight video poster image in `public/images/`) alongside `controls loop muted playsinline preload="metadata"`.
4. **JSON-LD Schema Enrichment (`src/components/Head.astro`, `src/content/docs/{,it/,es/,fr/}index.mdx`):**
   - Move or enrich homepage `SoftwareApplication` JSON-LD (either in `Head.astro` using `docs-version.json` for `softwareVersion` + `sameAs`, or in the 4 `index.mdx` files) so version updates stay DRY automatically.
   - Add `dateModified` (ISO-8601 date from `docs-version.json` `synced_at` or file mtime) to `TechArticle` in `src/components/Head.astro`.

## 2. Data Contracts & Dependencies

- **Zero new npm dependencies** — uses existing Node.js built-ins (`node:fs`, `node:path`, `node:test`, `node:assert/strict`) and Astro/Starlight APIs.
- **Canonical entrypoints:** Build via `make build` and test via `make test` / `spechatch_test_run`.
- **Schema contracts:**
  - `sitemap-0.xml`: `<url><loc>...</loc><lastmod>YYYY-MM-DDTHH:MM:SSZ</lastmod></url>`
  - `SoftwareApplication`: `sameAs: ["https://github.com/ctasca/spechatch", "https://pypi.org/project/spechatch/"]`, `softwareVersion: "<semver>"`
  - `TechArticle`: `dateModified: "<ISO-8601>"`

## 3. Test Strategy

- **`tests/seo-audit.test.mjs`** (linked in `000003` frontmatter and executed by `make test` & `spechatch_test_run`):
  - Verifies AC-1 (unique `<title>`, all titles ≤ 60 chars, all descriptions ≤ 160 chars across all built pages).
  - Verifies AC-2 (every `<url>` in `dist/sitemap-0.xml` has a valid ISO-8601 `<lastmod>`).
  - Verifies AC-3 (all 4 homepages have no `autoplay` video, `preload="metadata"`, and an existing `poster` asset).
  - Verifies AC-4 (valid JSON-LD with `sameAs` + `softwareVersion` on homepages and `dateModified` on guides).
