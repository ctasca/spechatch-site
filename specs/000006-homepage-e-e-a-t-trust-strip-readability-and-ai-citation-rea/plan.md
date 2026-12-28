# 000006 — Technical Plan

## 1. Architecture & Modules

1. **Trust & Capability Strip Styling (`src/styles/custom.css`):**
   - Add understated `.sh-trust-strip` / `.sh-trust-facts` styling using Starlight theme tokens (hairline border, compact key-value / inline fact pills, mobile wrap).
2. **Localized Homepage Copy (`src/content/docs/{,it/,es/,fr/}index.mdx`):**
   - Split the long compound sentences in *"What SpecHatch does"* and *"Scaling from solo repos to teams"* into crisp 2-sentence paragraphs.
   - Insert the localized `.sh-trust-strip` right under the **Install** section (natural developer placement next to `uv`/`pipx`/`pip`, showing MIT license, GitHub `ctasca/spechatch`, PyPI, Python 3.11+, 9 AI IDEs, 30 skills / 19 rule packs, 11 MCP tools, and dogfooding note).

## 2. Data Contracts & Dependencies

- **Zero new dependencies** — pure MDX + CSS + Node built-in `node:test`.
- **Canonical entrypoints:** `make build` and `make test`.

## 3. Test Strategy

- **`tests/homepage-content-eeat.test.mjs`** (linked to `000006`):
  - Asserts AC-1 (`.sh-trust-strip`, MIT, GitHub, PyPI, concrete counts across all 4 locales).
  - Asserts AC-2 (English homepage prose average sentence length `<= 20` words and word count `>= 500`).
  - Asserts AC-3 (0 invisible Unicode characters and 0 banned AI-cliché phrases across all 4 `index.mdx` files).
