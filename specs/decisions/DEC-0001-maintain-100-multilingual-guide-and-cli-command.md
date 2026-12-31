---
id: DEC-0001
status: active
choice: Maintain 100% multilingual guide and CLI command parity across en, it, es,
  and fr on every docs sync
rejected:
- English-only docs syncs with deferred manual translations
- Unreviewed machine translation at build time
reason: npm run sync-docs only updates English guides from ../spechatch/docs/; without
  mandatory propagation to it/, es/, and fr/, localized guides and cli-reference.md
  silently drift and miss new CLI commands, flags, and config keys.
scope:
- src/content/docs/guides/**
- src/content/docs/it/guides/**
- src/content/docs/es/guides/**
- src/content/docs/fr/guides/**
- scripts/sync-docs.mjs
- docs-version.json
version: 0.1.0
created: 2026-12-31 11:34
updated: 2026-12-31 11:34
---

# DEC-0001 — Maintain 100% multilingual guide and CLI command parity across en, it, es, and fr on every docs sync

## 1. Context & Rationale

npm run sync-docs only updates English guides from ../spechatch/docs/; without mandatory propagation to it/, es/, and fr/, localized guides and cli-reference.md silently drift and miss new CLI commands, flags, and config keys.

## 2. Rejected Alternatives

- English-only docs syncs with deferred manual translations
- Unreviewed machine translation at build time

## 3. Consequences & Scope

- **Governed Paths:** `src/content/docs/guides/**`, `src/content/docs/it/guides/**`, `src/content/docs/es/guides/**`, `src/content/docs/fr/guides/**`, `scripts/sync-docs.mjs`, `docs-version.json`
- **Affected Specs:** *(none)*
