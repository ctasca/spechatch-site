---
title: "Sincronizza regole Cursor, Claude e Copilot"
description: "Smetti di mantenere a mano CLAUDE.md, .cursor/rules/ e istruzioni Copilot. Consolida le regole AI in Git e compilale su 9 IDE."
---

Quando un team usa più di un editor AI, i file di istruzioni si moltiplicano in fretta: `.cursor/rules/` per Cursor, `CLAUDE.md` per Claude Code, `.github/copilot-instructions.md` per GitHub Copilot, `AGENTS.md` per Codex, oltre ai formati di Windsurf, Antigravity, Cline, Roo Code e Continue.

Nel giro di poche settimane i file divergono e gli assistenti AI del team iniziano a seguire convenzioni contraddittorie.

## Passo 1: Importa le regole esistenti

Scansiona il repository in anteprima per vedere quali file vengono rilevati:

```bash
spechatch agents import --dry-run
spechatch agents import
```

SpecHatch normalizza e deduplica le regole esistenti in un'unica sorgente canonica dentro `.spechatch/agents/rules/` e `.spechatch/agents/skills/`.

## Passo 2: Scrivi le regole una sola volta

Mantieni convenzioni di codice, requisiti di test e confini architetturali in `.spechatch/agents/rules/`, oppure aggiungi pack dal catalogo integrato:

```bash
spechatch agents list
spechatch agents add tdd-first acceptance-criteria --sync
```

## Passo 3: Compila per tutti i 9 IDE AI

```bash
spechatch agents sync
```

SpecHatch genera i file nativi per Antigravity, Cursor, Claude Code, Codex, GitHub Copilot, Windsurf, Cline, Roo Code e Continue, analizzando ogni regola contro prompt injection e segreti esposti prima di scrivere su disco. Con `gitignore_targets: true` in `spechatch.project.yml` mantieni i diff Git puliti committando solo `.spechatch/agents/`.

## Passo 4: Intercetta la deriva in CI e pre-commit

```bash
spechatch verify --staged
```

Se qualcuno modifica manualmente un file generato invece della sorgente canonica, `spechatch verify` blocca il commit e segnala il disallineamento.

## Approfondimenti

- [Compilatore Universale di Agenti](/it/guides/universal-agent-compiler/)
- [Sicurezza Agenti AI e Prompt Injection](/it/guides/agent-security-and-prompt-injection/)
- [Agenti AI e MCP nativo](/it/guides/ai-agents-and-mcp/)
