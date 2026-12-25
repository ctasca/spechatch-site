---
title: "Previeni la deriva degli agenti AI in Git"
description: "Impedisci agli agenti AI di inventare requisiti, rompere specifiche completate, aggirare il Makefile o simulare test verdi con controlli deterministici in Git e CI."
---

Gli agenti AI scrivono codice velocemente, ma senza controlli meccanici introducono quattro forme ricorrenti di deriva (*drift*):

- **Deriva dei requisiti:** prompt ambigui spingono l'agente a inventare comportamenti nei casi limite.
- **Deriva di regressione e scope:** un refactor per la feature B altera silenziosamente file della feature A già completata.
- **Deriva dei test (falsi-verdi):** l'agente indebolisce asserzioni, lascia stub vuoti o dichiara test verdi senza eseguirli.
- **Deriva architetturale e dei comandi:** le nuove chat dimenticano le scelte tecniche passate e lanciano binari grezzi (`pytest`, `mypy`) ignorando il `Makefile`.

SpecHatch previene tutti e quattro i problemi con **controlli locali deterministici in Git e CI**, senza richiedere alcuna API key LLM.

## 1. Blocca il codice finché le ambiguità non sono risolte

Le domande aperte vengono marcate esplicitamente con `[NEEDS CLARIFICATION]`. Prima di scrivere codice:

```bash
spechatch clarify 000001
spechatch inspect 000001
```

Se restano marcatori aperti o mancano criteri BDD `GIVEN / WHEN / THEN`, il comando termina con codice di uscita diverso da zero.

## 2. Proteggi specifiche completate e file governati

Ogni decisione architetturale (`specs/decisions/DEC-*.md`) e lezione appresa (`specs/lessons/LL-*.md`) può dichiarare `scope` con file glob:

```bash
spechatch verify --staged
```

Se una modifica staged tocca file governati, SpecHatch segnala subito quali decisioni (`DEC-*`) e lezioni (`LL-*`) si applicano. In CI esegui `spechatch verify --diff origin/main --lint-tests`.

## 3. Intercetta test falsi-verdi e vuoti via AST

SpecHatch include un linter statico poliglotta (Python, JS/TS, Go, Rust, PHP):

```bash
spechatch verify --lint-tests --staged
```

Segnala corpi vuoti (`pass`), asserzioni banali (`assert True`) e marker `skip` ingiustificati. Con `spechatch test run`, ogni specifica riceve attribuzione JUnit reale (`executed_count > 0`) e passa a `REGRESSED` nella **Live Spec Board** se un test fallisce.

## 4. Memoria istituzionale persistente (`DEC-*` e `LL-*`)

```bash
spechatch decisions add \
  --choice "Store discounts in integer basis points" \
  --rejected "Floating-point percentages" \
  --reason "Avoid IEEE-754 rounding drift" \
  --scope "src/billing/**"

spechatch lessons add \
  --title "Reject expired promo codes at UTC midnight" \
  --severity high --scope "src/billing/**" \
  --error-signature "PromoExpiredError"
```

All'avvio della sessione MCP (`/spechatch-checkpoint`), `spechatch_context` inietta automaticamente decisioni e lezioni attive, evitando che l'agente ripeta errori già risolti.

## 5. Vincola gli agenti agli entrypoint canonici e automatizza in CI

Dichiara `Makefile`, `Justfile` o `package.json` in `spechatch.project.yml` con `forbid_raw: [pytest, ruff, mypy]` e installa il pre-commit hook:

```bash
spechatch install-hooks
spechatch retro --since 14d
```

## Prossimi passi

- Confronta gli strumenti in [Strumenti SDD a confronto](/it/guides/spec-driven-development-tools-compared/).
- Esplora [Truth-Driven Lifecycle Engineering (TDLE)](/it/guides/truth-driven-lifecycle-engineering/) e il [Registro Decisioni Architetturali](/it/guides/architectural-decisions/).
