---
title: "Comparatif des outils de Spec-Driven Development : SpecHatch vs. GitHub Spec Kit vs. Kiro vs. OpenSpec"
description: "Comparaison technique honnête entre SpecHatch, GitHub Spec Kit, AWS Kiro et OpenSpec : vérification offline, serveurs MCP, attribution des tests, compilateur multi-IDE et tableau temps réel."
---

Le **Spec-Driven Development (SDD)** s'est imposé comme l'antidote standard au *vibe coding* fragile basé uniquement sur le chat. Au lieu de laisser un agent IA improviser à partir de prompts éphémères, le SDD versionne des spécifications Markdown dans Git avant d'écrire du code.

En 2026, quatre outils dominent l'écosystème SDD : **SpecHatch**, **GitHub Spec Kit**, **Kiro (AWS)** et **OpenSpec (Fission AI)**. Ils partagent la même conviction — *l'intention appartient à Git, pas à l'historique du chat* — mais font des compromis très différents sur le contrôle déterministe, le verrouillage IDE, les tests et la visibilité d'équipe.

## Guide de choix rapide (TL;DR)

- **Choisissez [GitHub Spec Kit](https://github.com/github/spec-kit)** si vous cherchez un workflow léger par commandes slash (`/specify`, `/plan`, `/tasks`), agnostique de l'agent et proche de l'écosystème GitHub.
- **Choisissez [Kiro](https://kiro.dev)** si vous souhaitez un IDE IA complet (fork VS Code / Code OSS par AWS) avec spécifications EARS, fichiers *steering* et *hooks* intégrés à l'éditeur.
- **Choisissez [OpenSpec](https://openspec.dev)** si vous préférez une CLI Node/npm minimaliste pour projets brownfield basée sur des *delta specs* (`openspec/changes/`) compatible avec plus de 30 assistants IA.
- **Choisissez SpecHatch** si vous voulez une **vérification déterministe sans clé API LLM** qui passe du **développement solo offline dans Git** à la **collaboration d'équipe en temps réel** via le serveur auto-hébergé **Incubator** — avec anti-dérive, `--lint-tests`, attribution JUnit, `DEC-*`/`LL-*`, compilateur 9 IDE, MCP 11 outils et **Live Spec Board & Dependency Graph**.

---

## Matrice comparative

| Capacité | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) | Kiro (AWS) | OpenSpec (`openspec`) |
| --- | --- | --- | --- | --- |
| **Format** | CLI Python + MCP 11 outils + Incubator optionnel | CLI Python + commandes slash | IDE IA complet (Code OSS) | CLI Node/npm + skills `/opsx:*` |
| **Open source** | Open source (MIT), cœur 100% local | Open source (MIT) | IDE propriétaire (AWS) | Open source (MIT) |
| **Zéro clé API LLM** | **Oui** — tous les contrôles CLI sont déterministes | Scaffolding local ; workflow via LLM IDE | Nécessite backend Kiro / AWS | CLI locale ; workflow via LLM IDE |
| **Support IDE / Agents** | **Agnostique** (compile règles/skills pour 9 IDE) | **Agnostique** (10+ assistants) | **Kiro IDE uniquement** | **Agnostique** (30+ assistants) |
| **Format dans Git** | Markdown + frontmatter YAML strict (`specs/`) | Markdown (`.specify/`) | Markdown + EARS (`.kiro/specs/`) | Delta specs Markdown (`openspec/changes/`) |
| **Garde-fou anti-ambiguïté** | `clarify` + `inspect` déterministes (`[NEEDS CLARIFICATION]`) | `/clarify` (piloté par LLM) | Raffinement EARS dans l'IDE | `/opsx:explore` (piloté par LLM) |
| **Détection tests faux-verts** | **Oui** (`verify --lint-tests` via AST) | Non | Non | Non |
| **Attribution tests JUnit** | **Oui** (`test run` lie pass/fail par spec) | Non | Non | Non |
| **Décisions d'Architecture (`DEC-*`)** | **Oui** — globs de fichiers + alertes sur diff staged | Fichier constitution seul | Fichiers steering (`.kiro/steering/`) | `design.md` par changement |
| **Leçons apprises (`LL-*`) & Rétro** | **Oui** — correspondance `error_signature` + `spechatch retro` | Non | Non | Non |
| **Points d'entrée canoniques** | **Oui** — impose `Makefile`/`Justfile`/`package.json` | Non | IDE Hooks (`.kiro/hooks/`) | Schémas custom (`config.yaml`) |
| **Serveur MCP natif** | **Oui** — 11 outils (`full`) / 5 outils (`core`) stdio | MCP local expérimental | Client MCP | Basé sur skills |
| **Solo vs. Collaboration d'Équipe** | **Les deux :** mode solo 100% offline **+** serveur auto-hébergé **Incubator** (baux actifs, tableau SSE partagé, historique tests multi-dev, webhooks) | Solo / PR Git | IDE solo / PR Git | Solo / PR Git (cross-repo bêta) |
| **Live Spec Board & Graphe** | **Oui** (`spechatch board --local` ou Incubator SSE avec indicateurs de tests par utilisateur) | Non | Panneau specs intégré | Non |
| **Attestation cryptographique** | **Oui** (`spechatch attest` bundle SHA-256) | Non | Non | Non |

---

## Analyse détaillée de chaque outil

### 1. GitHub Spec Kit (`specify`)
Associe une CLI Python (`specify init`, `specify check`) à des commandes slash (`/constitution`, `/specify`, `/clarify`, `/plan`, `/tasks`, `/analyze`, `/implement`) dans `.specify/`.
- **Points forts :** prise en main rapide pour les équipes GitHub, modèles pour plus de 10 agents IA, aucun verrouillage éditeur.
- **Compromis :** repose surtout sur le suivi des prompts par le LLM ; pas de linting AST des tests, pas d'attribution JUnit ni de tableau visuel temps réel.

### 2. Kiro (AWS)
IDE agentique basé sur Code OSS articulé autour des **Specs** (`.kiro/specs/` en syntaxe EARS), du **Steering** (`.kiro/steering/`) et des **Hooks** (`.kiro/hooks/`).
- **Points forts :** expérience tout-en-un soignée, syntaxe EARS native et automatisations à l'enregistrement.
- **Compromis :** lie le workflow à l'IDE Kiro ; les équipes sur Cursor, Claude Code, Codex ou Antigravity doivent changer d'éditeur.

### 3. OpenSpec (Fission AI)
CLI Node/npm open source (`@fission-ai/openspec`) conçue autour des *delta specs* (`openspec/changes/`) via `/opsx:propose`, `/opsx:apply` et `/opsx:archive`.
- **Points forts :** friction minimale sur codebases existantes (brownfield) et compatibilité avec plus de 30 assistants IA.
- **Compromis :** pas de contrôles CI stricts, pas de linting des tests, ni de registre `DEC-*`/`LL-*` ou de tableau partagé.

### 4. SpecHatch (`spechatch`)
CLI Python offline-first, serveur MCP à 11 outils et serveur optionnel **Incubator** conçus pour le **SDD** et l'**Ingénierie de Cycle de Vie Guidée par la Vérité (TDLE)**.
- **Points forts :** contrôles déterministes sans clé API (`clarify`, `verify --staged --lint-tests`, `security audit`, `attest`, `retro`), attribution JUnit par spec, décisions `DEC-*` et leçons `LL-*` auto-associées, compilateur pour 9 IDE et **Live Spec Board & Dependency Graph**.
- **Compromis :** plus structuré qu'un simple kit de prompts (superflu pour un script jetable) ; la synchronisation temps réel multi-développeurs nécessite l'Incubator auto-hébergé (`spechatch serve`).

---

## Développement Solo vs. Collaboration d'Équipe (Serveur Incubator)

GitHub Spec Kit, Kiro et OpenSpec sont avant tout conçus pour un **développeur seul en local**, où la coordination d'équipe repose uniquement sur les Pull Requests Git. SpecHatch couvre **les deux modes** :

- **Mode Solo (zéro serveur) :** toute la CLI et `spechatch board --local` fonctionnent 100% hors ligne dans Git.
- **Mode Équipe (`spechatch serve` — Incubator auto-hébergé sur SQLite, PostgreSQL, MySQL ou MariaDB) :** ajoute des **baux actifs sur les specs** pour éviter les collisions entre développeurs et agents en parallèle, un **Live Spec Board temps réel (SSE)** avec indicateurs de tests par utilisateur, un registre JUnit partagé, des décisions `DEC-*`, des leçons `LL-*` inter-dépôts et des webhooks (Slack / Teams).

---

## Démarrer avec SpecHatch en 30 secondes

```bash
uv tool install "spechatch[mcp]"
spechatch init --scan --auto-packs
spechatch hatch --dry-run
spechatch board --local
```

## Étapes suivantes

- Suivez le [Démarrage rapide (SDD local)](/fr/guides/getting-started/).
- Lisez [SDD face au Vibe Coding avec l'IA](/fr/guides/spec-driven-development-vs-vibe-coding/).
- Découvrez comment [Éviter la dérive des agents IA dans Git](/fr/guides/prevent-ai-coding-agent-drift/) et [Synchroniser Cursor, Claude et Copilot](/fr/guides/sync-cursor-claude-copilot-rules/).
