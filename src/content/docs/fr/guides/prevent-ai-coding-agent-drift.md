---
title: "Éviter la dérive des agents IA dans Git"
description: "Empêchez les agents IA d'inventer des exigences, de casser des specs terminées, de contourner votre Makefile ou de simuler des tests verts grâce à des contrôles Git et CI déterministes."
---

Sans garde-fous mécaniques, les agents IA introduisent quatre types de dérive : dérive d'exigences liée aux prompts ambigus, dérive de périmètre sur des specs déjà livrées, tests faux-verts (`assert True` ou stubs vides) et oubli des décisions d'architecture ou du `Makefile`.

**SpecHatch bloque ces quatre dérives de façon déterministe dans Git et CI**, sans aucune clé API LLM.

## 1. Bloquer le code tant que les ambiguïtés persistent

```bash
spechatch clarify 000001
spechatch inspect 000001
```

## 2. Protéger les specs livrées, décisions `DEC-*` et leçons `LL-*`

```bash
spechatch verify --staged --lint-tests
spechatch verify --diff origin/main --lint-tests
```

SpecHatch signale toute modification de fichiers gouvernés par `DEC-*` ou `LL-*`, analyse les tests Python, JS/TS, Go, Rust et PHP par AST pour bloquer les assertions vides, et relie les rapports JUnit (`spechatch test run`) directement au **Live Spec Board**.

## 3. Mémoire institutionnelle et hooks pré-commit

```bash
spechatch decisions add --choice "Store discounts in integer basis points" --rejected "Floating-point percentages" --reason "Avoid IEEE-754 drift" --scope "src/billing/**"
spechatch lessons add --title "Reject expired promo codes at UTC midnight" --severity high --scope "src/billing/**" --error-signature "PromoExpiredError"
spechatch install-hooks
spechatch retro --since 14d
```

## Étapes suivantes

- Consultez [Outils SDD comparés](/fr/guides/spec-driven-development-tools-compared/).
- Explorez [TDLE](/fr/guides/truth-driven-lifecycle-engineering/) et [Décisions d'Architecture](/fr/guides/architectural-decisions/).
