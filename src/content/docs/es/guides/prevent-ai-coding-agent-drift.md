---
title: "Evita la deriva de agentes de IA en Git"
description: "Impide que los agentes de IA inventen requisitos, rompan specs completadas, ignoren tu Makefile o simulen tests verdes con verificaciones deterministas en Git y CI."
---

Sin controles mecánicos, los agentes de IA introducen cuatro tipos de deriva (*drift*): deriva de requisitos por prompts ambiguos, deriva de alcance sobre specs ya completadas, tests falsos-verdes (`assert True` o cuerpos vacíos) y olvido de decisiones arquitectónicas y comandos del `Makefile`.

**SpecHatch bloquea los cuatro fallos de forma determinista en Git y CI** sin claves API de LLM.

## 1. Bloquea la implementación hasta resolver ambigüedades

```bash
spechatch clarify 000001
spechatch inspect 000001
```

Cualquier marcador `[NEEDS CLARIFICATION]` abierto detiene el avance antes de escribir código.

## 2. Protege specs completadas, decisiones `DEC-*` y lecciones `LL-*`

```bash
spechatch verify --staged --lint-tests
spechatch verify --diff origin/main --lint-tests
```

SpecHatch detecta cambios en archivos gobernados por `DEC-*` o `LL-*`, analiza tests en Python, JS/TS, Go, Rust y PHP mediante AST para detectar tests vacíos o triviales, y vincula resultados JUnit (`spechatch test run`) directamente a cada spec y al **Live Spec Board**.

## 3. Memoria institucional persistente y entrypoints canónicos

```bash
spechatch decisions add --choice "Store discounts in integer basis points" --rejected "Floating-point percentages" --reason "Avoid IEEE-754 drift" --scope "src/billing/**"
spechatch lessons add --title "Reject expired promo codes at UTC midnight" --severity high --scope "src/billing/**" --error-signature "PromoExpiredError"
spechatch install-hooks
spechatch retro --since 14d
```

## Próximos pasos

- Compara herramientas en [Herramientas SDD comparadas](/es/guides/spec-driven-development-tools-compared/).
- Explora [TDLE](/es/guides/truth-driven-lifecycle-engineering/) y [Decisiones Arquitectónicas](/es/guides/architectural-decisions/).
