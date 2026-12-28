---
title: "SpecHatch vs GitHub Spec Kit: comparativa"
description: "Comparativa entre SpecHatch y GitHub Spec Kit: verificación offline, servidores MCP, atribución de tests JUnit, compilador 9 IDEs y migración."
---

> **Divulgación y actualización:** Esta comparativa es publicada por el equipo de SpecHatch. Todos los datos de GitHub Spec Kit se verificaron en la documentación pública ([github.com/github/spec-kit](https://github.com/github/spec-kit) y [speckit.org](https://speckit.org)) a **diciembre de 2026**. Ambos proyectos son gratuitos y open-source bajo licencia MIT.

**SpecHatch** y **GitHub Spec Kit** parten del mismo principio: dejar atrás el código improvisado desde chats efímeros y guardar especificaciones Markdown versionadas en Git antes de que un agente de IA escriba código de producción.

La diferencia está en **qué ocurre después de redactar la especificación**. GitHub Spec Kit (`specify`) es un kit de inicio ligero basado en comandos slash con un servidor MCP local (`specify mcp`). SpecHatch (`spechatch`) construye un motor determinista de verificación pre-commit y CI sobre las specs en Git: linting AST anti-fake-green de pruebas, atribución JUnit por spec, Decisiones Arquitectónicas (`DEC-*`), Lecciones Aprendidas (`LL-*`) emparejadas con errores, compilador de reglas para 9 IDEs y un servidor Incubator autoalojado opcional para equipos en paralelo.

## Veredicto rápido

- **Elige [GitHub Spec Kit](https://github.com/github/spec-kit)** si buscas el kit MIT más ligero posible con comandos slash claros (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`), respaldo de GitHub y un flujo guiado por prompts.
- **Elige [SpecHatch](/es/guides/getting-started/)** si necesitas **controles deterministas sin claves API de LLM** que funcionen igual en pre-commit y CI: bloqueo de `[NEEDS CLARIFICATION]`, linting anti-fake-green (`verify --lint-tests`), atribución JUnit por spec, comandos canónicos `Makefile`/`justfile`, compilador para 9 IDEs y un **Live Spec Board** opcional para equipos y agentes en paralelo.

---

## Matriz comparativa

| Capacidad | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) |
| :--- | :---: | :---: |
| **Licencia y precio** *(diciembre 2026)* | MIT — Gratis y open source (núcleo 100% local; Incubator autoalojado opcional) | MIT — Gratis y open source |
| **Runtime e instalación** | Python 3.11+ (`uv tool install spechatch` / `pip`) | Python (`uv tool install specify-cli --from git+https://github.com/github/spec-kit.git`) |
| **Specs en Git** | `specs/<id>-<slug>/` (`specification.md`, `plan.md`, `tasks.md`) + frontmatter YAML estricto | Plantillas Markdown en `.specify/` (`constitution`, `spec`, `plan`, `tasks`) |
| **Verificación CLI sin claves LLM** | **Sí** — Todos los controles (`clarify`, `inspect`, `verify`, `test run`, `attest`) son deterministas | Parcial — El scaffolding CLI es local; las comprobaciones de fase dependen del LLM del IDE |
| **Servidor MCP nativo** | **Sí** — Servidor stdio de 11 herramientas (`full`) / 5 (`core`) (`spechatch mcp`) | **Sí** — Servidor stdio local (`specify mcp`) para artefactos y comandos |
| **Control de ambigüedad** | **Sí** — Bloqueo determinista de `[NEEDS CLARIFICATION]` (`clarify` + `verify`) | Parcial — Flujo `/speckit.clarify` guiado por LLM |
| **Linting anti-fake-green** | **Sí** — Linter AST políglota (`verify --lint-tests`: Python, JS/TS, Go, Rust, PHP) | No |
| **Atribución JUnit por spec** | **Sí** — Asocia resultados reales de tests a cada spec (`spechatch test run`) | No |
| **Detección de deriva live** | **Sí** — `verify --staged` / `--diff` alerta sobre cambios en specs completadas | No |
| **Decisiones Arquitectónicas (`DEC-*`)** | **Sí** — Con globs de archivos, avisos pre-commit e inyección MCP solo de decisiones activas | Parcial — Archivo único de constitución (`.specify/memory/constitution.md`) |
| **Lecciones Aprendidas (`LL-*`) y Retro** | **Sí** — Coincidencia automática con stack traces de fallos + `spechatch retro` | No |
| **Compilador multi-IDE** | **Sí** — Compila una fuente canónica a 9 IDEs con puerta de seguridad anti prompt-injection | Parcial — Genera plantillas por asistente al ejecutar `specify init` |
| **Comandos canónicos** | **Sí** — Impone `Makefile` / `justfile` y prohíbe binarios directos | No |
| **Coordinación de equipos y Board** | **Sí** — `spechatch board --local` + Incubator FastAPI opcional (IDs atómicos, leases TTL, SSE, RBAC, webhooks) | Parcial — Solo ramas y pull requests de Git |
| **Atestación criptográfica** | **Sí** — Release Truth Bundle SHA-256 (`spechatch attest`) | No |

---

## Las 5 diferencias arquitectónicas clave

### 1. Flujo guiado por prompts vs. cumplimiento determinista

GitHub Spec Kit guía con claridad al asistente mediante comandos slash (`/speckit.constitution`, `/speckit.specify`, `/speckit.plan`, `/speckit.tasks`, `/speckit.implement`), pero el cumplimiento depende de que el modelo respete las instrucciones. No ejecuta un motor determinista en CI que bloquee aserciones vacías (`assert True`), cambios sin revisar en specs terminadas o preguntas abiertas.

SpecHatch convierte las especificaciones Markdown en **contratos verificables mecánicamente**. `spechatch verify --staged --lint-tests` corre en milisegundos sin llamadas LLM y falla de forma determinista ante marcadores `[NEEDS CLARIFICATION]`, tests vacíos u omitidos, o derivas en archivos de reglas compilados.

### 2. Servidores MCP nativos (`specify mcp` vs. `spechatch mcp`)

Ambos incluyen un servidor MCP stdio local. `specify mcp` expone los artefactos y comandos de `.specify/`. `spechatch mcp` expone 11 herramientas de ciclo de vida (o perfil compacto `core` de 5 herramientas) para asignar IDs atómicos, resolver ambigüedades, ejecutar y atribuir suites JUnit, verificar derivas y sincronizar el Live Spec Board respetando aprobaciones estrictamente humanas.

### 3. Reglas multi-IDE y seguridad

Cuando un equipo combina Cursor, Claude Code, GitHub Copilot, Codex, Windsurf y Antigravity, mantener manualmente cada archivo de reglas genera deriva. El **Compilador Universal de Agentes** de SpecHatch compila una fuente canónica hacia 9 IDEs, soporta `gitignore_targets: true` para mantener PRs limpias y analiza cada regla contra inyección de prompts y secretos antes de escribir en disco.

### 4. Memoria institucional (`DEC-*` y `LL-*`)

Además de `specs/constitution.md`, SpecHatch registra **Decisiones Arquitectónicas (`DEC-*`)** con alcance por glob de archivos y **Lecciones Aprendidas (`LL-*`)** emparejadas automáticamente con errores de tests (`error_signature`) para evitar repetir incidentes ya resueltos.

### 5. De repositorio individual a equipo en paralelo

Ambos funcionan 100% en local con Git. Cuando varios desarrolladores y agentes trabajan en paralelo, el servidor FastAPI Incubator opcional de SpecHatch aporta IDs atómicos entre ramas, leases TTL para evitar colisiones, claves API separadas (`human`, `agent`, `ci`) y alertas a Slack, Discord o Teams.

---

## Migrar de GitHub Spec Kit (`.specify/`) a SpecHatch

La migración toma pocos minutos sin tocar el código de tu aplicación:

```bash
spechatch init --scan
spechatch constitute --scan
spechatch agents import --dry-run
spechatch agents import
spechatch hatch --dry-run
spechatch install-hooks
```

Copia tus principios de `.specify/memory/constitution.md` a `specs/constitution.md`, importa las reglas de editores existentes y ejecuta `spechatch hatch` para generar specs base de tus módulos.

### Cuándo SpecHatch es excesivo (compromisos)

SpecHatch es un proyecto open-source independiente con una comunidad más pequeña que el toolkit oficial de GitHub, y su frontmatter YAML estricto junto con los controles de verificación añade estructura adicional. Si estás creando un prototipo rápido, un script puntual o un repositorio personal pequeño donde solo necesitas plantillas Markdown ligeras sin configuración, **GitHub Spec Kit es más simple y rápido para empezar**.

## Siguientes pasos

- [Primeros pasos (SDD local)](/es/guides/getting-started/) — Instala SpecHatch y verifica tu primera spec en 5 minutos.
- [Herramientas SDD: Spec Kit, Kiro y OpenSpec](/es/guides/spec-driven-development-tools-compared/) — Comparativa de 4 herramientas.
- [Evita la deriva de agentes de IA en Git](/es/guides/prevent-ai-coding-agent-drift/) — Cómo funciona `verify --staged --lint-tests`.
