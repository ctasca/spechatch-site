---
title: "Sincroniza reglas Cursor, Claude Code y Copilot"
description: "Deja de mantener CLAUDE.md, .cursor/rules/, AGENTS.md y Copilot a mano. Consolida tus reglas de IA en Git y compílalas de forma determinista para 9 IDEs."
---

Cuando un equipo combina Cursor (`.cursor/rules/*.mdc`), Claude Code (`CLAUDE.md`), GitHub Copilot (`.github/copilot-instructions.md`), Codex (`AGENTS.md`), Antigravity, Windsurf, Cline, Roo Code y Continue, las instrucciones divergen en pocas semanas.

El **Compilador Universal de Agentes** de SpecHatch reemplaza los archivos duplicados por una sola fuente canónica en Git con escaneo anti-prompt-injection y verificación en CI.

## Matriz de compilación para 9 IDEs de IA

| Editor / Agente | Archivo compilado | Formato |
| --- | --- | --- |
| **Cursor** | `.cursor/rules/*.mdc` | Reglas MDC con frontmatter |
| **Claude Code** | `CLAUDE.md` + `.claude/skills/` | Markdown + skills |
| **OpenAI Codex** | `AGENTS.md` + `.agents/skills/` | Estándar AGENTS |
| **GitHub Copilot** | `.github/copilot-instructions.md` | Instrucciones del repo |
| **Antigravity** | `.agents/rules/` + `.agents/skills/` | Reglas y skills nativas |
| **Windsurf / Cline / Roo / Continue** | Archivos nativos dedicados | Reglas específicas |

## Flujo en 4 pasos

```bash
# 1. Importar y deduplicar reglas existentes
spechatch agents import --dry-run
spechatch agents import

# 2. Añadir skills y packs verificados
spechatch agents add spechatch-checkpoint spechatch-lessons tdd-first --sync

# 3. Compilar para los IDEs configurados (con escaneo de seguridad integrado)
spechatch agents sync

# 4. Verificar sincronización en pre-commit y CI
spechatch verify --staged && spechatch security audit
```

## Próximos pasos

- Consulta [Herramientas SDD comparadas](/es/guides/spec-driven-development-tools-compared/).
- Lee [Compilador Universal de Agentes](/es/guides/universal-agent-compiler/) y [Seguridad de Agentes IA](/es/guides/agent-security-and-prompt-injection/).
