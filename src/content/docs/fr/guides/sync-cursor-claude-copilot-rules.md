---
title: "Synchroniser Cursor, Claude et Copilot"
description: "Ne maintenez plus CLAUDE.md, .cursor/rules/ et Copilot à la main. Consolidez vos règles IA dans Git et compilez-les vers 9 IDE."
---

Lorsqu'une équipe utilise plusieurs éditeurs IA, les fichiers d'instructions se multiplient : `.cursor/rules/` pour Cursor, `CLAUDE.md` pour Claude Code, `.github/copilot-instructions.md` pour GitHub Copilot, `AGENTS.md` pour Codex, ainsi que Windsurf, Antigravity, Cline, Roo Code et Continue.

En quelques semaines, ces fichiers divergent et les assistants IA suivent des règles contradictoires.

## Étape 1 : Importer vos règles existantes

```bash
spechatch agents import --dry-run
spechatch agents import
```

SpecHatch normalise et déduplique vos règles existantes dans une source canonique unique sous `.spechatch/agents/rules/` et `.spechatch/agents/skills/`.

## Étape 2 : Écrire les règles une seule fois

Centralisez vos conventions de code et de tests dans `.spechatch/agents/rules/`, ou ajoutez des packs du catalogue intégré :

```bash
spechatch agents list
spechatch agents add tdd-first acceptance-criteria --sync
```

## Étape 3 : Compiler vers les 9 IDE IA

```bash
spechatch agents sync
```

SpecHatch génère les fichiers natifs pour les 9 éditeurs tout en analysant chaque règle contre l'injection de prompts et les fuites de secrets. Avec `gitignore_targets: true` dans `spechatch.project.yml`, seul `.spechatch/agents/` est commité.

## Étape 4 : Détecter la dérive en CI et pre-commit

```bash
spechatch verify --staged
```

Si quelqu'un modifie directement un fichier compilé au lieu de la source canonique, `spechatch verify` signale l'écart avant le commit.

## Pour aller plus loin

- [Compilateur Universel d'Agents](/fr/guides/universal-agent-compiler/)
- [Sécurité des Agents IA et Prompt Injection](/fr/guides/agent-security-and-prompt-injection/)
- [Agents IA et MCP natif](/fr/guides/ai-agents-and-mcp/)
