---
title: "Sincronizza regole Cursor, Claude Code e Copilot"
description: "Smetti di mantenere a mano CLAUDE.md, .cursor/rules/, AGENTS.md e istruzioni Copilot. Consolida le regole AI in un'unica fonte Git e compilale su 9 IDE."
---

Quando un team usa più editor AI, i file di istruzioni si moltiplicano rapidamente: `.cursor/rules/*.mdc` per Cursor, `CLAUDE.md` per Claude Code, `.github/copilot-instructions.md` per GitHub Copilot, `AGENTS.md` per Codex, oltre ai formati per Windsurf, Antigravity, Cline, Roo Code e Continue.

In poche settimane i file divergono e ogni sviluppatore riceve comportamenti incoerenti dal proprio agente. Con il **Compilatore Universale di Agenti** di SpecHatch mantieni una sola fonte canonica in Git con controllo di drift e scansione anti-prompt-injection.

## Matrice di compilazione per 9 IDE AI

| Editor / Agente AI | Target compilato | Formato |
| --- | --- | --- |
| **Cursor** | `.cursor/rules/*.mdc` | Regole MDC con frontmatter |
| **Claude Code** | `CLAUDE.md` + `.claude/skills/` | Markdown + skill |
| **OpenAI Codex** | `AGENTS.md` + `.agents/skills/` | Standard AGENTS |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Istruzioni repository |
| **Antigravity** | `.agents/rules/` + `.agents/skills/` | Regole e skill native |
| **Windsurf / Cline / Roo / Continue** | Target nativi dedicati | Regole IDE specifiche |

## Passo 1: Importa e deduplica le regole esistenti

```bash
spechatch agents import --dry-run
spechatch agents import
```

SpecHatch normalizza i file esistenti in un formato Markdown portabile e privo di duplicati.

## Passo 2: Scrivi le regole una volta sola e aggiungi skill pronte

```bash
spechatch agents list
spechatch agents add spechatch-checkpoint spechatch-lessons tdd-first --sync
```

## Passo 3: Compila in modo deterministico e sicuro

```bash
spechatch agents sync
```

Prima di scrivere qualsiasi file, SpecHatch scansiona regole e skill alla ricerca di pattern di prompt injection, caratteri Unicode nascosti e segreti esposti. Puoi scegliere se committare i target o impostare `gitignore_targets: true` in `spechatch.project.yml` per PR pulite.

## Passo 4: Verifica il sync in pre-commit e CI

```bash
spechatch verify --staged
spechatch security audit
```

Se qualcuno modifica direttamente `CLAUDE.md` o `.cursor/rules/*.mdc` senza aggiornare la fonte canonica, `spechatch verify` blocca subito la desincronizzazione.

## Prossimi passi

- Confronta gli strumenti in [Strumenti SDD a confronto](/it/guides/spec-driven-development-tools-compared/).
- Leggi la guida completa al [Compilatore Universale di Agenti](/it/guides/universal-agent-compiler/) e [Sicurezza Agenti AI e Prompt Injection](/it/guides/agent-security-and-prompt-injection/).
