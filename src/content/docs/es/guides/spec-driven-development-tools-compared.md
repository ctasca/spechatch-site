---
title: "Comparativa de herramientas de Spec-Driven Development: SpecHatch vs. GitHub Spec Kit vs. Kiro vs. OpenSpec"
description: "Comparativa técnica honesta entre SpecHatch, GitHub Spec Kit, AWS Kiro y OpenSpec: verificación offline, servidores MCP, atribución de tests, compilador multi-IDE y tablero en vivo."
---

El **Spec-Driven Development (SDD)** se ha convertido en el antídoto estándar contra el *vibe coding* frágil basado únicamente en el chat. En lugar de dejar que un agente de IA improvise desde prompts efímeros, SDD guarda especificaciones Markdown versionadas en Git antes de escribir código.

En 2026 cuatro herramientas lideran el ecosistema SDD: **SpecHatch**, **GitHub Spec Kit**, **Kiro (AWS)** y **OpenSpec (Fission AI)**. Comparten el mismo principio —*la intención vive en Git, no en el historial del chat*— pero toman decisiones muy distintas en verificación determinista, dependencia del IDE, testing y visibilidad de equipo.

## Guía rápida de decisión (TL;DR)

- **Elige [GitHub Spec Kit](https://github.com/github/spec-kit)** si buscas un flujo ligero con comandos slash (`/specify`, `/plan`, `/tasks`), agnóstico de agente y cercano al ecosistema de GitHub.
- **Elige [Kiro](https://kiro.dev)** si quieres un IDE de IA completo (fork de VS Code / Code OSS de AWS) con especificaciones en sintaxis EARS, archivos *steering* y *hooks* nativos en el editor.
- **Elige [OpenSpec](https://openspec.dev)** si prefieres una CLI Node/npm minimalista para repositorios brownfield basada en *delta specs* (`openspec/changes/`) compatible con más de 30 asistentes de IA.
- **Elige SpecHatch** si necesitas **verificación determinista sin claves API de LLM** que escale desde **desarrollo individual offline en Git** hasta **colaboración de equipos en tiempo real** mediante el servidor self-hosted **Incubator**, con control de deriva, `--lint-tests`, atribución JUnit, `DEC-*`/`LL-*`, compilador para 9 IDEs, MCP de 11 herramientas y **Live Spec Board & Dependency Graph**.

---

## Matriz comparativa

| Capacidad | SpecHatch (`spechatch`) | GitHub Spec Kit (`specify`) | Kiro (AWS) | OpenSpec (`openspec`) |
| --- | --- | --- | --- | --- |
| **Formato** | CLI Python + MCP 11 tools + Incubator opcional | CLI Python + comandos slash | IDE de IA completo (Code OSS) | CLI Node/npm + skills `/opsx:*` |
| **Open source** | Open source (MIT), núcleo 100% local | Open source (MIT) | IDE propietario (AWS) | Open source (MIT) |
| **Cero claves API LLM** | **Sí** — todos los controles CLI son deterministas | Scaffolding local; flujo vía LLM del IDE | Requiere backend Kiro / AWS | CLI local; flujo vía LLM del IDE |
| **Soporte de IDE / Agentes** | **Agnóstico** (compila reglas/skills para 9 IDEs) | **Agnóstico** (10+ asistentes) | **Solo Kiro IDE** | **Agnóstico** (30+ asistentes) |
| **Formato en Git** | Markdown + frontmatter YAML estricto (`specs/`) | Markdown (`.specify/`) | Markdown + EARS (`.kiro/specs/`) | Delta specs Markdown (`openspec/changes/`) |
| **Puerta anti-ambigüedad** | `clarify` + `inspect` deterministas (`[NEEDS CLARIFICATION]`) | `/clarify` (guiado por LLM) | Refinamiento EARS en el IDE | `/opsx:explore` (guiado por LLM) |
| **Detección de tests falsos-verdes** | **Sí** (`verify --lint-tests` vía AST) | No | No | No |
| **Atribución de tests JUnit** | **Sí** (`test run` mapea pass/fail por spec) | No | No | No |
| **Decisiones Arquitectónicas (`DEC-*`)** | **Sí** — con globs de archivo y avisos en diff staged | Solo archivo constitution | Archivos steering (`.kiro/steering/`) | `design.md` por cambio |
| **Lecciones Aprendidas (`LL-*`) y Retro** | **Sí** — autoemparejamiento por `error_signature` + `spechatch retro` | No | No | No |
| **Entrypoints canónicos** | **Sí** — exige `Makefile`/`Justfile`/`package.json` | No | IDE Hooks (`.kiro/hooks/`) | Esquemas custom (`config.yaml`) |
| **Servidor MCP nativo** | **Sí** — 11 tools (`full`) / 5 tools (`core`) stdio | MCP local experimental | Cliente MCP | Basado en skills |
| **Solo vs. Colaboración en Equipo** | **Ambos:** modo individual 100% offline **+** servidor self-hosted **Incubator** (leases activos, tablero SSE compartido, historial de tests multi-dev, webhooks) | Individual / PRs Git | IDE individual / PRs Git | Individual / PRs Git (cross-repo beta) |
| **Live Spec Board y Grafo** | **Sí** (`spechatch board --local` o Incubator SSE con spinners de tests por usuario) | No | Panel de specs en el IDE | No |
| **Atestación criptográfica** | **Sí** (`spechatch attest` bundle SHA-256) | No | No | No |

---

## Análisis detallado de cada herramienta

### 1. GitHub Spec Kit (`specify`)
Combina una CLI en Python (`specify init`, `specify check`) con comandos slash (`/constitution`, `/specify`, `/clarify`, `/plan`, `/tasks`, `/analyze`, `/implement`) bajo `.specify/`.
- **Puntos fuertes:** flujo claro para equipos en GitHub, plantillas para más de 10 agentes y cero bloqueo de proveedor.
- **Compromisos:** depende de que el LLM siga los prompts; carece de linting AST de tests, atribución JUnit y tablero interactivo.

### 2. Kiro (AWS)
IDE agéntico sobre Code OSS centrado en **Specs** (`.kiro/specs/` con sintaxis EARS), **Steering** (`.kiro/steering/`) y **Hooks** (`.kiro/hooks/`).
- **Puntos fuertes:** experiencia todo en uno muy pulida, notación EARS nativa y automatización al guardar archivos.
- **Compromisos:** ata el flujo de trabajo al IDE Kiro; equipos en Cursor, Claude Code, Codex o Antigravity no pueden adoptarlo sin cambiar de editor.

### 3. OpenSpec (Fission AI)
CLI Node/npm open source (`@fission-ai/openspec`) orientada a *delta specs* en proyectos brownfield (`openspec/changes/`) mediante `/opsx:propose`, `/opsx:apply` y `/opsx:archive`.
- **Puntos fuertes:** fricción mínima en bases de código existentes y compatibilidad con más de 30 asistentes.
- **Compromisos:** evita intencionalmente controles estrictos en CI, linting de tests, registro de decisiones/lecciones y tableros compartidos.

### 4. SpecHatch (`spechatch`)
CLI Python offline-first, servidor MCP de 11 herramientas y servidor opcional **Incubator** diseñados para **SDD** e **Ingeniería de Ciclo de Vida Guiada por la Verdad (TDLE)**.
- **Puntos fuertes:** verificación determinista sin API keys (`clarify`, `verify --staged --lint-tests`, `security audit`, `attest`, `retro`), atribución JUnit por spec, decisiones `DEC-*` y lecciones `LL-*` autoemparejadas, compilador para 9 IDEs y **Live Spec Board & Dependency Graph**.
- **Compromisos:** más estructurado que un kit de prompts (excesivo para scripts desechables); la colaboración en tiempo real multi-desarrollador requiere ejecutar el Incubator self-hosted (`spechatch serve`).

---

## Desarrollo Individual vs. Colaboración en Equipo (Servidor Incubator)

GitHub Spec Kit, Kiro y OpenSpec están orientados principalmente al **desarrollo individual en local**, delegando toda la coordinación de equipo a Pull Requests de Git. SpecHatch cubre **ambos mundos**:

- **Modo Individual (cero servidores):** toda la CLI y `spechatch board --local` funcionan 100% offline en Git.
- **Modo Equipo (`spechatch serve` — Incubator self-hosted en SQLite, PostgreSQL, MySQL o MariaDB):** añade **leases activos sobre specs** para evitar colisiones entre desarrolladores y agentes en paralelo, **Live Spec Board en tiempo real (SSE)** con spinners de tests por usuario, historial JUnit compartido, decisiones `DEC-*`, lecciones `LL-*` a nivel de organización y webhooks (Slack / Teams).

---

## Empezar con SpecHatch en 30 segundos

```bash
uv tool install "spechatch[mcp]"
spechatch init --scan --auto-packs
spechatch hatch --dry-run
spechatch board --local
```

## Próximos pasos

- Prueba [Primeros pasos (SDD local)](/es/guides/getting-started/).
- Lee [SDD frente a Vibe Coding con IA](/es/guides/spec-driven-development-vs-vibe-coding/).
- Aprende a [Evitar la deriva de agentes de IA en Git](/es/guides/prevent-ai-coding-agent-drift/) y [Sincronizar reglas Cursor, Claude y Copilot](/es/guides/sync-cursor-claude-copilot-rules/).
