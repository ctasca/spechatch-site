---
title: "Éviter la dérive des agents IA dans Git"
description: "Empêchez les agents IA d'inventer des exigences, de casser des specs terminées ou de simuler des tests verts grâce à des contrôles Git locaux."
---

Les agents de codage IA écrivent du code rapidement, mais sans garde-fous mécaniques ils introduisent une dérive : exigences devinées sur des prompts ambigus, régressions sur des fonctionnalités terminées, tests ignorés ou faussement verts et perte de mémoire d'architecture entre sessions.

SpecHatch prévient ces problèmes avec des vérifications locales dans Git.

## 1. Bloquer le code tant qu'il reste des ambiguïtés

Les questions ouvertes dans `specs/SPEC-0001/specification.md` portent le marqueur `[NEEDS CLARIFICATION]`. Avant d'implémenter :

```bash
spechatch verify
```

S'il reste des marqueurs ouverts, la vérification échoue. Les agents connectés via MCP peuvent appeler `spechatch_clarify` pour demander validation à un humain.

## 2. Protéger les specs terminées et fichiers gouvernés

```bash
spechatch verify --staged
```

Si les modifications indexées touchent des fichiers liés à une spec terminée ou à une décision d'architecture active (`DEC-*`), SpecHatch vous alerte avant le commit.

## 3. Repérer les tests ignorés ou faussement verts

SpecHatch propose un linting statique des tests (Python, JavaScript/TypeScript, Go, Rust, PHP) et exige l'exécution réelle des tests liés (`executed_count > 0`) :

```bash
spechatch verify --lint-tests --staged
```

## 4. Conserver la mémoire d'architecture entre sessions

```bash
spechatch decisions add -i
```

Via `spechatch mcp`, `spechatch_context` injecte automatiquement uniquement les décisions **`active`** dans chaque nouvelle session IA.

## 5. Limiter les agents aux commandes canoniques

Déclarez vos cibles approuvées (`Makefile` ou `justfile`) dans `spechatch.project.yml` pour éviter les commandes shell arbitraires.

## Pour aller plus loin

- [Ingénierie Guidée par la Vérité (TDLE)](/fr/guides/truth-driven-lifecycle-engineering/)
- [Décisions d'Architecture](/fr/guides/architectural-decisions/)
- [Démarrage rapide](/fr/guides/getting-started/)
