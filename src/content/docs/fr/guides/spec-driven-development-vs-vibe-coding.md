---
title: "SDD face au Vibe Coding avec l'IA"
description: "Comparaison entre Spec-Driven Development (SDD) et vibe coding : quand utiliser chaque approche, limites des chats et adoption légère du SDD."
---

Le *vibe coding* (coder uniquement par prompts dans un chat) est efficace pour les prototypes jetables et les scripts ponctuels. Mais dans un dépôt de production avec plusieurs développeurs ou des API durables, les exigences disparaissent dans des discussions fermées et les refactorings cassent silencieusement des comportements existants.

Le **Spec-Driven Development (SDD)** conserve la rapidité des agents IA tout en plaçant une courte spécification versionnée dans Git avant le code.

## Comparaison directe

| Critère | Vibe Coding (Prompts) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Source de vérité** | Historique de chat éphémère | Spécifications Markdown dans Git (`specs/`) |
| **Ambiguïtés** | L'agent devine | Bloquées par `[NEEDS CLARIFICATION]` |
| **Critères d'acceptation** | Implicites ou absents | Cases `GIVEN / WHEN / THEN` |
| **Mémoire d'architecture** | Perdue entre sessions | Décisions `DEC-*` actives via MCP |
| **Vérification** | Contrôle manuel | Garde-fous anti-dérive + exécution des tests |
| **Feuille de route & changelog** | Maintenus à la main | Générés automatiquement depuis Git |

## Quand le vibe coding convient

- Scripts ponctuels ou prototypes exploratoires jetables.
- Maquettes rapides d'interface avant de figer le besoin.

## Quand le SDD fait la différence

- **Dépôts multi-développeurs ou multi-agents**, qui nécessitent des périmètres clairs.
- **Systèmes existants (brownfield)** dont les contrats ne doivent pas régresser.
- **Livraisons auditables** avec traçabilité de l'exigence jusqu'aux tests et au `CHANGELOG.md`.

## Une boucle SDD légère en pratique

```bash
spechatch init --scan
spechatch new spec "Rate Limit Public API" --version 0.4.0
spechatch verify --staged
spechatch roadmap sync
```

## Pour aller plus loin

- [Méthodologie et Philosophie](/fr/guides/methodology-and-philosophy/)
- [Démarrage rapide](/fr/guides/getting-started/)
- [Éviter la dérive des agents IA dans Git](/fr/guides/prevent-ai-coding-agent-drift/)
