---
title: "Synchroniser Cursor, Claude Code et Copilot"
description: "Ne maintenez plus CLAUDE.md, .cursor/rules/, AGENTS.md et Copilot à la main. Consolidez vos règles IA dans Git et compilez-les de façon déterministe vers 9 IDE."
---

Dès qu'une équipe combine Cursor (`.cursor/rules/*.mdc`), Claude Code (`CLAUDE.md`), GitHub Copilot (`.github/copilot-instructions.md`), Codex (`AGENTS.md`), Antigravity, Windsurf, Cline, Roo Code et Continue, les fichiers d'instructions divergent en quelques semaines.

Le **Compilateur Universel d'Agents** de SpecHatch remplace ces fichiers dispersés par une source canonique unique dans Git, avec détection de prompt injection et contrôle CI.

## Matrice de compilation pour 9 IDE IA

| Éditeur / Agent | Cible compilée | Format |
| --- | --- | --- |
| **Cursor** | `.cursor/rules/*.mdc` | Règles MDC avec frontmatter |
| **Claude Code** | `CLAUDE.md` + `.claude/skills/` | Markdown + skills |
| **OpenAI Codex** | `AGENTS.md` + `.agents/skills/` | Standard AGENTS |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Instructions dépôt |
| **Antigravity** | `.agents/rules/` + `.agents/skills/` | Règles et skills natifs |
| **Windsurf / Cline / Roo / Continue** | Fichiers natifs dédiés | Règles spécifiques |

## Workflow en 4 étapes

```bash
# 1. Importer et dédupliquer les règles existantes
spechatch agents import --dry-run
spechatch agents import

# 2. Ajouter des skills et packs vérifiés
spechatch agents add spechatch-checkpoint spechatch-lessons tdd-first --sync

# 3. Compiler vers tous les IDE configurés (avec scan de sécurité intégré)
spechatch agents sync

# 4. Vérifier la synchronisation en pré-commit et CI
spechatch verify --staged && spechatch security audit
```

## Étapes suivantes

- Consultez [Outils SDD comparés](/fr/guides/spec-driven-development-tools-compared/).
- Lisez [Compilateur Universel d'Agents](/fr/guides/universal-agent-compiler/) et [Sécurité des Agents IA](/fr/guides/agent-security-and-prompt-injection/).
