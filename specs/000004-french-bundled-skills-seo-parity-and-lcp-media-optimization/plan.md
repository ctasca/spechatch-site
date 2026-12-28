# 000004 — Technical Plan

## 1. Architecture & Modules

1. **LCP-Aware Media Integration (`src/integrations/seo-media.mjs`):**
   - Track per-page image index inside the HTML `replace` pass: index `0` gets `loading="eager" fetchpriority="high"`, index `>= 1` gets `loading="lazy"`.
   - Add lightweight WebP (`RIFF....WEBP` VP8/VP8L/VP8X) header dimension parsing alongside PNG IHDR parsing so `.webp` images under `/images/` also get exact `width`/`height`.
   - Record a post-merge revision on `000002` (`spechatch_spec_lifecycle(action="revise")`) before editing `src/integrations/seo-media.mjs`.
2. **Optimized WebP Screenshots (`public/images/*.webp`):**
   - Use `sharp` (already installed in `package.json`) to generate high-quality WebP versions of `agents-catalog.webp`, `agents-sync-9-ides.webp`, `skill-spechatch-ask.webp`, and `skill-spechatch-understand.webp` (all `< 100 KB`), leaving the original `.png` files intact for other locales.
3. **French Guide Full Parity (`src/content/docs/fr/guides/bundled-skills-and-rules.md`):**
   - Mirror the full section structure and tables of `src/content/docs/guides/bundled-skills-and-rules.md` in natural, technical French (all 18 core skills, 12 optional methodology skills, 19 rule packs, installation/sync workflows, and WebP image references).
   - Update frontmatter `title` to `"Guide des Skills et Règles IA intégrés"` (50 chars with ` | SpecHatch`).
4. **Localized Head Metadata & Enriched `TechArticle` (`src/components/Head.astro`, `astro.config.mjs`):**
   - Move `og:image:alt` out of `astro.config.mjs` into `Head.astro` with `en`/`it`/`es`/`fr` map.
   - Emit explicit `twitter:title` and `twitter:description` on guide pages.
   - Add `datePublished` and `about` (`Spec-Driven Development`, `AI Coding Agents`) to `TechArticle` JSON-LD.

## 2. Data Contracts & Dependencies

- **Zero new npm dependencies** — uses existing `sharp` for one-time WebP generation and Node built-ins for build/test.
- **Canonical entrypoints:** `make build` and `make test`.

## 3. Test Strategy

- Update `tests/seo-media.test.mjs` to assert first-image `loading="eager"` + `fetchpriority="high"`, subsequent-image `loading="lazy"`, and WebP dimension parsing.
- Add `tests/fr-bundled-skills-seo.test.mjs` (linked to `000004` upon creation) asserting AC-1 through AC-4 on `dist/fr/guides/bundled-skills-and-rules/index.html`.
