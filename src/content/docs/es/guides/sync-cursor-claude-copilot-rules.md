---
title: "Sincroniza reglas Cursor, Claude y Copilot"
description: "Deja de mantener CLAUDE.md, .cursor/rules/ e instrucciones de Copilot a mano. Consolida las reglas de IA en Git y compílalas a 9 IDEs."
---

Cuando un equipo usa más de un editor de IA, los archivos de instrucciones se multiplican: `.cursor/rules/` para Cursor, `CLAUDE.md` para Claude Code, `.github/copilot-instructions.md` para GitHub Copilot, `AGENTS.md` para Codex, además de Windsurf, Antigravity, Cline, Roo Code y Continue.

En pocas semanas esos archivos divergen y los asistentes del equipo empiezan a seguir reglas contradictorias.

## Paso 1: Importa tus reglas existentes

```bash
spechatch agents import --dry-run
spechatch agents import
```

SpecHatch normaliza y deduplica las reglas existentes en una única fuente canónica dentro de `.spechatch/agents/rules/` y `.spechatch/agents/skills/`.

## Paso 2: Define las reglas una sola vez

Guarda tus estándares de código y pruebas en `.spechatch/agents/rules/`, o añade paquetes del catálogo integrado:

```bash
spechatch agents list
spechatch agents add tdd-first acceptance-criteria --sync
```

## Paso 3: Compila para los 9 IDEs de IA

```bash
spechatch agents sync
```

SpecHatch genera los archivos nativos para los 9 editores mientras analiza cada regla contra inyección de prompts y secretos expuestos. Con `gitignore_targets: true` en `spechatch.project.yml` solo comiteas `.spechatch/agents/`.

## Paso 4: Detecta derivas en CI y pre-commit

```bash
spechatch verify --staged
```

Si alguien edita un archivo compilado a mano en lugar de la fuente canónica, `spechatch verify` lo detecta antes del commit.

## Siguientes pasos

- [Compilador Universal de Agentes](/es/guides/universal-agent-compiler/)
- [Seguridad de Agentes IA y Prompt Injection](/es/guides/agent-security-and-prompt-injection/)
- [Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/)
