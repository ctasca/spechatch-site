---
title: "Guide des Skills et Rule Packs intégrés"
description: "Référence complète des 30 skills IA et 19 rule packs intégrés à SpecHatch : rôle de chacun, installation, synchronisation multi-IDE et usage quotidien."
---

SpecHatch embarque **30 skills IA** et **19 rule packs** prêts à l'emploi — traduits en **5 langues** (`en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`), 100 % offline-first et synchronisés dans tous vos IDE IA (`antigravity`, `cursor`, `claude`, `codex`, `copilot`, etc.) depuis `spechatch.project.yml`.

![Catalogue des skills et rule packs SpecHatch](/images/agents-catalog.png)

## Installer, lister et synchroniser

```bash
# Lister tous les skills et rule packs disponibles
spechatch skills list
spechatch rules list

# Ajouter des skills de méthodologie optionnels (ex. Planning Poker, BDD, DDD)
spechatch skills add spechatch-planning-poker spechatch-bdd-testing

# Ajouter des rule packs de méthodologie et langage
spechatch rules add conventional-commits tdd-first python-uv

# Synchroniser tous les IDE configurés
spechatch agents sync
```

![Synchronisation des skills et règles sur plusieurs IDE IA](/images/agents-sync-9-ides.png)

## Skills Core (18)

- **`spechatch-driven-development`** — Workflow SDD complet (Specify → Clarify → Plan → Tasks → Verify → Sync).
- **`spechatch-context`** et **`spechatch-checkpoint`** — Orientation de début de session, santé MCP/Incubator et état de branche Git.
- **`spechatch-understand`** — Explique ce qui a été réellement implémenté pour toute spec, épopée, bugfix ou hotfix.
- **`spechatch-roadmap-summarize`** — Synthèses sprint, release ou direction avec diffusion webhook optionnelle.
- **`spechatch-decisions`** et **`spechatch-lessons`** — Mémoire durable : Décisions Architecturales (`DEC-*`) et Leçons Apprises (`LL-*`).
- **`spechatch-retro`** — Rétrospectives factuelles basées sur `spechatch retro`.
- **`spechatch-pull-request`** — Titres et descriptions PR déterministes générés depuis votre modèle (`spechatch git pr`).
- **`spechatch-ask`** et **`spechatch-search`** — Réponses sourcées depuis les guides officiels et recherche BM25 locale.
- **`spechatch-link-spec`**, **`spechatch-release`**, **`spechatch-review`**, **`spechatch-security`**, **`spechatch-triage`**, **`spechatch-onboard`**, **`spechatch-sync-cursor`**.

![Utilisation de /spechatch-ask pour choisir entre Lesson Learned et Decision](/images/skill-spechatch-ask.png)

![Utilisation de /spechatch-understand pour vérifier DEC-0001](/images/skill-spechatch-understand.png)

## Skills de Méthodologie Optionnels (12)

Installez uniquement ceux qui correspondent à votre équipe (`spechatch skills add <nom>`) :

- **`spechatch-planning-poker`** — Planning Poker Agile Humain-IA en Fibonacci strict (`1, 2, 3, 5, 8, 13, 21, ?`), révélation à l'aveugle et sauvegarde via `spechatch estimate`.
- **`spechatch-bdd-testing`**, **`spechatch-domain-driven-design`**, **`spechatch-architecture-design`** — BDD/Gherkin, DDD stratégique/tactique et ADR.
- **`spechatch-hatch`** et **`spechatch-blueprint`** — Onboarding brownfield et architecture greenfield.
- **`spechatch-code-review`**, **`spechatch-bug-triage`**, **`spechatch-safe-refactor`**, **`spechatch-security-review`**, **`spechatch-semver`**, **`spechatch-accessibility-audit`**.

## Rule Packs intégrés (19)

- **Core (4) :** `spechatch-core`, `gitflow`, `quality-gate`, `release`.
- **Méthodologie (11) :** `acceptance-criteria`, `conventional-commits`, `tdd-first`, `security-hygiene`, `sql-migrations`, `docs-sync`, `always-bump-semver`, `clean-code`, `design-patterns`, `accessibility`, `domain-driven-design`.
- **Langages & Outillage (4) :** `python-uv`, `typescript-strict`, `go-standard`, `rust-cargo`.

Voir aussi : [Guide Rétrospectives et Planning Poker IA](/fr/guides/retrospectives-and-planning-poker/) · [Compilateur Universel d'Agents](/fr/guides/universal-agent-compiler/)
