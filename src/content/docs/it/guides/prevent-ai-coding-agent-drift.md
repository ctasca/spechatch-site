---
title: "Previeni la deriva degli agenti AI in Git"
description: "Impedisci agli agenti AI di inventare requisiti, rompere specifiche completate o simulare test verdi con controlli locali in Git."
---

Gli agenti di coding AI scrivono codice velocemente, ma senza guardrail meccanici introducono quattro forme di deriva: requisiti inventati su prompt ambigui, regressioni silenziose su funzionalità già completate, test saltati o falsi verdi e perdita della memoria architetturale tra sessioni.

SpecHatch previene questi problemi con controlli locali su Git.

## 1. Blocca il codice finché restano ambiguità

Le domande aperte in `specs/SPEC-0001/specification.md` vengono marcate con `[NEEDS CLARIFICATION]`. Prima di implementare:

```bash
spechatch verify
```

Se restano marker aperti, la verifica fallisce. Gli agenti collegati via MCP possono usare `spechatch_clarify` per sottoporre le domande a un umano.

## 2. Proteggi specifiche completate e file governati

```bash
spechatch verify --staged
```

Se le modifiche in staging toccano file legati a una specifica completata o a una decisione architetturale attiva (`DEC-*`), SpecHatch segnala la modifica prima del commit.

## 3. Intercetta test falsi verdi o saltati

SpecHatch esegue linting statico dei test su Python, JavaScript/TypeScript, Go, Rust e PHP e richiede l'esecuzione reale dei test collegati (`executed_count > 0`):

```bash
spechatch verify --lint-tests --staged
```

## 4. Mantieni la memoria architetturale tra sessioni

```bash
spechatch decisions add -i
```

Con `spechatch mcp`, `spechatch_context` inietta automaticamente solo le decisioni **`active`** in ogni nuova sessione AI.

## 5. Limita gli agenti ai comandi canonici

Dichiara i target approvati (`Makefile` o `justfile`) in `spechatch.project.yml` così gli agenti non inventano comandi shell arbitrari.

## Approfondimenti

- [Ingegneria del Ciclo di Vita (TDLE)](/it/guides/truth-driven-lifecycle-engineering/)
- [Decisioni Architetturali](/it/guides/architectural-decisions/)
- [Guida introduttiva](/it/guides/getting-started/)
