---
title: "SDD e Vibe Coding a confronto"
description: "Confronto ingegneristico tra Spec-Driven Development (SDD) e vibe coding: quando funziona ciascuno, dove falliscono le chat e come adottare l'SDD."
---

Il *vibe coding* (sviluppo guidato da prompt in chat) funziona bene per prototipi usa-e-getta e script rapidi. In un codebase di produzione con più sviluppatori, API longeve o requisiti di audit, però, i requisiti spariscono nelle chat chiuse e i refactor rompono silenziosamente comportamenti precedenti.

Lo **Spec-Driven Development (SDD)** mantiene la velocità degli agenti AI affiancando una breve specifica versionata in Git prima di scrivere codice.

## Confronto diretto

| Aspetto | Vibe Coding (Prompt in chat) | Spec-Driven Development (SDD) |
| --- | --- | --- |
| **Fonte di verità** | Cronologia chat effimera | Specifiche Markdown in Git (`specs/`) |
| **Ambiguità** | L'agente tira a indovinare | Bloccate dal gate `[NEEDS CLARIFICATION]` |
| **Criteri di accettazione** | Impliciti o assenti | Checkbox `GIVEN / WHEN / THEN` |
| **Memoria architetturale** | Persa tra sessioni | Decisioni `DEC-*` attive via MCP |
| **Verifica** | Controllo manuale | Guardrail anti-deriva + verifica test |
| **Roadmap e changelog** | Aggiornati a mano | Generati da Git in modo deterministico |

## Quando ha senso il vibe coding

- Script temporanei o spike esplorativi per validare un'idea.
- Prototipi UI rapidi prima di definire i requisiti.

## Quando conviene passare all'SDD

- **Repository multi-sviluppatore o multi-agente**, dove servono confini e non-obiettivi chiari.
- **Sistemi brownfield** in cui contratti ed endpoint esistenti non devono rompersi.
- **Rilasci tracciabili** da requisito a test fino a `CHANGELOG.md`.

## Un ciclo SDD leggero nella pratica

```bash
spechatch init --scan
spechatch new spec "Rate Limit Public API" --version 0.4.0
spechatch verify --staged
spechatch roadmap sync
```

## Approfondimenti

- [Metodologia e Filosofia](/it/guides/methodology-and-philosophy/)
- [Guida introduttiva](/it/guides/getting-started/)
- [Previeni la deriva degli agenti AI in Git](/it/guides/prevent-ai-coding-agent-drift/)
