---
title: "Primeros pasos (SDD local)"
description: "Instala spechatch, escanea tu repositorio, redacta y promueve especificaciones, sincroniza ROADMAP.md, incrementa versiones y genera CHANGELOG.md."
---
Esta guía paso a paso te enseña a adoptar el **Desarrollo Guiado por Especificaciones (SDD)** en cualquier repositorio usando `spechatch` en local, sin necesidad de base de datos ni servidor.

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/setup-wizard.mp4" type="video/mp4" />
</video>

---

## 1. Instala `spechatch`

`spechatch` requiere **Python 3.11+** y se puede instalar con [uv](https://docs.astral.sh/uv/) (recomendado), `pipx` o `pip`:

```bash
# Con uv (recomendado — CLI global aislada con todos los extras)
uv tool install "spechatch[incubator,mcp,mysql]"

# Con pipx (CLI global aislada)
pipx install "spechatch[incubator,mcp,mysql]"

# Con pip (dentro de un entorno virtual)
pip install "spechatch[incubator,mcp,mysql]"
# O solo la CLI independiente principal (sin dependencias de servidor/MCP):
pip install spechatch

# O añadirlo como dependencia de desarrollo en un repositorio gestionado con uv
uv add --dev spechatch
```

Verifica la instalación:

```bash
spechatch --version
```

### Opcional: Autocompletado de shell y páginas `man` de Unix

Obtén autocompletado instantáneo con Tab (para comandos, flags e IDs de especificaciones activos) y páginas `man` nativas:

```bash
# macOS / Linux (zsh, bash o fish)
spechatch completion zsh --install
spechatch man --install

# Windows (PowerShell)
spechatch completion powershell --install
```

![Página man de Unix generada por spechatch man agents](/images/man-page-agents.png)

---

## 2. Inicializa tu repositorio

Ejecuta `--scan` en la raíz de tu repositorio para que `spechatch` detecte tus lenguajes, frameworks, ejecutores de pruebas y puntos de entrada de `Makefile` / `justfile`:

```bash
# 1. Genera spechatch.project.yml (añade --auto-packs para habilitar las reglas de los lenguajes detectados)
spechatch init --scan --auto-packs

# 2. Genera un specs/constitution.md inicial basado en tu stack real
spechatch constitute --scan

# 3. Opcional: configura tu identificador de autor predeterminado para nuevas especificaciones
spechatch secret put AUTHOR your-handle
```

> **Consejo (Equipos multilingües):** Pasa `--lang es-ES` (o `it-IT`, `fr-FR`, `de-DE`, `en-US`) a `spechatch init` o a cualquier comando para localizar el texto de las especificaciones y `ROADMAP.md` manteniendo las claves canónicas en inglés en el frontmatter YAML.

### Opcional: Empieza con un plano de arquitectura (Blueprint)

Para proyectos greenfield o iniciativas grandes, redacta un plano de alto nivel antes de crear especificaciones individuales (personalizable mediante `--template` o `.spechatch/templates/blueprint.md`):

```bash
spechatch create blueprint --name "My Platform"
```

### Opcional: Añade atajos rápidos `sh-*`

Genera o añade objetivos gestionados `sh-*` a tu `Makefile` (macOS/Linux) o `justfile` (multiplataforma, incluido Windows):

```bash
spechatch create makefile --append
# o multiplataforma:
spechatch create justfile --append
```

---

## 3. Redacta tu primera especificación (o promueve una lluvia de ideas)

`spechatch` soporta **especificaciones** multiartefacto (`specification.md`, `plan.md`, `tasks.md`), **épicas** (`E-*`) y documentos ligeros de un solo archivo: **lluvias de ideas** (`BS-*`), **mejoras deseables** (`NTH-*`), **correcciones de errores** (`BUG-*`) y **hotfixes** (`HF-*`).

### Creación directa de especificaciones

```bash
# Crea una épica y una especificación hija
spechatch new epic "User Authentication"
spechatch new spec "JWT Login Flow" --epic E-0001 --version 0.2.0
```

![Ejemplo de especificación generada por spechatch](/images/spec-example.png)

### Flujo de ideación → promoción

Empieza con ideas preliminares como brainstorm (`BS-0001`) o nice-to-have (`NTH-0001`), y luego promuévelas a una especificación completa o épica con trazabilidad íntegra mediante `promoted_from` / `promoted_to`:

```bash
spechatch new brainstorm "OAuth2 Device Flow"
# Más tarde, una vez aprobada:
spechatch promote BS-0001 --to spec --version 0.3.0
```

---

## 4. Valida, verifica derivas y sincroniza el roadmap

A medida que marcas tareas completadas en `tasks.md` e implementas código y pruebas:

```bash
# Comprueba el progreso de tareas en tasks.md
spechatch step 000001

# Valida el frontmatter, los marcadores de clarificación y los enlaces a pruebas
spechatch test

# Ejecuta los ejecutores de pruebas configurados y atribuye los resultados JUnit a las especificaciones
spechatch test run

# Regenera specs/ROADMAP.md de forma determinista
spechatch roadmap sync

# Puerta de deriva para pre-commit y CI (valida especificaciones + propiedad de archivos en stage)
spechatch verify --staged
```

![SPECS-ROADMAP determinista agrupado por Épicas, Especificaciones, Bugfixes y Hotfixes](/images/roadmap-preview.png)

Instala el hook gestionado de Git `pre-commit` para que `spechatch verify --staged` se ejecute automáticamente antes de cada commit, y genera un flujo de GitHub Actions para verificación y comentarios en PR con un solo comando:

```bash
spechatch install-hooks
spechatch ci init
spechatch ci summary --markdown
```

![Salida de spechatch ci summary --markdown y spechatch roadmap sync --dry-run](/images/ci-summary.png)

---

## 5. Incrementa la versión y genera `CHANGELOG.md`

Cuando una especificación esté completa, incrementa la versión en los manifiestos de tu proyecto (`pyproject.toml` + `uv.lock`, `package.json`, `Cargo.toml`, `VERSION`, insignias de `README.md`) y regenera las notas de versión en formato Keep a Changelog directamente a partir de las especificaciones completadas:

```bash
# Inspecciona los manifiestos detectados actualmente
spechatch version show

# Incrementa SemVer (patch | minor | major | explicit) o CalVer (--calver)
spechatch version bump minor

# Regenera CHANGELOG.md a partir de las especificaciones completadas
spechatch changelog -o CHANGELOG.md
```

---

## 6. Audita tu espacio de trabajo y el presupuesto de tokens en cualquier momento

Ejecuta `spechatch doctor` para comprobar la configuración, la constitución, las especificaciones, los hooks de git, los espejos de agentes, los secretos, el autocompletado de shell y la autenticación de la clave API del Incubator (`/auth/me`) de una sola vez. Añade `--tokens` (o `--token-budget N`) para medir la huella estática de tokens de contexto por sesión:

```bash
spechatch doctor --skip-remote
spechatch doctor --tokens --skip-remote
```

---

## Incorporación de bases de código existentes (Brownfield) con `spechatch hatch`

¿Adoptas SpecHatch en un repositorio existente sin especificaciones? Usa `spechatch hatch` para descubrir de forma determinista rutas HTTP, comandos CLI, modelos y archivos de prueba en **Python, TypeScript/JavaScript, Go, Rust y PHP** — sin llamadas a LLMs:

```bash
# Previsualiza los módulos candidatos (solo lectura)
spechatch hatch --dry-run

# Elige interactivamente qué módulos convertir en borradores de especificación
spechatch hatch -i

# O genera borradores directamente para un directorio concreto
spechatch hatch src/payments --write
```

Cada borrador generado enlaza automáticamente `tests.paths` e inserta marcadores `[NEEDS CLARIFICATION]` específicos para que puedas refinarlo enseguida con `spechatch clarify <id>`.

---

## Explica qué se implementó (`spechatch understand`)

¿Necesitas explicar qué se implementó realmente para una especificación, épica (con agregado automático de specs hijas), bugfix o hotfix? Ejecuta `spechatch understand <ID>` — sin llamadas a LLMs:

```bash
# Resumen técnico (archivos, superficies de código, commits, pruebas vinculadas)
spechatch understand 000092

# Resumen claro en lenguaje sencillo para stakeholders o PMs
spechatch understand E-0006 --audience non-technical

# Bundle JSON estructurado (usado automáticamente por la habilidad core spechatch-understand)
spechatch understand 000092 --format json
```

---

## Próximos pasos

- **[Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/)** — Sincroniza el catálogo de 35 paquetes (incluidas las habilidades core `spechatch-understand`, `spechatch-roadmap-summarize`, `spechatch-decisions` y la opcional `spechatch-hatch`) en Antigravity, Cursor, Claude Code, Codex y Copilot, configura sandboxes de IDE sin tokens y conecta el servidor MCP nativo de 11 herramientas.
- **[Configuración del servidor Incubator](/es/guides/incubator-setup/)** — Ejecuta el Incubator FastAPI multiproyecto con Neon PostgreSQL / MySQL / SQLite para IDs atómicos, puntos de control humanos y coordinación de equipo.
- **[Webhooks y notificaciones](/es/guides/webhooks-and-notifications/)** — Envía alertas en tiempo real del ciclo de vida de especificaciones y regresiones a Slack, Discord o Microsoft Teams.
