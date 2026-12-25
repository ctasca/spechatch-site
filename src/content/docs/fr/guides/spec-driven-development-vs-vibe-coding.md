---
title: "SDD face au Vibe Coding avec l'IA"
description: "Comparaison technique entre Spec-Driven Development (SDD) et vibe coding par prompts : quand chaque approche fonctionne, pourquoi la semaine deux casse et comment adopter le SDD."
---

Le codage guidé uniquement par prompts — souvent appelé *vibe coding* — fonctionne très bien pour un prototype jetable. Dans un dépôt de production multi-développeurs, le modèle cède dès la deuxième semaine : la fenêtre de chat se réinitialise, les décisions d'architecture disparaissent et les refactors introduisent des régressions silencieuses.

Le **Spec-Driven Development (SDD)** conserve la vitesse des agents IA en versionnant de courtes spécifications Markdown dans Git avant d'écrire du code, avec des contrôles déterministes.

## Comparaison directe

| Dimension | Vibe Coding (prompts seuls) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Source de vérité** | Historique de chat éphémère | Spécifications Markdown dans Git (`specs/`) |
| **Ambiguïtés** | L'agent devine silencieusement | Bloquées par `[NEEDS CLARIFICATION]` |
| **Critères d'acceptation** | Implicites ou absents | Cases BDD (`GIVEN / WHEN / THEN`) ou EARS |
| **Mémoire d'architecture** | Perdue entre sessions | Décisions `DEC-*` et leçons `LL-*` via MCP |
| **Intégrité des tests** | Vérification manuelle | Linting AST (`--lint-tests`) + attribution JUnit |
| **Commandes projet** | Commandes shell improvisées | Points d'entrée canoniques (`Makefile`, `package.json`) |
| **Feuille de route** | Maintenue à la main | Générée depuis Git + Live Spec Board |

## Exemple concret avec SpecHatch (zéro clé API LLM)

```bash
spechatch init --scan --auto-packs
spechatch new spec "Add Promo Discount Codes" --version 0.2.0
spechatch clarify 000001 && spechatch inspect 000001
spechatch test run --local
spechatch verify --staged --lint-tests
spechatch roadmap sync && spechatch board --local
```

Règle simple : **si le code est supprimé vendredi, utilisez le vibe coding. S'il doit être maintenu le mois prochain, écrivez une spec de 5 minutes.**

## Étapes suivantes

- Comparez les outils dans [Outils SDD comparés : SpecHatch, Spec Kit, Kiro, OpenSpec](/fr/guides/spec-driven-development-tools-compared/).
- Consultez [Démarrage rapide (SDD local)](/fr/guides/getting-started/) et [Éviter la dérive des agents IA dans Git](/fr/guides/prevent-ai-coding-agent-drift/).
