---
title: "Referencia completa de la CLI"
description: "Referencia completa de cada comando, subcomando, flag, ejemplo, archivo y código de salida de la CLI de spechatch (generada desde spechatch man)."
---
Referencia completa de cada comando, subcomando anidado, flag, opción, ejemplo, archivo y código de salida de `spechatch`, generada directamente desde el analizador de la CLI en vivo (`spechatch man --markdown`).

---

## Opciones globales

```bash
spechatch [--version] [--config PATH] [--lang LOCALE] <command> [options]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--version` | Muestra el número de versión del programa y sale |
| `--config` `CONFIG` | Ruta a spechatch.project.yml (sobrescribe SPECHATCH_CONFIG). |
| `--lang` `LANG` | Configuración regional para plantillas generadas y roadmap (en-US, es-ES, it-IT, fr-FR, de-DE; sobrescribe SPECHATCH_LOCALE y spechatch.project.yml). |
| `--timeout` `SECONDS` | Tiempo de espera HTTP en segundos para solicitudes al Incubator (sobrescribe SPECHATCH_TIMEOUT; predeterminado: 30). |

---

## Índice de comandos

- **Comandos SDD locales:** [`agents`](#spechatch-agents) · [`ask`](#spechatch-ask) · [`attest`](#spechatch-attest) · [`board`](#spechatch-board) · [`changelog`](#spechatch-changelog) · [`ci`](#spechatch-ci) · [`clarify`](#spechatch-clarify) · [`completion`](#spechatch-completion) · [`config`](#spechatch-config) · [`constitute`](#spechatch-constitute) · [`create`](#spechatch-create) · [`decisions`](#spechatch-decisions) · [`doctor`](#spechatch-doctor) · [`estimate`](#spechatch-estimate) · [`git`](#spechatch-git) · [`hatch`](#spechatch-hatch) · [`init`](#spechatch-init) · [`inspect`](#spechatch-inspect) · [`install-hooks`](#spechatch-install-hooks) · [`lessons`](#spechatch-lessons) · [`link`](#spechatch-link) · [`man`](#spechatch-man) · [`mcp`](#spechatch-mcp) · [`new`](#spechatch-new) · [`promote`](#spechatch-promote) · [`resolve`](#spechatch-resolve) · [`retro`](#spechatch-retro) · [`revalidate`](#spechatch-revalidate) · [`roadmap`](#spechatch-roadmap) · [`rules`](#spechatch-rules) · [`sandbox`](#spechatch-sandbox) · [`search`](#spechatch-search) · [`secret`](#spechatch-secret) · [`security`](#spechatch-security) · [`setup`](#spechatch-setup) · [`skills`](#spechatch-skills) · [`status`](#spechatch-status) · [`step`](#spechatch-step) · [`test`](#spechatch-test) · [`transition`](#spechatch-transition) · [`understand`](#spechatch-understand) · [`verify`](#spechatch-verify) · [`version`](#spechatch-version)
- **Comandos de Incubator y equipo (opcionales):** [`admin`](#spechatch-admin) · [`approve`](#spechatch-approve) · [`bootstrap`](#spechatch-bootstrap) · [`claim`](#spechatch-claim) · [`context`](#spechatch-context) · [`epic`](#spechatch-epic) · [`healthcheck`](#spechatch-healthcheck) · [`incubator`](#spechatch-incubator) · [`ping`](#spechatch-ping) · [`revise`](#spechatch-revise) · [`serve`](#spechatch-serve) · [`sync`](#spechatch-sync) · [`webhook`](#spechatch-webhook)

---

## `spechatch admin`

Comandos de inicialización directa en base de datos y recuperación de emergencia para operadores contra SPECHATCH_DATABASE_URL (requiere el extra opcional [incubator]). Todas las acciones privilegiadas se registran en la tabla auth_audit_events.

```bash
spechatch admin <init|reset-password|transfer-superuser>
```

### `spechatch admin init`

Creación interactiva única del superusuario inicial y de la clave API humana.

```bash
spechatch admin init [--username USERNAME] [--full-name FULL_NAME] [--key-name KEY_NAME]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--username` `USERNAME` | Nombre de usuario del superusuario (solicitud interactiva por defecto). |
| `--full-name` `FULL_NAME` | Nombre completo del superusuario. |
| `--key-name` `KEY_NAME` | Etiqueta para la clave API humana inicial. |

### `spechatch admin reset-password`

Restablece la contraseña de un usuario directamente en la BD y opcionalmente rota sus claves API.

```bash
spechatch admin reset-password <username> [--rotate-key] [--key-name KEY_NAME]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `username` | Nombre de usuario a restablecer. |
| `--rotate-key` | Revoca todas las claves API existentes para este usuario y genera una nueva clave de un solo uso. |
| `--key-name` `KEY_NAME` | Etiqueta para la clave API recién rotada. |

### `spechatch admin transfer-superuser`

Desactiva un superusuario saliente (revocando todas sus claves) y promueve o crea un sustituto.

```bash
spechatch admin transfer-superuser [--from FROM_USER] [--to TO_USER] [--full-name FULL_NAME] [--key-name KEY_NAME]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--from` `FROM_USER` | *(obligatorio)* Nombre de usuario del superusuario saliente. |
| `--to` `TO_USER` | *(obligatorio)* Nombre de usuario del superusuario sustituto. |
| `--full-name` `FULL_NAME` | Nombre completo si se crea un usuario sustituto nuevo. |
| `--key-name` `KEY_NAME` | Etiqueta para la nueva clave API del superusuario sustituto. |

**Ejemplos:**

```bash
# Crea interactivamente el superusuario inicial e imprime una clave API humana shk_* de un solo uso.
spechatch admin init

# Restablece la contraseña Argon2id de alice, revoca las claves API anteriores y genera una nueva clave shk_*.
spechatch admin reset-password alice --rotate-key

# Degrada y desactiva a alice (revocando sus claves) y promueve a bob a superusuario.
spechatch admin transfer-superuser --from alice --to bob
```

**Archivos relevantes:**

- `~/.config/spechatch/.env` — Almacén global de secretos que contiene SPECHATCH_DATABASE_URL.

**Códigos de salida:** `0` Operación administrativa completada. · `1` Falta el extra [incubator], conflicto de bloqueo de superusuario o error de base de datos.

**Véase también:** [`spechatch serve`](#spechatch-serve), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch secret`](#spechatch-secret)

---

## `spechatch agents`

Lista, sincroniza o instala habilidades de agente SDD y paquetes de reglas integrados y de marketplace en todos los destinos configurados en spechatch.project.yml (antigravity, cursor, claude, codex, copilot). Usa `agents market` para descubrir, escanear por seguridad antes de instalar, instalar y actualizar habilidades desde repositorios públicos de GitHub o índices JSON abiertos de marketplace.

```bash
spechatch agents <add|catalog|check|import|list|market|pull|push|registry|remove|sync>
```

### `spechatch agents add`

Habilita una o más habilidades y reglas integradas en spechatch.project.yml.

```bash
spechatch agents add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `NAME` | Nombre(s) de habilidad o paquete de reglas a habilitar. |
| `--sync` | Renderiza y sincroniza de inmediato los archivos recién habilitados. |
| `--global` | Instala skills integradas en los directorios globales de usuario del IDE (sin requerir `spechatch.project.yml`). |
| `--ide` `CSV` | Destinos IDE globales para `--global`: `auto`, `all`, o lista separada por comas `antigravity,claude,cursor,codex` (predeterminado: `auto`). |
| `--target-dir` `PATH` | Directorio de destino explícito para la instalación global con `--global`. |
| `--force` | Sobrescribe archivos existentes no gestionados al usar `--global`. |
| `--dry-run` | Previsualiza las instalaciones globales planificadas sin escribir archivos. |

### `spechatch agents catalog`

Explora las habilidades y reglas integradas disponibles por nivel.

```bash
spechatch agents catalog [--tier {core|methodology|tooling|custom}]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtro opcional por nivel (core, methodology, tooling o custom). |

### `spechatch agents check`

Verifica que los archivos de destino de agentes compilados coincidan con las fuentes canónicas (sale con 1 si hay deriva).

```bash
spechatch agents check [--targets TARGETS]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--targets` `TARGETS` | Sobrescritura opcional de destinos de IDE separados por comas (p. ej., cursor,claude,windsurf). |

### `spechatch agents import`

Importa reglas y habilidades de IDE brownfield en agents.compiler.source_dir.

```bash
spechatch agents import [--from {auto|antigravity|cursor|claude|copilot|windsurf|cline|roo|continue}] [--dry-run] [--force]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--from` `auto`/`antigravity`/`cursor`/`claude`/`copilot`/`windsurf`/`cline`/`roo`/`continue` | Origen de IDE desde el que importar (predeterminado: detección automática de todos los IDEs conocidos). |
| `--dry-run` | Previsualiza las importaciones canónicas planificadas sin escribir ningún archivo. |
| `--force` | Sobrescribe los archivos canónicos existentes en agents.compiler.source_dir. |

### `spechatch agents list`

Muestra el estado de sincronización de las habilidades y reglas configuradas.

```bash
spechatch agents list
```

### `spechatch agents market`

Descubre, escanea por seguridad, instala y actualiza habilidades desde repositorios públicos de GitHub o índices JSON.

```bash
spechatch agents market <install|list|search|update>
```

#### `spechatch agents market install`

Escanea por seguridad e instala una habilidad en .spechatch/packs/skills/<name>/.

```bash
spechatch agents market install <source> [skill_name] [--ref REF] [--force] [--sync] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `source` | Repositorio de GitHub ('owner/repo' o 'owner/repo@ref') o URL de índice JSON. |
| `skill_name` | Nombre de la habilidad a instalar (opcional cuando el repositorio contiene una sola habilidad). |
| `--ref` `REF` | Sobrescritura de rama, etiqueta o SHA de commit. |
| `--force` | Omite los bloqueos del escaneo de seguridad previo a la instalación. |
| `--sync` | Sincroniza de inmediato la habilidad instalada en todos los destinos de IDE configurados. |
| `--json` | Emite salida en JSON. |

#### `spechatch agents market list`

Lista las habilidades disponibles en un repositorio público de GitHub ('owner/repo') o una URL de índice JSON.

```bash
spechatch agents market list <source> [--ref REF] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `source` | Repositorio de GitHub ('owner/repo' o 'owner/repo@ref') o URL de índice JSON. |
| `--ref` `REF` | Sobrescritura de rama, etiqueta o SHA de commit. |
| `--json` | Emite salida en JSON. |

#### `spechatch agents market search`

Busca por palabra clave en agents.marketplaces configurados (o repositorios --source).

```bash
spechatch agents market search <query> [--source SOURCE] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `query` | Palabra clave para buscar en nombres y descripciones de habilidades. |
| `--source` `SOURCE` | Sobrescribe o especifica fuente(s) de marketplace donde buscar (repetible). |
| `--json` | Emite salida en JSON. |

#### `spechatch agents market update`

Vuelve a descargar y reescanear las habilidades de marketplace instaladas desde sus fuentes registradas.

```bash
spechatch agents market update [skill_name] [--force] [--sync] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `skill_name` | Nombre opcional de una sola habilidad instalada a actualizar (actualiza todas si se omite). |
| `--force` | Omite los bloqueos del escaneo de seguridad previo a la instalación. |
| `--sync` | Resincroniza de inmediato las habilidades actualizadas en todos los destinos de IDE configurados. |
| `--json` | Emite salida en JSON. |

### `spechatch agents pull`

Descarga un paquete de agente organizacional versionado desde el registro del Incubator.

```bash
spechatch agents pull <name> [--version VERSION] [--dest DEST] [--sync]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `name` | Nombre del paquete organizacional a descargar. |
| `--version` `VERSION` | Versión específica a descargar (predeterminado: última versión publicada). |
| `--dest` `DEST` | Directorio de destino opcional (predeterminado: .spechatch/packs/<name>). |
| `--sync` | Compila/sincroniza de inmediato los destinos de agentes tras la descarga. |

### `spechatch agents push`

Publica un paquete de agente organizacional versionado en el registro del Incubator (maintainer+).

```bash
spechatch agents push <name> [--version VERSION] [--dir PACK_DIR] [--description DESCRIPTION]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `name` | Nombre del paquete (debe cumplir ^[a-z0-9][a-z0-9_-]*$). |
| `--version` `VERSION` | *(obligatorio)* Versión SemVer para el paquete publicado (p. ej., 1.0.0). |
| `--dir` `PACK_DIR` | Directorio fuente a empaquetar (predeterminado: .spechatch/packs/<name>). |
| `--description` `DESCRIPTION` | Descripción corta opcional del paquete organizacional. |

### `spechatch agents registry`

Lista los paquetes de agentes organizacionales publicados en el registro del Incubator.

```bash
spechatch agents registry [--all-versions]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--all-versions` | Muestra todas las versiones publicadas en lugar de solo la última versión por paquete. |

### `spechatch agents remove`

Deshabilita una o más habilidades y reglas integradas en spechatch.project.yml.

```bash
spechatch agents remove <NAME...>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `NAME` | Nombre(s) de habilidad o paquete de reglas a deshabilitar. |

### `spechatch agents sync`

Renderiza y sincroniza las habilidades y reglas configuradas.

```bash
spechatch agents sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dry-run` | Muestra las acciones planificadas sin modificar ningún archivo. |
| `--diff` | Muestra diffs unificados sin modificar ningún archivo. |
| `--force` | Sobrescribe archivos no gestionados existentes. |
| `--targets` `TARGETS` | Sobrescritura opcional de destinos de IDE separados por comas cuando agents.compiler.enabled es true (p. ej., cursor,claude). |

**Ejemplos:**

```bash
# Inspecciona el estado de sincronización (synced, drifted, missing, unmanaged) para todas las habilidades y reglas configuradas.
spechatch agents list

# Previsualiza diffs unificados para .agents/, .cursor/, .claude/, CLAUDE.md y AGENTS.md sin escribir.
spechatch agents sync --diff

# Lista todas las habilidades de agente (SKILL.md) publicadas en un repositorio público de GitHub.
spechatch agents market list anthropics/skills

# Escanea por seguridad e instala una habilidad en .spechatch/packs/skills/ y sincroniza todos los IDEs.
spechatch agents market install anthropics/skills pdf --sync
```

**Archivos relevantes:**

- `spechatch.project.yml` — Define agents.targets, agents.skills, agents.rule_packs y agents.marketplaces.
- `.spechatch/packs/skills/` — Habilidades de marketplace de terceros instaladas y manifiestos de procedencia.
- `.agents/skills/` — Directorios de habilidades SDD de Antigravity.
- `.cursor/rules/` — Espejos de reglas .mdc de Cursor.
- `CLAUDE.md / AGENTS.md` — Instrucciones gestionadas consolidadas para Claude Code y Codex.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch skills`](#spechatch-skills), [`spechatch rules`](#spechatch-rules), [`spechatch security`](#spechatch-security), [`spechatch mcp`](#spechatch-mcp)

---

## `spechatch approve`

Registra una aprobación inmutable de punto de control humano para una fase de especificación (specify, clarify, plan, tasks o implement) en el servidor Incubator. Las aprobaciones están vinculadas criptográficamente al content_hash y constitution_hash actuales de la especificación y requieren una clave API humana cuando SPECHATCH_AUTH_ENABLED=true.

```bash
spechatch approve <SPEC_ID...> [--phase {specify|clarify|plan|tasks|implement}] [--comment COMMENT]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | Uno o más IDs de especificación a aprobar (separados por espacios o comas). |
| `--phase` `specify`/`clarify`/`plan`/`tasks`/`implement` | *(obligatorio)* Fase del ciclo de vida SDD que se aprueba. |
| `--comment` `COMMENT` | Nota opcional del revisor. |

**Ejemplos:**

```bash
# Aprueba el plan técnico para la especificación 000012 en el Incubator.
spechatch approve 000012 --phase plan

# Registra la aprobación final de implementación con un comentario de auditoría.
spechatch approve 000012 --phase implement --comment "Verified tests and migrations"
```

**Códigos de salida:** `0` Punto de control de aprobación registrado. · `1` Especificación no encontrada, Incubator inaccesible o 403 Forbidden (clave API no humana).

**Véase también:** [`spechatch revise`](#spechatch-revise), [`spechatch context`](#spechatch-context), [`spechatch verify`](#spechatch-verify)

---

## `spechatch ask`

Preguntas y respuestas deterministas sin LLM sobre la documentación oficial mediante el índice localizado `https://spechatch.dev[/<lang>]/guides/index.json` (soporta `en-US`, `it-IT`, `es-ES`, `fr-FR` con respaldo automático a `en-US`). Cachea el índice localmente con validación ETag y recurre al manual integrado `spechatch man` sin conexión o con `--offline`.

```bash
spechatch ask <question...> [--locale LOCALE] [--limit LIMIT] [--json] [--offline] [--no-cache]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `question` | Pregunta o palabras clave para buscar en `spechatch.dev/guides`. |
| `--locale` `LOCALE` | Idioma de la respuesta (predeterminado: `en-US`; soporta `en-US`, `it-IT`, `es-ES`, `fr-FR`). |
| `--limit` `LIMIT` | Número máximo de secciones ordenadas a devolver (`1`-`20`, predeterminado: `5`). |
| `--json` | Emite salida JSON estructurada (usada por la habilidad core `spechatch-ask`). |
| `--offline` | Omite peticiones de red y busca en la caché local o el manual integrado. |
| `--no-cache` | Ignora la caché local y descarga un índice nuevo desde `spechatch.dev`. |

**Ejemplos:**

```bash
spechatch ask "how do I configure sandbox"
spechatch ask "cómo configurar sandbox" --locale es-ES
spechatch ask "architectural decisions" --json --limit 3
spechatch ask "secret put" --offline
```

---

## `spechatch board`

Abre en tu navegador la Spec Board & Dependency Graph interactiva ([ Board | Graph | Decisions ]). En modo Incubator, intercambia tu clave API de proyecto por un ticket de un solo uso de 30 segundos que establece una cookie de sesión HttpOnly (sin exponer nunca claves API en URLs) y transmite actualizaciones SSE en tiempo real. Pasa `--local` para previsualizar en local en `127.0.0.1` exactamente el mismo tablero estático sin XSS y sin servidor.

```bash
spechatch board [--view {board|graph}] [--no-open] [--ttl TTL] [--local] [--port PORT] [--project PROJECT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--view` `board`/`graph` | Vista inicial a abrir (predeterminado: `board`). |
| `--no-open` | Imprime la URL de inicio sin abrir el navegador automáticamente. |
| `--ttl` `TTL` | Duración de la sesión del navegador en segundos (300..86400, predeterminado: 7200). |
| `--local` | Sirve la Spec Board localmente en `127.0.0.1` sin servidor Incubator. |
| `--port` `PORT` | Puerto TCP para el modo `--local` (predeterminado: 0 para puerto libre automático). |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto Incubator de destino. |
| `--json` | Emite salida JSON legible por máquina. |

**Ejemplos:**

```bash
# Genera un ticket de un solo uso en el Incubator y abre la Spec Board en vivo.
spechatch board

# Imprime una URL de un solo uso abriendo directamente la vista Dependency Graph.
spechatch board --view graph --no-open --json

# Sirve localmente en 127.0.0.1 la Spec Board & Dependency Graph interactiva.
spechatch board --local
```

**Códigos de salida:** `0` URL generada/abierta o servidor local cerrado limpiamente. · `1` Falta configuración, Incubator inaccesible o clave API no autorizada.

**Ver también:** [`spechatch status`](#spechatch-status), [`spechatch serve`](#spechatch-serve), [`spechatch context`](#spechatch-context), [`spechatch link`](#spechatch-link)

---

## `spechatch bootstrap`

Inicializa de forma idempotente los contadores de IDs monotónicos del servidor Incubator (ID local más alto + 1) e inserta o actualiza todas las especificaciones locales existentes en el registro de roadmap en vivo del proyecto. Ejecuta esto una vez al conectar un repositorio local existente a un servidor Incubator o tras crear IDs locales sin conexión.

```bash
spechatch bootstrap
```

**Ejemplos:**

```bash
# Inicializa contadores e importa todas las especificaciones locales en el proyecto del Incubator que coincide con spechatch.project.yml.
spechatch bootstrap

# Inicializa usando un archivo de configuración de proyecto explícito.
spechatch --config custom.project.yml bootstrap
```

**Archivos relevantes:**

- `spechatch.project.yml` — Slug del proyecto y definiciones de contadores.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch serve`](#spechatch-serve), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch sync`](#spechatch-sync)

---

## `spechatch changelog`

Genera un documento Markdown determinista en formato Keep a Changelog (o JSON estructurado) directamente a partir de las especificaciones completadas y versionadas en disco. Las versiones se ordenan en orden SemVer descendente y se agrupan en Features (spec, epic), Bug Fixes (bugfix, hotfix) y Other.

```bash
spechatch changelog [--version VER] [--output PATH] [--include-unreleased] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--version` `VER` | Genera notas de versión para una sola versión SemVer (p. ej., 0.39.0). |
| `-o`, `--output` `PATH` | Escribe el Markdown generado en PATH en lugar de stdout (p. ej., CHANGELOG.md). |
| `--include-unreleased` | Incluye especificaciones activas no completadas bajo una sección [Unreleased]. |
| `--json` | Emite JSON estructurado en lugar de Markdown. |

**Ejemplos:**

```bash
# Genera el changelog completo de todas las versiones completadas en stdout.
spechatch changelog

# Escribe el changelog determinista en CHANGELOG.md usando saltos de línea UTF-8 LF.
spechatch changelog -o CHANGELOG.md

# Genera notas de versión para una sola versión SemVer (útil para GitHub Releases).
spechatch changelog --version 0.39.0

# Emite JSON estructurado incluyendo especificaciones activas no completadas bajo unreleased.
spechatch changelog --include-unreleased --json
```

**Archivos relevantes:**

- `spechatch.project.yml` — Rutas del proyecto y definiciones de estados.
- `CHANGELOG.md` — Destino habitual al pasar -o / --output.

**Códigos de salida:** `0` Changelog generado correctamente. · `1` Error de configuración o la `--version` solicitada no tiene especificaciones completadas.

**Véase también:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch new`](#spechatch-new)

---

## `spechatch ci`

Genera un flujo de trabajo de verificación de GitHub Actions listo para ejecutar (.github/workflows/spechatch-verify.yml) y produce informes resumidos idempotentes de PR en Markdown o JSON que muestran las especificaciones tocadas, el progreso de Criterios de Aceptación (AC) y los hallazgos de verificación/deriva.

```bash
spechatch ci <init|pr-comment|summary>
```

### `spechatch ci init`

Genera .github/workflows/spechatch-verify.yml para verificación y comentarios en PR.

```bash
spechatch ci init [--provider {github}] [--path PATH] [--branches CSV] [--python-version VER] [--no-remote] [--no-pr-comment] [--force] [--dry-run]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--provider` `github` | Plantilla de proveedor CI (predeterminado: github). |
| `--path` `PATH` | Ruta del flujo de trabajo de salida (predeterminado: .github/workflows/spechatch-verify.yml). |
| `--branches` `CSV` | Ramas disparadoras separadas por comas (predeterminado: main,develop). |
| `--python-version` `VER` | Versión de Python para setup-uv (predeterminado: 3.11). |
| `--no-remote` | Omite la configuración opcional de subida de estado de pruebas --remote al Incubator. |
| `--no-pr-comment` | Omite el paso idempotente de comentario de resumen en PR y el permiso pull-requests: write. |
| `--force` | Sobrescribe un archivo de flujo de trabajo existente. |
| `--dry-run` | Imprime el flujo de trabajo generado en stdout sin escribir en disco. |

### `spechatch ci pr-comment`

Genera un comentario de revisión de PR determinista y fijo (sticky) en Markdown o JSON (`000156`).

```bash
spechatch ci pr-comment [--base REF] [--lint-tests] [--coverage] [--allow-orphan] [--include-security] [--no-roadmap] [--no-footer] [--markdown] [--json] [--output PATH]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--diff`, `--base` `REF` | Referencia base de Git para el diff merge-base (p. ej., `origin/main`). |
| `--lint-tests` | Ejecuta comprobaciones estáticas de pruebas durante la verificación. |
| `--coverage` | Incluye la detección de cobertura de archivos fuente huérfanos/sin spec en el comentario del PR (`000159`). |
| `--allow-orphan` | Suprime los hallazgos `unspecced_code_change` mientras sigue informando la cobertura de specs. |
| `--include-security` | Incluye el resumen y los hallazgos de la auditoría de seguridad offline. |
| `--no-roadmap` | Omite la verificación de deriva de `specs/ROADMAP.md`. |
| `--no-footer` | Oculta el pie de atribución de SpecHatch en la salida Markdown. |
| `--markdown` | Emite un comentario de PR fijo en GitHub-Flavored Markdown (predeterminado). |
| `--json` | Emite un informe `PRCommentReport` estructurado en JSON en lugar de Markdown. |
| `-o`, `--output` `PATH` | Escribe el comentario de PR renderizado en `PATH` en lugar de stdout. |

### `spechatch ci summary`

Verifica las especificaciones y emite un resumen de PR en Markdown o JSON (especificaciones tocadas, progreso de AC, hallazgos).

```bash
spechatch ci summary [--base REF] [--no-roadmap] [--markdown] [--json] [--output PATH]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--base` `REF` | Referencia base de Git con la que comparar archivos modificados (p. ej., origin/main). |
| `--no-roadmap` | Omite la verificación de deriva de specs/ROADMAP.md. |
| `--markdown` | Emite GitHub-Flavored Markdown con marcador idempotente de comentario de PR (predeterminado). |
| `--json` | Emite JSON estructurado en lugar de Markdown. |
| `-o`, `--output` `PATH` | Escribe el resumen generado en PATH además de o en lugar de stdout. |

**Ejemplos:**

```bash
# Genera .github/workflows/spechatch-verify.yml con comentarios en PR y sincronización opcional con Incubator.
spechatch ci init

# Previsualiza un flujo de GitHub Actions independiente sin escribir en disco.
spechatch ci init --branches main --no-remote --dry-run

# Verifica las especificaciones frente a origin/main y escribe un comentario idempotente de resumen de PR.
spechatch ci summary --base origin/main --markdown -o spechatch-pr-summary.md

# Emite JSON estructurado con especificaciones tocadas, recuentos de AC y hallazgos de verificación.
spechatch ci summary --json
```

**Archivos relevantes:**

- `.github/workflows/spechatch-verify.yml` — Flujo de trabajo de GitHub Actions generado por defecto.
- `spechatch.project.yml` — Rutas del proyecto, ejecutores de pruebas y modo de verificación.

**Códigos de salida:** `0` Flujo de trabajo generado o resumen de verificación de CI aprobado. · `1` El flujo de trabajo ya existe (sin --force) o falló la verificación estricta.

**Véase también:** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test), [`spechatch install-hooks`](#spechatch-install-hooks), [`spechatch doctor`](#spechatch-doctor)

---

## `spechatch claim`

Adquiere, renueva o libera un arrendamiento consultivo suave con TTL sobre una especificación en el Incubator para que desarrolladores o agentes de IA en paralelo no tomen la misma especificación simultáneamente. Los arrendamientos caducados se liberan automáticamente.

```bash
spechatch claim <SPEC_ID...> [--ttl TTL] [--force] [--release]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | Uno o más IDs de especificación a reclamar o liberar (separados por espacios o comas). |
| `--ttl` `TTL` | TTL del arrendamiento en segundos (predeterminado 1800). |
| `--force` | Sobrescribe un arrendamiento activo existente. |
| `--release` | Libera el arrendamiento activo en esta especificación. |

**Ejemplos:**

```bash
# Adquiere o renueva un arrendamiento consultivo de 60 minutos en la especificación 000015.
spechatch claim 000015 --ttl 3600

# Libera explícitamente tu arrendamiento activo en la especificación 000015.
spechatch claim 000015 --release
```

**Códigos de salida:** `0` Arrendamiento adquirido, renovado o liberado. · `1` Especificación ya arrendada por otro actor (usa --force para tomarla) o Incubator inaccesible.

**Véase también:** [`spechatch context`](#spechatch-context), [`spechatch epic`](#spechatch-epic), [`spechatch step`](#spechatch-step)

---

## `spechatch clarify`

Audita una especificación en busca de ambigüedades (fase Clarify de SDD — elimina el impuesto de ambigüedad): encuentra marcadores numerados [NEEDS CLARIFICATION], marcadores TBD/TODO, Criterios de Aceptación GIVEN/WHEN/THEN faltantes o vagos y secciones Out of Scope faltantes. Soporta resolución interactiva (--interactive) o automatizada (--answer N=TEXT) con un registro fechado ## Clarifications Q&A y transición controlada a status: clarified (--mark-clarified).

```bash
spechatch clarify <SPEC_ID...> [--interactive] [--answer N=TEXT] [--mark-clarified] [--remote] [--local] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | Uno o más IDs de especificación objetivo (separados por espacios o comas, p. ej., 000052 BUG-0001). |
| `--interactive` | Solicita interactivamente resolver cada marcador [NEEDS CLARIFICATION]. |
| `--answer` `N=TEXT` | Resuelve el marcador #N de forma no interactiva (repetible, p. ej., --answer 1='30m TTL'). |
| `--mark-clarified` | Cambia el estado en el frontmatter a 'clarified' y sincroniza ROADMAP.md una vez que queden 0 ambigüedades bloqueantes. |
| `--remote` | Inserta o actualiza la especificación clarificada en el registro del Incubator. |
| `--local` | Mantiene la transición de estado en local incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--json` | Emite un informe de clarificación JSON legible por máquina. |

**Ejemplos:**

```bash
# Audita la especificación 000052 en busca de ambigüedades sin resolver, AC vagos y secciones faltantes.
spechatch clarify 000052

# Resuelve interactivamente cada marcador [NEEDS CLARIFICATION] y promueve a clarified.
spechatch clarify 000052 --interactive --mark-clarified

# Resuelve el marcador #1 de forma no interactiva, registra Q&A, cambia a clarified y sincroniza el roadmap.
spechatch clarify 000052 --answer 1='Use 30m TTL' --mark-clarified

# Emite salida de auditoría de clarificación en JSON estructurado para CI o agentes de IA.
spechatch clarify 000052 --json
```

**Archivos relevantes:**

- `specs/<id>-<slug>/specification.md` — Especificación principal escaneada y actualizada.
- `specs/ROADMAP.md` — Sincronizado cuando --mark-clarified cambia el estado.

**Códigos de salida:** `0` La especificación tiene 0 ambigüedades bloqueantes y está lista para clarified. · `1` Quedan ambigüedades bloqueantes, ID de especificación/marcador inválido o error de configuración.

**Véase también:** [`spechatch new`](#spechatch-new), [`spechatch test`](#spechatch-test), [`spechatch verify`](#spechatch-verify), [`spechatch approve`](#spechatch-approve)

---

## `spechatch completion`

Genera o instala scripts nativos de autocompletado de shell sin dependencias para zsh, bash o fish derivados directamente del analizador de la CLI en vivo. Los scripts completan todos los comandos de nivel superior, subcomandos anidados, flags de opciones, valores permitidos (--lang, --phase, --transport, man <command>, new <kind>), rutas de archivos/directorios e IDs activos de especificaciones/épicas desde specs/ con respuesta instantánea al pulsar Tab.

```bash
spechatch completion <shell> [--install] [--dir PATH]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `shell` (`zsh`, `bash`, `fish`, `powershell`) | Shell objetivo (zsh, bash o fish). |
| `--install` | Instala el script de autocompletado en el directorio de autocompletado de usuario de la shell. |
| `--dir` `PATH` | Directorio destino personalizado para --install. |

**Ejemplos:**

```bash
# Activa el autocompletado de zsh dinámicamente en la shell actual (añadir a ~/.zshrc).
eval "$(spechatch completion zsh)"

# Instala _spechatch en ~/.zsh/completions/ para autocarga desde fpath.
spechatch completion zsh --install

# Instala el autocompletado de bash en ~/.local/share/bash-completion/completions/spechatch.
spechatch completion bash --install

# Instala el autocompletado de fish en ~/.config/fish/completions/spechatch.fish.
spechatch completion fish --install
```

**Archivos relevantes:**

- `~/.zsh/completions/_spechatch` — Destino de instalación predeterminado para autocompletado de zsh.
- `~/.local/share/bash-completion/completions/spechatch` — Destino de instalación predeterminado para autocompletado de bash.
- `~/.config/fish/completions/spechatch.fish` — Destino de instalación predeterminado para autocompletado de fish.

**Códigos de salida:** `0` Script de autocompletado impreso o instalado correctamente. · `1` Shell no soportada o error de escritura en el sistema de archivos durante --install.

**Véase también:** [`spechatch man`](#spechatch-man), [`spechatch create`](#spechatch-create)

---

## `spechatch config`

Inspecciona, valida y edita spechatch.project.yml de forma segura desde la CLI sin editar YAML a mano. Soporta consultas por ruta de puntos (show, get, path), mutaciones validadas por esquema (set, add, remove, unset) con --dry-run y --json, y detección estricta de claves desconocidas (validate).

```bash
spechatch config <add|get|path|remove|set|show|unset|validate>
```

### `spechatch config add`

Añade de forma idempotente valores únicos a una clave de tipo lista en spechatch.project.yml.

```bash
spechatch config add <key> <values...> [--dry-run] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Clave de ruta de puntos de tipo lista (p. ej., agents.targets). |
| `values` | Uno o más valores a añadir. |
| `--dry-run` | Valida sin escribir en disco. |
| `--json` | Emite salida en JSON. |

### `spechatch config get`

Lee un único valor por ruta de puntos desde spechatch.project.yml.

```bash
spechatch config get <key> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Clave de ruta de puntos (p. ej., locale, agents.compiler.enabled). |
| `--json` | Emite salida en JSON. |

### `spechatch config path`

Imprime la ruta resuelta a spechatch.project.yml.

```bash
spechatch config path
```

### `spechatch config remove`

Elimina valores de una clave de tipo lista en spechatch.project.yml.

```bash
spechatch config remove <key> <values...> [--dry-run] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Clave de ruta de puntos de tipo lista (p. ej., agents.targets). |
| `values` | Uno o más valores a eliminar. |
| `--dry-run` | Valida sin escribir en disco. |
| `--json` | Emite salida en JSON. |

### `spechatch config set`

Valida y establece una clave por ruta de puntos en spechatch.project.yml.

```bash
spechatch config set <key> <value> [--dry-run] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Clave de ruta de puntos (p. ej., agents.compiler.enabled, mode). |
| `value` | Nuevo valor (coerción YAML/JSON aplicada según el tipo del esquema). |
| `--dry-run` | Valida sin escribir en disco. |
| `--json` | Emite salida en JSON. |

### `spechatch config show`

Muestra la configuración validada de spechatch.project.yml (o un subárbol).

```bash
spechatch config show [--section PATH] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--section` `PATH` | Subárbol opcional por ruta de puntos a mostrar (p. ej., agents.compiler, tests). |
| `--json` | Emite salida en JSON. |

### `spechatch config unset`

Elimina una entrada de mapa dinámica o restablece un campo opcional a su valor predeterminado de esquema.

```bash
spechatch config unset <key> [--dry-run] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Clave de ruta de puntos (p. ej., tests.runners.pytest, secret_prefix). |
| `--dry-run` | Valida sin escribir en disco. |
| `--json` | Emite salida en JSON. |

### `spechatch config validate`

Valida spechatch.project.yml contra el esquema ProjectConfig y marca claves desconocidas.

```bash
spechatch config validate [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--json` | Emite salida en JSON. |

**Ejemplos:**

```bash
# Muestra solo el subárbol de configuración agents.compiler como YAML.
spechatch config show --section agents.compiler

# Habilita el Compilador universal de agentes y valida spechatch.project.yml antes de escribir.
spechatch config set agents.compiler.enabled true

# Añade de forma idempotente nuevos destinos de IDE a agents.targets.
spechatch config add agents.targets windsurf cline

# Valida spechatch.project.yml contra ProjectConfig y marca cualquier clave desconocida o con erratas.
spechatch config validate
```

**Archivos relevantes:**

- `spechatch.project.yml` — Manifiesto de configuración del proyecto (sobrescribible con --config o SPECHATCH_CONFIG).

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch init`](#spechatch-init), [`spechatch doctor`](#spechatch-doctor), [`spechatch secret`](#spechatch-secret)

---

## `spechatch constitute`

Genera un constitution.md inicial de Fase 0 en paths.constitution_file (por defecto specs/constitution.md) basado en spechatch.project.yml, un escaneo opcional del repositorio y la configuración regional BCP 47 activa. Resuelve las plantillas en orden: --template > .spechatch/templates/constitution.md > renderizador localizado integrado.

```bash
spechatch constitute [--scan] [--template TEMPLATE] [--force]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--scan` | Escanea el repositorio para rellenar previamente los detalles del stack tecnológico en constitution.md. |
| `--template` `TEMPLATE` | Ruta opcional a un archivo de plantilla Markdown personalizada de constitución. |
| `--force` | Sobrescribe un archivo de constitución existente. |

**Ejemplos:**

```bash
# Escanea lenguajes, frameworks y gestores de paquetes del repo y escribe specs/constitution.md.
spechatch constitute --scan

# Regenera specs/constitution.md usando la plantilla inicial en italiano (it-IT).
spechatch --lang it-IT constitute --force

# Renderiza constitution.md desde una plantilla Markdown personalizada con tokens {{project}}.
spechatch constitute --template templates/custom-constitution.md --force
```

**Archivos relevantes:**

- `specs/constitution.md` — Salida predeterminada de la constitución de ingeniería de Fase 0.
- `.spechatch/templates/constitution.md` — Sobrescritura local opcional de constitución del proyecto.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch init`](#spechatch-init), [`spechatch new`](#spechatch-new), [`spechatch create`](#spechatch-create)

---

## `spechatch context`

Obtiene contexto estructurado de orientación del proyecto desde el servidor Incubator, incluyendo especificaciones activas, arrendamientos TTL activos, especificaciones con regresiones, progreso de la épica padre, especificaciones upstream depends_on, hermanas activas y hash SHA-256 de constitution.md local.

```bash
spechatch context [--spec SPEC_ID] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--spec` `SPEC_ID` | ID de especificación de enfoque opcional. |
| `--json` | Emite salida en JSON. |

**Ejemplos:**

```bash
# Muestra especificaciones activas en todo el proyecto, arrendamientos activos y especificaciones con regresiones.
spechatch context

# Genera contexto de orientación legible por máquina enfocado en la especificación 000018.
spechatch context --spec 000018 --json
```

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch epic`](#spechatch-epic), [`spechatch claim`](#spechatch-claim), [`spechatch mcp`](#spechatch-mcp)

---

## `spechatch create`

Genera documentos de proyecto de alto nivel y herramientas de desarrollo fuera de especificaciones individuales, incluidos planos de arquitectura ('create blueprint') y bloques de atajos Makefile sh-* sin colisiones ('create makefile'). Funciona incluso antes de 'spechatch init'.

```bash
spechatch create <blueprint|justfile|makefile>
```

### `spechatch create blueprint`

Crea un archivo Markdown de blueprint desde una plantilla integrada o personalizada.

```bash
spechatch create blueprint [--name NAME] [--template TEMPLATE] [--output OUTPUT] [--force]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--name` `NAME` | *(obligatorio)* Título/nombre del blueprint. |
| `--template` `TEMPLATE` | Ruta opcional a un archivo de plantilla Markdown personalizada. |
| `--output` `OUTPUT` | Ruta de archivo de salida opcional (por defecto <slug>-blueprint.md). |
| `--force` | Sobrescribe un archivo de blueprint existente. |

### `spechatch create justfile`

Genera o añade un justfile multiplataforma con recetas sh-* de spechatch.

```bash
spechatch create justfile [--dir PATH] [--output PATH] [--runner CMD] [--local-only] [--append] [--force] [--dry-run]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dir` `PATH` | Directorio destino donde se creará el justfile (por defecto raíz del proyecto). |
| `--output` `PATH` | Nombre o ruta de archivo de salida (por defecto justfile dentro de --dir). |
| `--runner` `CMD` | Sobrescribe el prefijo de comando spechatch (detecta automáticamente 'uv run spechatch' o 'spechatch'). |
| `--local-only` | Incluye solo recetas de SDD local independiente (omite recetas del Incubator). |
| `--append` | Añade o actualiza de forma no destructiva el bloque gestionado de spechatch en un justfile existente. |
| `--force` | Sobrescribe completamente un justfile existente. |
| `--dry-run` | Previsualiza el justfile renderizado sin escribir en disco. |

### `spechatch create makefile`

Genera o añade un Makefile con atajos rápidos sh-* de spechatch.

```bash
spechatch create makefile [--dir PATH] [--output PATH] [--runner CMD] [--local-only] [--append] [--force]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dir` `PATH` | Directorio destino donde se creará el Makefile (por defecto raíz del proyecto). |
| `--output` `PATH` | Nombre o ruta de archivo de salida (por defecto Makefile dentro de --dir). |
| `--runner` `CMD` | Sobrescribe el prefijo de comando spechatch (detecta automáticamente 'uv run spechatch' o 'spechatch'). |
| `--local-only` | Incluye solo atajos de SDD local independiente (omite objetivos del Incubator). |
| `--append` | Añade o actualiza de forma no destructiva el bloque gestionado de spechatch en un Makefile existente. |
| `--force` | Sobrescribe completamente un Makefile existente. |

**Ejemplos:**

```bash
# Genera payments-platform-blueprint.md en la configuración regional activa.
spechatch create blueprint --name "Payments Platform"

# Añade o actualiza de forma idempotente los atajos gestionados sh-* de spechatch en tu Makefile existente.
spechatch create makefile --append

# Crea makefiles/Makefile solo con atajos de SDD local independiente.
spechatch create makefile --dir makefiles --local-only
```

**Archivos relevantes:**

- `.spechatch/templates/blueprint.md` — Sobrescritura local opcional de la plantilla de blueprint del proyecto.
- `Makefile` — Destino predeterminado para 'spechatch create makefile'.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch init`](#spechatch-init), [`spechatch constitute`](#spechatch-constitute), [`spechatch new`](#spechatch-new)

---

## `spechatch decisions`

Gestiona la memoria de primera clase de decisiones arquitectónicas en archivos Markdown dedicados (`paths.decisions_dir`, por defecto `specs/decisions/DEC-0001-<slug>.md`) y en el frontmatter YAML inline de las specs (`decisions:`). Registra por qué se eligió un enfoque, qué alternativas fueron descartadas, qué specs afecta y qué globs de archivos gobierna. Solo las decisiones `active` son devueltas automáticamente por `spechatch_context` (MCP) para que las nuevas sesiones de agentes de IA nunca reviertan decisiones deliberadas sin contaminar los prompts con historial sustituido o obsoleto.

```bash
spechatch decisions <add|deprecate|list|show|supersede>
```

### `spechatch decisions add`

Registra una nueva decisión arquitectónica activa (archivo standalone por defecto, o `--inline`).

```bash
spechatch decisions add [SPEC_ID] [--interactive] [--choice CHOICE] [--reason REASON] [--rejected ALT] [--scope GLOB] [--specs SPEC_IDS] [--id DEC_ID] [--inline] [--version VERSION] [--author HANDLE] [--json] [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | ID opcional de la spec objetivo (vincula la decisión standalone, o escribe inline con `--inline`). |
| `-i`, `--interactive` | Lanza el asistente interactivo con selector `?keyword` y vista previa de globs en vivo. |
| `--choice` `CHOICE` | La decisión arquitectónica tomada. |
| `--reason` `REASON` | Por qué se eligió esta opción frente a las alternativas. |
| `--rejected` `ALT` | Alternativa descartada (repetible). |
| `--scope` `GLOB` | Ruta relativa al repo o patrón glob gobernado por esta decisión (repetible). |
| `--specs` `SPEC_IDS` | ID(s) de specs afectadas, separados por coma o repetibles (p. ej. `--specs 000070,000072`). |
| `--id` `DEC_ID` | ID explícito acorde a `counters.decision` (asigna `DEC-0001` automáticamente si se omite). |
| `--inline` | Escribe en el frontmatter YAML de `SPEC_ID` en lugar de crear un archivo standalone. |
| `--version` `VERSION` | Sobrescribe la versión de proyecto registrada (detectada automáticamente si se omite). |
| `--author` `HANDLE` | Sobrescribe el identificador del autor de la decisión. |
| `--json` | Imprime la decisión creada en formato JSON. |
| `--remote` | Asigna el ID de forma atómica y sincroniza con el servidor Incubator. |
| `--local` | Fuerza modo estrictamente local incluso cuando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

### `spechatch decisions deprecate`

Marca una decisión existente como obsoleta (`deprecated`) sin una decisión sustitutiva.

```bash
spechatch decisions deprecate <DEC_ID> [--reason REASON] [--json] [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `DEC_ID` | ID de la decisión a marcar como obsoleta. |
| `--reason` `REASON` | Motivo opcional que explica por qué se retira la decisión. |
| `--json` | Imprime la decisión actualizada en formato JSON. |
| `--remote` | Sincroniza el estado actualizado con el servidor Incubator. |
| `--local` | Fuerza modo estrictamente local incluso cuando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

### `spechatch decisions list`

Lista las decisiones arquitectónicas del repositorio (por defecto solo las activas).

```bash
spechatch decisions list [--status {active|superseded|deprecated|all}] [--file PATH] [--spec SPEC_ID] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--status` `active`/`superseded`/`deprecated`/`all` | Filtra por estado de decisión (por defecto: `active`). |
| `--file` `PATH` | Muestra decisiones cuyo scope coincide con `PATH` (incluidas decisiones globales del proyecto). |
| `--spec` `SPEC_ID` | Filtra decisiones vinculadas a un ID de spec específico. |
| `--json` | Imprime las decisiones coincidentes en formato JSON. |

### `spechatch decisions show`

Muestra todos los detalles, la justificación y los archivos coincidentes en vivo para una decisión.

```bash
spechatch decisions show <DEC_ID> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `DEC_ID` | ID de la decisión (p. ej. `DEC-0001`). |
| `--json` | Imprime los detalles de la decisión y archivos coincidentes en formato JSON. |

### `spechatch decisions supersede`

Marca una decisión existente como sustituida (`superseded`) por un nuevo ID de decisión.

```bash
spechatch decisions supersede <DEC_ID> [--by NEW_DEC_ID] [--json] [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `DEC_ID` | ID de la decisión a sustituir. |
| `--by` `NEW_DEC_ID` | *(obligatorio)* ID de la decisión sustitutiva. |
| `--json` | Imprime la decisión actualizada en formato JSON. |
| `--remote` | Sincroniza el estado actualizado con el servidor Incubator. |
| `--local` | Fuerza modo estrictamente local incluso cuando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Ejemplos:**

```bash
# Listar todas las decisiones arquitectónicas activas en archivos standalone y specs.
spechatch decisions list

# Mostrar justificación completa, specs afectadas y archivos coincidentes para DEC-0001.
spechatch decisions show DEC-0001

# Lanzar el asistente interactivo con búsqueda ?keyword y vista previa de globs en vivo.
spechatch decisions add -i

# Crear un archivo de decisión standalone con ID DEC-0001 asignado automáticamente.
spechatch decisions add --choice "Use pydantic-settings" --rejected "Direct os.getenv()" --reason "Typed validation and test isolation" --scope "src/spechatch/**" --specs 000070,000073

# Registrar una decisión inline dentro del frontmatter YAML de una spec.
spechatch decisions add 000070 --inline --choice "Use pydantic-settings" --reason "Inline legacy mode"

# Marcar DEC-0001 como sustituida por DEC-0002 para que nuevas sesiones dejen de seguir la opción obsoleta.
spechatch decisions supersede DEC-0001 --by DEC-0002

# Marcar DEC-0001 como obsoleta sin decisión sustitutiva.
spechatch decisions deprecate DEC-0001 --reason "Adaptador legado eliminado"
```

**Archivos relevantes:**

- `specs/decisions/DEC-*.md` — Documentos standalone de decisiones arquitectónicas (por defecto).
- `.spechatch/templates/decision.md` — Plantilla Markdown opcional específica del proyecto.
- `specs/**/specification.md` — Lista `decisions:` inline legada en el frontmatter YAML.

**Códigos de salida:** `0` Comando completado correctamente. · `1` ID de spec/decisión desconocido, formato de contador inválido, ID duplicado o error de validación.

**Véase también:** [`spechatch context`](#spechatch-context), [`spechatch status`](#spechatch-status), [`spechatch verify`](#spechatch-verify), [`spechatch doctor`](#spechatch-doctor), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch doctor`

Ejecuta una auditoría de diagnóstico de solo lectura en un solo comando de este espacio de trabajo spechatch. Comprueba la validez de spechatch.project.yml, presencia de constitution.md, verificación de especificaciones y roadmap, estado del hook pre-commit gestionado de git, deriva de sincronización de habilidades/reglas de agentes, permisos de archivos de secretos (0600) y resumen de entorno (sin imprimir nunca valores secretos), autocompletado de shell y páginas man instaladas, y salud HTTP/BD en vivo del Incubator.

```bash
spechatch doctor [--skip-remote] [--timeout TIMEOUT] [--strict] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--skip-remote` | Omite la sonda de salud HTTP/BD del Incubator (para espacios de trabajo sin conexión). |
| `--timeout` `TIMEOUT` | Tiempo límite HTTP en segundos para la sonda del Incubator (predeterminado: 5.0). |
| `--strict` | Trata las advertencias como fallos (código de salida 1). |
| `--json` | Imprime el informe de diagnóstico en JSON legible por máquina. |

**Ejemplos:**

```bash
# Ejecuta las 8 comprobaciones de diagnóstico del espacio de trabajo e imprime sugerencias prácticas para cualquier advertencia.
spechatch doctor

# Ejecuta diagnósticos locales sin conexión y emite un informe JSON legible por máquina.
spechatch doctor --skip-remote --json

# Falla con código de salida 1 ante cualquier advertencia además de cualquier error (ideal para comprobaciones de CI).
spechatch doctor --strict
```

**Códigos de salida:** `0` No se detectaron errores (ni advertencias cuando --strict está activo). · `1` Se detectaron uno o más errores (o advertencias cuando --strict está activo).

**Véase también:** [`spechatch verify`](#spechatch-verify), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch agents`](#spechatch-agents), [`spechatch install-hooks`](#spechatch-install-hooks)

---

## `spechatch epic`

Inspecciona iniciativas Épicas multiespecificación registradas en el Incubator. Muestra progreso agregado calculado dinámicamente (done/total, active, ready, blocked, derived_status) y lista especificaciones hijas desbloqueadas y sin arrendamiento listas para despacho en paralelo.

```bash
spechatch epic <next|status>
```

### `spechatch epic next`

Lista especificaciones hijas desbloqueadas listas para ser tomadas a continuación.

```bash
spechatch epic next <epic_id> [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `epic_id` | ID de la épica (p. ej., E-0001). |
| `--remote` | Consulta especificaciones hijas desbloqueadas y sin arrendamiento en el servidor Incubator. |
| `--local` | Calcula las especificaciones hijas listas localmente incluso si SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

### `spechatch epic status`

Muestra el progreso agregado dinámico de una épica.

```bash
spechatch epic status <epic_id> [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `epic_id` | ID de la épica (p. ej., E-0001). |
| `--remote` | Consulta el progreso en vivo de la épica desde el servidor Incubator. |
| `--local` | Calcula el progreso de la épica localmente incluso si SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

**Ejemplos:**

```bash
# Muestra el progreso agregado y el estado derivado de la épica E-0001.
spechatch epic status E-0001

# Lista las especificaciones hijas cuyas dependencias upstream depends_on están completas y no tienen arrendamiento activo.
spechatch epic next E-0001
```

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch context`](#spechatch-context), [`spechatch claim`](#spechatch-claim), [`spechatch new`](#spechatch-new)

---

## `spechatch estimate`

Asistente offline-first de estimación de complejidad en Fibonacci para specs, épicas, bugfixes y hotfixes. Admite tarjetas Fibonacci estrictas (`1, 2, 3, 5, 8, 13, 21`) con avisos de división en `>= 13`, agregación de etiquetas `[N]` desde `tasks.md` mediante `--from-tasks`, borrado de estimaciones y listado de anclas de calibración para Human-AI Planning Poker (`spechatch-planning-poker`).

```bash
spechatch estimate <target> [points] [--from-tasks] [--clear] [--no-sync] [--json] [--config CONFIG]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `target` | ID de spec/épica (p. ej., `'000145'`), `'calibrate'` o `'clear'`. |
| `points` | Tarjeta Fibonacci (1, 2, 3, 5, 8, 13, 21), o ID de spec cuando `target` es `'clear'`. |
| `--from-tasks` | Suma las etiquetas opcionales `[N]` en `tasks.md` y redondea hacia arriba a la tarjeta Fibonacci más cercana. |
| `--clear` | Elimina el campo `estimate` del frontmatter de la spec objetivo. |
| `--no-sync` | Omite la regeneración automática de `specs/ROADMAP.md` tras actualizar la estimación. |
| `--json` | Emite salida JSON estructurada. |
| `--config` `CONFIG` | Ruta a `spechatch.project.yml` (predeterminado: `spechatch.project.yml`). |

**Ejemplos:**

```bash
# Asigna una estimación Fibonacci de 5 puntos a la spec 000145 y sincroniza ROADMAP.md.
spechatch estimate 000145 5

# Suma las etiquetas `[N]` de tasks.md y guarda la tarjeta Fibonacci más cercana.
spechatch estimate 000145 --from-tasks

# Lista specs completadas estimadas agrupadas por tarjeta Fibonacci como anclas de Planning Poker.
spechatch estimate calibrate --json

# Elimina el campo `estimate:` del frontmatter de la spec 000145.
spechatch estimate clear 000145
```

**Archivos relevantes:**

- `specs/ROADMAP.md` — Muestra condicionalmente una columna de Puntos localizada cuando existen estimaciones.

**Códigos de salida:** `0` Estimación actualizada, borrada o anclas impresas correctamente. · `1` Tarjeta Fibonacci inválida, spec inexistente, sin etiquetas de puntos o error de configuración.

**Ver también:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch retro`](#spechatch-retro), [`spechatch skills`](#spechatch-skills)

---

## `spechatch git`

Utilidades offline-first de flujo Git basadas en los metadatos locales de SpecHatch. Actualmente ofrece `spechatch git pr` para generar títulos deterministas de Pull Request y descripciones Markdown listas para pegar a partir de un rango de ramas (`--from-branch` -> `--to-branch`) usando plantillas `{{placeholder}}` o plantillas Markdown como `.github/PULL_REQUEST_TEMPLATE.md`.

```bash
spechatch git <pr>
```

### `spechatch git pr`

Genera un título de PR determinista y una descripción basada en plantilla a partir de un rango de ramas Git.

```bash
spechatch git pr [--title] [--description] [--from-branch FROM_BRANCH] [--to-branch TO_BRANCH] [--template TEMPLATE] [--no-auto-check] [--output OUTPUT] [--json] [--lang LANG] [--config CONFIG]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--title` | Muestra solo el título de PR sugerido (si se omite junto con `--description`, muestra ambos). |
| `--description` | Muestra solo la descripción Markdown del PR (si se omite junto con `--title`, muestra ambos). |
| `--from-branch` `FROM_BRANCH` | Rama origen o ref Git (predeterminado: `git.default_from_branch` o rama HEAD actual). |
| `--to-branch` `TO_BRANCH` | Rama base destino o ref Git (predeterminado: `git.default_merge_branch`, `git.default_base_branch` o autodetección). |
| `--template` `TEMPLATE` | Ruta a un archivo de plantilla de PR (sobrescribe `git.pr_template`). |
| `--no-auto-check` | Mantiene los ítems de checklist sin marcar (`- [ ]`) en lugar de marcarlos automáticamente (`- [x]`). |
| `-o`, `--output` `OUTPUT` | Escribe la salida del PR en un archivo UTF-8 en lugar de stdout. |
| `--json` | Emite salida JSON estructurada en lugar de Markdown/texto. |
| `--lang` `LANG` | Sobrescribe el idioma para la plantilla PR de respaldo integrada (p. ej., `en-US`, `it-IT`, `es-ES`, `fr-FR`, `de-DE`). |
| `--config` `CONFIG` | Ruta a `spechatch.project.yml` (predeterminado: `spechatch.project.yml`). |

**Ejemplos:**

```bash
# Genera tanto el título sugerido como la descripción lista para pegar de la rama actual.
spechatch git pr

# Genera solo la descripción Markdown para un PR de lanzamiento de develop a main.
spechatch git pr --description --from-branch develop --to-branch main

# Imprime solo el título PR en una línea (compatible con pipes en macOS, Linux y Windows).
spechatch git pr --title

# Renderiza usando una plantilla personalizada y guarda Markdown UTF-8 en pr.md.
spechatch git pr --description --template .spechatch/templates/release-pr.md -o pr.md
```

**Archivos relevantes:**

- `spechatch.project.yml` — Valores predeterminados opcionales `git:` (`default_base_branch`, `default_merge_branch`, `pr_template`, `auto_check_checklist`).
- `.github/PULL_REQUEST_TEMPLATE.md` — Plantilla Markdown PR autodescubierta cuando está presente.

**Códigos de salida:** `0` Título y/o descripción PR generados correctamente. · `1` No es un repositorio Git, rama/ref inválida, plantilla ausente o error de configuración.

**Ver también:** [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch changelog`](#spechatch-changelog), [`spechatch link`](#spechatch-link)

---

## `spechatch hatch`

Descubrimiento determinista sin LLM de bases de código brownfield y generación de especificaciones borrador (`draft`). Inspecciona módulos Python (AST stdlib), TypeScript/JavaScript, Go, Rust y PHP para rutas HTTP, comandos CLI, modelos, símbolos públicos y pruebas relacionadas. Se ejecuta en solo lectura por defecto; pasa `--write`, `--all` o `-i` para crear borradores con `tests.paths` y marcadores `[NEEDS CLARIFICATION]`.

```bash
spechatch hatch [paths] [--write] [--all] [--interactive] [--dry-run] [--force] [--epic EPIC_ID] [--lang LANG] [--json] [--limit LIMIT] [--lang-filter LANG_FILTER]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `paths` | Archivos o directorios opcionales del repositorio a inspeccionar. |
| `--write` | Crea especificaciones `draft` en disco para los candidatos descubiertos. |
| `--all` | Crea especificaciones `draft` para todos los candidatos descubiertos. |
| `-i`, `--interactive` | Selecciona interactivamente qué candidatos convertir en specs `draft`. |
| `--dry-run` | Previsualiza candidatos sin escribir archivos. |
| `--force` | Vuelve a generar candidatos aunque ya existan en `hatched_from`. |
| `--epic` `EPIC_ID` | Vincula las specs generadas a una épica padre (p. ej. `E-0001`). |
| `--lang` `LANG` | Locale BCP 47 opcional para las specs generadas. |
| `--json` | Emite reporte JSON estructurado. |
| `--limit` `LIMIT` | Número máximo de candidatos a devolver o generar. |
| `--lang-filter` `LANG_FILTER` | Restringe el descubrimiento a un lenguaje (`python`, `typescript`, `go`, `rust`, `php`). |

---

## `spechatch healthcheck`

Comprueba la disponibilidad del servidor Incubator, versión, modo de autenticación y latencia en vivo de la base de datos (ejecutando SELECT 1 mediante GET /api/spechatch/v1/health). Funciona contra 'spechatch serve' local, contenedores Docker y despliegues remotos. Pasa --db para hacer ping directamente a SPECHATCH_DATABASE_URL sin servidor en ejecución (ideal para despertar bases de datos Neon con escalado a cero).

```bash
spechatch healthcheck [--db] [--timeout TIMEOUT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--db` | Hace ping directamente a SPECHATCH_DATABASE_URL (SELECT 1) sin requerir un servidor en ejecución. |
| `--timeout` `TIMEOUT` | Tiempo límite de petición HTTP en segundos (predeterminado: 15.0 para despertares de BD con escalado a cero). |
| `--json` | Imprime los resultados del healthcheck en JSON legible por máquina. |

**Ejemplos:**

```bash
# Comprueba el servidor Incubator en ejecución y su base de datos en SPECHATCH_URL.
spechatch healthcheck

# Hace ping directamente a SPECHATCH_DATABASE_URL (SELECT 1) y emite métricas de latencia en JSON.
spechatch healthcheck --db --json

# Permite hasta 30 segundos para que despierte una base de datos serverless dormida.
spechatch healthcheck --timeout 30
```

**Códigos de salida:** `0` El servidor y la base de datos (o el ping directo a la BD) respondieron correctamente. · `1` Servidor inaccesible, base de datos degradada (HTTP 503) o falta el extra [incubator] para --db.

**Véase también:** [`spechatch ping`](#spechatch-ping), [`spechatch serve`](#spechatch-serve), [`spechatch admin`](#spechatch-admin)

---

## `spechatch incubator`

Genera archivos de despliegue Docker basados en PyPI (init) y gestiona usuarios, claves API, proyectos, membresías RBAC por proyecto y registros de auditoría del Incubator sobre HTTP (user, key, project, member, audit).

```bash
spechatch incubator <audit|init|key|member|project|user>
```

### `spechatch incubator audit`

Consulta los eventos recientes de auditoría de autenticación y administración del Incubator (superuser).

```bash
spechatch incubator audit [--limit LIMIT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--limit` `LIMIT` | Máximo de eventos de auditoría a obtener (predeterminado: 50). |
| `--json` | Emite salida en JSON. |

### `spechatch incubator init`

Genera un Dockerfile basado en PyPI y un .dockerignore para autoalojar el Incubator.

```bash
spechatch incubator init [--path DIR] [--filename NAME] [--version VER] [--force]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--path` `DIR` | Directorio destino para los archivos Docker generados (por defecto el directorio de trabajo actual). |
| `--filename` `NAME` | Nombre del Dockerfile a crear (predeterminado: Dockerfile; p. ej., Dockerfile.spechatch). |
| `--version` `VER` | Fija la versión PyPI de spechatch en el Dockerfile (predeterminado: versión instalada; o 'latest'). |
| `--force` | Sobrescribe el Dockerfile y .dockerignore existentes si están presentes. |

### `spechatch incubator key`

Gestiona las claves API del Incubator (shk_*).

```bash
spechatch incubator key <create|list|revoke>
```

#### `spechatch incubator key create`

Emite una nueva clave API (mostrada una sola vez).

```bash
spechatch incubator key create <user> [--name NAME] [--actor-type {human|agent|ci}] [--scopes SCOPES] [--expires-days EXPIRES_DAYS] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `user` | ID de usuario (usr_*) o nombre de usuario. |
| `--name` `NAME` | *(obligatorio)* Etiqueta descriptiva para la clave API. |
| `--actor-type` `human`/`agent`/`ci` | Tipo de actor (predeterminado: human; las aprobaciones requieren human). |
| `--scopes` `SCOPES` | Subconjunto opcional de ámbitos separados por comas (p. ej., projects:create). |
| `--expires-days` `EXPIRES_DAYS` | Caducidad opcional de la clave en días (1-365). |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator key list`

Lista las claves API de un usuario.

```bash
spechatch incubator key list <user> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `user` | ID de usuario (usr_*) o nombre de usuario. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator key revoke`

Revoca una clave API inmediatamente.

```bash
spechatch incubator key revoke <key_id>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key_id` | ID de clave API (key_*). |

### `spechatch incubator member`

Gestiona las membresías RBAC por proyecto (maintainer+/owner/superuser).

```bash
spechatch incubator member <add|list|remove>
```

#### `spechatch incubator member add`

Asigna o actualiza el rol de un usuario en un proyecto.

```bash
spechatch incubator member add <project> <user> [--role {owner|maintainer|developer|viewer}] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `project` | Slug del proyecto. |
| `user` | ID de usuario (usr_*) o nombre de usuario. |
| `--role` `owner`/`maintainer`/`developer`/`viewer` | *(obligatorio)* Rol con alcance de proyecto a conceder. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator member list`

Lista los miembros de un proyecto.

```bash
spechatch incubator member list <project> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `project` | Slug del proyecto. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator member remove`

Elimina un usuario de un proyecto.

```bash
spechatch incubator member remove <project> <user>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `project` | Slug del proyecto. |
| `user` | ID de usuario (usr_*) o nombre de usuario. |

### `spechatch incubator project`

Gestiona proyectos del Incubator.

```bash
spechatch incubator project <activate|create|deactivate|list|show|update>
```

#### `spechatch incubator project activate`

Reactiva un proyecto archivado (owner/superuser).

```bash
spechatch incubator project activate <slug> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `slug` | Slug del proyecto. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator project create`

Crea un nuevo proyecto (superuser).

```bash
spechatch incubator project create <slug> [--name NAME] [--description DESCRIPTION] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `slug` | Slug de proyecto único en minúsculas (p. ej., my-app). |
| `--name` `NAME` | Nombre visible (por defecto el slug). |
| `--description` `DESCRIPTION` | Descripción opcional del proyecto. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator project deactivate`

Desactiva/archiva un proyecto (owner/superuser).

```bash
spechatch incubator project deactivate <slug> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `slug` | Slug del proyecto. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator project list`

Lista los proyectos accesibles.

```bash
spechatch incubator project list [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator project show`

Muestra los detalles de un proyecto.

```bash
spechatch incubator project show <slug> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `slug` | Slug del proyecto. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator project update`

Actualiza el nombre, la descripción o el estado de un proyecto (owner/superuser).

```bash
spechatch incubator project update <slug> [--name NAME] [--description DESCRIPTION] [--active] [--inactive] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `slug` | Slug del proyecto. |
| `--name` `NAME` | Nombre visible actualizado. |
| `--description` `DESCRIPTION` | Descripción actualizada. |
| `--active` | Marca el proyecto como activo. |
| `--inactive` | Marca el proyecto como inactivo. |
| `--json` | Emite salida en JSON. |

### `spechatch incubator user`

Gestiona las cuentas de usuario del Incubator (superuser).

```bash
spechatch incubator user <activate|create|deactivate|list|update>
```

#### `spechatch incubator user activate`

Activa una cuenta de usuario desactivada.

```bash
spechatch incubator user activate <user> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `user` | ID de usuario (usr_*) o nombre de usuario. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator user create`

Crea una nueva cuenta de usuario.

```bash
spechatch incubator user create <username> [--full-name FULL_NAME] [--role {member|superuser}] [--password PASSWORD] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `username` | Nombre de usuario único. |
| `--full-name` `FULL_NAME` | Nombre visible opcional. |
| `--role` `member`/`superuser` | Rol global del usuario (predeterminado: member). |
| `--password` `PASSWORD` | Contraseña inicial (se solicita de forma segura vía getpass si se omite). |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator user deactivate`

Desactiva una cuenta de usuario (impide desactivar al último superusuario activo).

```bash
spechatch incubator user deactivate <user> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `user` | ID de usuario (usr_*) o nombre de usuario. |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator user list`

Lista todas las cuentas de usuario.

```bash
spechatch incubator user list [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--json` | Emite salida en JSON. |

#### `spechatch incubator user update`

Actualiza el perfil, el rol o el estado de un usuario.

```bash
spechatch incubator user update <user> [--full-name FULL_NAME] [--role {member|superuser}] [--active] [--inactive] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `user` | ID de usuario (usr_*) o nombre de usuario. |
| `--full-name` `FULL_NAME` | Nombre visible actualizado. |
| `--role` `member`/`superuser` | Rol global actualizado. |
| `--active` | Marca el usuario como activo. |
| `--inactive` | Marca el usuario como inactivo. |
| `--json` | Emite salida en JSON. |

**Ejemplos:**

```bash
# Genera Dockerfile.spechatch junto a un Dockerfile existente del proyecto.
spechatch incubator init --filename Dockerfile.spechatch

# Crea una nueva cuenta de usuario en el Incubator (solo superusuario).
spechatch incubator user create alice --role member

# Emite una clave API shk_* de un solo uso para alice.
spechatch incubator key create alice --name laptop --actor-type human

# Crea un nuevo proyecto en el Incubator (solo superusuario).
spechatch incubator project create billing --name 'Billing API'

# Concede a alice el rol developer en el proyecto billing.
spechatch incubator member add billing alice --role developer

# Inspecciona los 25 eventos más recientes de auditoría de auth/admin (solo superusuario).
spechatch incubator audit --limit 25
```

**Archivos relevantes:**

- `Dockerfile` — Imagen de contenedor no root basada en PyPI generada por `incubator init`.
- `.dockerignore` — Excluye VCS, entornos virtuales y secretos .env locales de las compilaciones.

**Códigos de salida:** `0` Operación completada correctamente. · `1` Permiso denegado (403), conflicto (409), argumentos inválidos o servidor inaccesible.

**Véase también:** [`spechatch serve`](#spechatch-serve), [`spechatch admin`](#spechatch-admin), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch init`

Genera spechatch.project.yml en la raíz del repositorio con rutas, tipos de especificaciones, contadores monotónicos, configuración regional BCP 47 predeterminada, estados, destinos de agentes y ejecutores de pruebas y puntos de entrada de Makefile autodetectados opcionalmente.

```bash
spechatch init [--scan] [--force] [--project PROJECT] [--lang INIT_LANG] [--auto-packs] [--packs NAMES]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--scan` | Escanea el repositorio para rellenar previamente metadatos del proyecto, ejecutores y puntos de entrada. |
| `--force` | Sobrescribe un archivo spechatch.project.yml existente. |
| `--project` `PROJECT` | Slug explícito del proyecto (por defecto el nombre escaneado o el nombre del directorio). |
| `--lang` `INIT_LANG` | Configuración regional predeterminada del proyecto escrita en spechatch.project.yml (en-US, es-ES, it-IT, fr-FR, de-DE). |
| `--auto-packs` | Habilita automáticamente los paquetes de reglas de Nivel 2 detectados según el stack (usar con --scan). |
| `--packs` `NAMES` | Habilidades o paquetes de reglas integrados separados por comas a habilitar en spechatch.project.yml. |

**Ejemplos:**

```bash
# Escanea el repositorio en busca de lenguajes, objetivos de Makefile y ejecutores de pruebas para rellenar la configuración.
spechatch init --scan

# Crea spechatch.project.yml con slug de proyecto 'acme-api' y plantillas en italiano (it-IT).
spechatch init --project acme-api --lang it-IT
```

**Archivos relevantes:**

- `spechatch.project.yml` — Archivo principal de configuración del repositorio.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch constitute`](#spechatch-constitute), [`spechatch agents`](#spechatch-agents), [`spechatch create`](#spechatch-create)

---

## `spechatch inspect`

Inspecciona una o todas las especificaciones para verificar su conformidad estructural frente a las plantillas configuradas (respetando primero las sobrescrituras personalizadas en paths.templates_dir y luego las plantillas localizadas integradas). Verifica artefactos hermanos obligatorios, claves de frontmatter, encabezados de sección H2 (normalizando numeración opcional) y texto de relleno sin completar.

```bash
spechatch inspect [SPEC_ID] [--kind KIND] [--active-only] [--strict] [--lang LANG] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | ID(s) opcional(es) de especificación a inspeccionar (separados por espacios o comas). Inspecciona todas si se omite. |
| `--kind` `KIND` | Filtra la inspección a un tipo específico de especificación (p. ej., spec, bugfix, hotfix, epic). |
| `--active-only` | Omite especificaciones terminales/cerradas (done, archived, rejected, deprecated). |
| `--strict` | Trata las advertencias (como marcadores de plantilla sin rellenar) como fallos. |
| `--lang` `LANG` | Sobrescribe la configuración regional de la plantilla para la inspección (p. ej., en-US, it-IT, es-ES, fr-FR, de-DE). |
| `--json` | Emite un informe JSON legible por máquina de conformidad con plantillas. |

**Ejemplos:**

```bash
# Inspecciona la especificación 000055 frente a su plantilla configurada.
spechatch inspect 000055

# Inspecciona todas las especificaciones no cerradas y falla ante advertencias como marcadores sin rellenar.
spechatch inspect --active-only --strict

# Inspecciona todas las especificaciones bugfix y emite salida JSON estructurada de conformidad.
spechatch inspect --kind bugfix --json
```

**Archivos relevantes:**

- `.spechatch/templates/` — Sobrescrituras opcionales de plantillas del proyecto inspeccionadas antes que las integradas.
- `specs/` — Archivos de especificaciones comprobados por conformidad con plantillas.

**Códigos de salida:** `0` Todas las especificaciones inspeccionadas cumplen con sus plantillas configuradas. · `1` Una o más especificaciones tienen fallos de conformidad con plantillas o ID de especificación desconocido.

**Véase también:** [`spechatch clarify`](#spechatch-clarify), [`spechatch verify`](#spechatch-verify), [`spechatch new`](#spechatch-new), [`spechatch doctor`](#spechatch-doctor)

---

## `spechatch install-hooks`

Instala o desinstala un shim gestionado .git/hooks/pre-commit (compatible tanto con repositorios estándar como con git worktrees) que ejecuta 'spechatch verify --staged' antes de cada commit.

```bash
spechatch install-hooks [--force] [--uninstall]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--force` | Sobrescribe un hook pre-commit no gestionado existente. |
| `--uninstall` | Elimina el hook pre-commit gestionado. |

**Ejemplos:**

```bash
# Instala el hook gestionado de verificación pre-commit.
spechatch install-hooks

# Elimina limpiamente el hook gestionado pre-commit.
spechatch install-hooks --uninstall
```

**Archivos relevantes:**

- `.git/hooks/pre-commit` — Script gestionado del hook pre-commit.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test)

---

## `spechatch lessons`

Gestiona la memoria retrospectiva Git-first de Lecciones Aprendidas (`paths.lessons_dir`, por defecto `specs/lessons/LL-0001-<slug>.md`). Captura problemas reales del código, causas raíz y guardrails de prevención vinculados a globs de archivos para que `spechatch_context`, `spechatch search`, `spechatch verify`, `specs/ROADMAP.md` y el Live Spec Board los muestren automáticamente. Promueve lecciones recurrentes a reglas `.agents/rules/` o decisiones `DEC-*` (requiere confirmación explícita o `--yes`).

```bash
spechatch lessons <add|list|promote|retire|show>
```

### `spechatch lessons add`

Registra una nueva lección aprendida retrospectiva (`LL-*`).

```bash
spechatch lessons add [--title TITLE] [--severity {low|medium|high|critical}] [--source-spec SPEC_ID] [--scope GLOB] [--tag TAG] [--error-signature ERROR_SIGNATURE] [--what-happened WHAT_HAPPENED] [--root-cause ROOT_CAUSE] [--prevention PREVENTION] [--verification VERIFICATION] [--author AUTHOR] [--json] [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--title` `TITLE` | *(obligatorio)* Título conciso de la lección. |
| `--severity` `low`/`medium`/`high`/`critical` | Gravedad de la lección (predeterminado: `medium`). |
| `--source-spec` `SPEC_ID` | ID de la spec, bugfix o hotfix de origen (p. ej., `HF-0027`). |
| `--scope` `GLOB` | Ruta relativa al repositorio o glob donde aplica esta lección (repetible). |
| `--tag` `TAG` | Etiqueta de categorización (repetible). |
| `--error-signature` `ERROR_SIGNATURE` | Subcadena opcional o `'re:<pattern>'` para coincidencia de errores JUnit. |
| `--what-happened` `WHAT_HAPPENED` | Resumen del incidente o problema. |
| `--root-cause` `ROOT_CAUSE` | Causa raíz técnica. |
| `--prevention` `PREVENTION` | Guardrail o patrón concreto de prevención. |
| `--verification` `VERIFICATION` | Prueba o comprobación que verifica la corrección. |
| `--author` `AUTHOR` | Identificador del autor. |
| `--json` | Muestra la lección creada en formato JSON. |
| `--remote` | Sincroniza la lección con el servidor Incubator. |
| `--local` | Mantiene la lección solo en local (omite auto-sync del Incubator). |

### `spechatch lessons list`

Lista las lecciones aprendidas (por defecto solo activas).

```bash
spechatch lessons list [--status {active|promoted|retired|all}] [--severity {low|medium|high|critical}] [--tag TAG] [--path PATH] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--status` `active`/`promoted`/`retired`/`all` | Filtra por estado de la lección (predeterminado: `active`). |
| `--severity` `low`/`medium`/`high`/`critical` | Filtra por gravedad. |
| `--tag` `TAG` | Filtra por etiqueta. |
| `--path` `PATH` | Muestra lecciones cuyo `scope` coincide con `PATH`. |
| `--json` | Muestra las lecciones coincidentes en JSON. |

### `spechatch lessons promote`

Promueve una lección recurrente a una regla en `.agents/rules/` o a una decisión `DEC-*`.

```bash
spechatch lessons promote <LL_ID> [--to {rule|decision}] [--yes] [--json] [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `LL_ID` | ID de lección (p. ej., `LL-0001`). |
| `--to` `rule`/`decision` | *(obligatorio)* Destino de promoción: `'rule'` (`.agents/rules/`) o `'decision'` (`DEC-*`). |
| `--yes` | Confirma de forma no interactiva la escritura de la regla o decisión promovida. |
| `--json` | Muestra los metadatos de la lección promovida en JSON. |
| `--remote` | Sincroniza la lección con el servidor Incubator. |
| `--local` | Mantiene la lección solo en local (omite auto-sync del Incubator). |

### `spechatch lessons retire`

Retira una lección aprendida obsoleta.

```bash
spechatch lessons retire <LL_ID> [--reason REASON] [--json] [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `LL_ID` | ID de lección (p. ej., `LL-0001`). |
| `--reason` `REASON` | Motivo opcional del retiro. |
| `--json` | Muestra la lección retirada en JSON. |
| `--remote` | Sincroniza la lección con el servidor Incubator. |
| `--local` | Mantiene la lección solo en local (omite auto-sync del Incubator). |

### `spechatch lessons show`

Muestra todos los detalles y el cuerpo completo de una lección aprendida.

```bash
spechatch lessons show <LL_ID> [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `LL_ID` | ID de lección (p. ej., `LL-0001`). |
| `--json` | Muestra los detalles de la lección en JSON. |

**Ejemplos:**

```bash
# Lista todas las lecciones activas en el repositorio.
spechatch lessons list

# Lista lecciones activas cuyo scope coincide con un archivo concreto.
spechatch lessons list --path src/spechatch/incubator/database.py --json

# Registra una nueva lección retrospectiva acotada (LL-0001).
spechatch lessons add --title "Publish SSE strictly after DB commit" --severity high --source-spec HF-0027 --scope "src/spechatch/incubator/**"

# Muestra metadatos y cuerpo completos de una lección.
spechatch lessons show LL-0001

# Promueve una lección recurrente a un archivo de regla en .agents/rules/.
spechatch lessons promote LL-0001 --to rule --yes

# Retira una lección obsoleta para que deje de mostrarse.
spechatch lessons retire LL-0001 --reason "Legacy code removed"
```

**Archivos relevantes:**

- `specs/lessons/LL-*.md` — Documentos independientes de lecciones retrospectivas (predeterminado).
- `.spechatch/templates/lesson.md` — Plantilla Markdown opcional para lecciones del proyecto.

**Códigos de salida:** `0` Comando completado con éxito. · `1` ID desconocido, regex `error_signature` inválida, falta de confirmación o error de validación.

**Ver también:** [`spechatch decisions`](#spechatch-decisions), [`spechatch search`](#spechatch-search), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch link`

Vincula una o más especificaciones de SpecHatch a rastreadores externos de incidencias, pull/merge requests, GitHub Projects, documentos de diseño o incidentes directamente en el frontmatter Markdown en Git (`links:`) sin requerir claves API externas. Detecta automáticamente 13 proveedores integrados (`jira`, `github`, `gitlab`, `linear`, `azure-devops`, `shortcut`, `bitbucket`, `youtrack`, `confluence`, `notion`, `figma`, `sentry`, `pagerduty`) más URLs personalizadas y expande atajos `trackers.<provider>.base_url` configurados en `spechatch.project.yml`.

```bash
spechatch link <add|list|remove>
```

### `spechatch link add`

Vincula una o más specs a una URL externa o a un atajo de tracker configurado.

```bash
spechatch link add <SPEC_ID... URL_OR_REF...> [--provider {azure-devops|bitbucket|confluence|custom|figma|github|gitlab|jira|linear|notion|pagerduty|sentry|shortcut|youtrack}] [--kind {custom|design|doc|incident|issue|mr|pr|project}] [--relation {blocks|fixes|implements|references|tracks}] [--title TITLE] [--remote] [--local] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID... URL_OR_REF` | Uno o más IDs de spec seguidos por la URL externa o clave abreviada configurada. |
| `--provider` `azure-devops`/…/`youtrack` | Sobrescribe el proveedor externo detectado (p. ej., `jira`, `github`, `linear`, `custom`). |
| `--kind` `custom`/…/`project` | Sobrescribe el tipo de enlace detectado (`issue`, `pr`, `mr`, `project`, `doc`, `design`, `incident`, `custom`). |
| `--relation` `blocks`/`fixes`/`implements`/`references`/`tracks` | Relación semántica con la spec (predeterminado: `tracks`). |
| `--title` `TITLE` | Título legible opcional para la referencia externa. |
| `--remote` | Sincroniza los enlaces añadidos con el servidor Incubator configurado. |
| `--local` | Fuerza actualización solo local incluso cuando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Emite salida JSON legible por máquina. |

### `spechatch link list`

Lista los enlaces externos de una spec o realiza búsqueda inversa de specs por referencia externa.

```bash
spechatch link list [spec_id] [--provider {azure-devops|bitbucket|confluence|custom|figma|github|gitlab|jira|linear|notion|pagerduty|sentry|shortcut|youtrack}] [--kind {custom|design|doc|incident|issue|mr|pr|project}] [--ref REF] [--remote] [--local] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `spec_id` | ID de spec opcional para filtrar (omítelo para listar o buscar en todas las specs). |
| `--provider` `azure-devops`/…/`youtrack` | Filtra enlaces por proveedor. |
| `--kind` `custom`/…/`project` | Filtra enlaces por tipo. |
| `--ref` `REF` | Búsqueda inversa de specs vinculadas a una referencia externa concreta (p. ej., `PROJ-123`, `#42`). |
| `--remote` | Consulta enlaces en todas las ramas a través del servidor Incubator configurado. |
| `--local` | Consulta solo el frontmatter Git local (predeterminado). |
| `--json` | Emite salida JSON legible por máquina. |

### `spechatch link remove`

Elimina una referencia externa vinculada (por ref o URL) de una o más specs.

```bash
spechatch link remove <SPEC_ID... REF_OR_URL...> [--remote] [--local] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID... REF_OR_URL` | Uno o más IDs de spec seguidos de la referencia externa o URL a eliminar. |
| `--remote` | Elimina los enlaces coincidentes en el servidor Incubator configurado. |
| `--local` | Fuerza eliminación solo local incluso cuando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--json` | Emite salida JSON legible por máquina. |

**Ejemplos:**

```bash
# Vincula la spec 000042 a una issue de GitHub con detección automática de proveedor, tipo y ref.
spechatch link add 000042 https://github.com/acme/app/issues/17

# Vincula dos specs a la vez usando un atajo Jira configurado.
spechatch link add 000042 000043 PROJ-123 --relation implements

# Búsqueda inversa de todas las specs locales vinculadas al ticket Jira PROJ-123.
spechatch link list --ref PROJ-123

# Elimina PROJ-123 del frontmatter de la spec 000042.
spechatch link remove 000042 PROJ-123
```

**Códigos de salida:** `0` Enlace añadido, eliminado o listado correctamente. · `1` ID de spec desconocido, URL insegura o atajo no encontrado.

**Ver también:** [`spechatch new`](#spechatch-new), [`spechatch config`](#spechatch-config), [`spechatch search`](#spechatch-search), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch understand`](#spechatch-understand)

---

## `spechatch man`

Renderiza, visualiza, instala o exporta dinámicamente páginas de manual Unix roff/troff (spechatch(1) y spechatch-<command>(1)) o Markdown estilo GitHub (--markdown) derivados directamente del analizador CLI en vivo y de SpechatchSettings para que la documentación nunca quede desincronizada respecto a la versión instalada.

```bash
spechatch man [COMMAND] [--raw] [--install] [--markdown] [--dir PATH] [--output PATH]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `COMMAND` | Nombre opcional de subcomando (p. ej., new, roadmap, secret). Omitir para spechatch(1). |
| `--raw` | Imprime el código fuente roff/troff sin procesar en stdout en lugar de abrir el paginador. |
| `--install` | Instala spechatch.1 y todas las páginas man spechatch-<command>.1 en local. |
| `--markdown` | Exporta la referencia en GitHub-Flavored Markdown (CLI completa o un solo COMMAND) a stdout o -o PATH. |
| `--dir` `PATH` | Directorio destino para --install (por defecto ~/.local/share/man/man1). |
| `-o`, `--output` `PATH` | Escribe la salida de --markdown en PATH en lugar de stdout (p. ej., docs/cli-reference.md). |

**Ejemplos:**

```bash
# Abre la página de manual principal spechatch(1) en el paginador man del sistema.
spechatch man
# Abre la página de manual dedicada a 'spechatch new'.
spechatch man new

# Instala spechatch.1 y todas las páginas spechatch-<cmd>.1 en ~/.local/share/man/man1.
spechatch man --install

# Exporta la referencia completa de la CLI como GitHub-Flavored Markdown determinista.
spechatch man --markdown -o docs/cli-reference.md

# Imprime la referencia en Markdown para un solo comando ('spechatch ci') en stdout.
spechatch man ci --markdown
```

**Archivos relevantes:**

- `~/.local/share/man/man1/` — Directorio de instalación local predeterminado de páginas man.
- `docs/cli-reference.md` — Destino habitual al pasar --markdown -o.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch init`](#spechatch-init), [`spechatch mcp`](#spechatch-mcp), [`spechatch ci`](#spechatch-ci)

---

## `spechatch mcp`

Inicia el servidor nativo de Model Context Protocol (MCP) para agentes de programación de IA (Antigravity, Cursor, Claude Code). Expone los recursos spechatch://constitution, spechatch://roadmap y spechatch://config además de herramientas estructuradas local-first y del Incubator. Requiere el extra opcional [mcp].

```bash
spechatch mcp [--transport {stdio|streamable-http}] [--host HOST] [--port PORT] [--profile {full|core}]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--transport` `stdio`/`streamable-http` | Modo de transporte MCP (predeterminado: stdio). |
| `--host` `HOST` | Host de enlace al usar --transport streamable-http (predeterminado: 127.0.0.1). |
| `--port` `PORT` | Puerto de enlace al usar --transport streamable-http (predeterminado: 8788). |
| `--profile` `full`/`core` | Perfil de exposición de herramientas MCP: `full` (predeterminado, las 11 herramientas) o `core` (5 herramientas esenciales: context, new_spec, clarify, verify, roadmap_sync). Sobrescribe `SPECHATCH_MCP_PROFILE`. |

**Ejemplos:**

```bash
# Inicia el servidor MCP sobre stdio (modo estándar para mcp_config.json del editor).
spechatch mcp

# Inicia el servidor MCP exponiendo solo las 5 herramientas SDD esenciales.
spechatch mcp --profile core

# Inicia el servidor MCP sobre Streamable HTTP en localhost:8788.
spechatch mcp --transport streamable-http --host 127.0.0.1 --port 8788
```

**Archivos relevantes:**

- `~/.gemini/config/mcp_config.json` — Configuración global del servidor MCP de Antigravity.

**Códigos de salida:** `0` El servidor MCP finalizó limpiamente. · `1` El extra opcional [mcp] no está instalado o falló la configuración.

**Véase también:** [`spechatch agents`](#spechatch-agents), [`spechatch context`](#spechatch-context), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch new`

Genera una nueva especificación (spec, epic, bugfix, hotfix, brainstorm, nice-to-have o code-review) usando contadores configurados, configuración regional BCP 47 activa, sobrescrituras opcionales de .spechatch/templates/ e identificador predeterminado SPECHATCH_AUTHOR. Asigna IDs secuenciales en local por defecto, de forma atómica mediante el Incubator con --remote o IDs sin colisiones DRAFT-* con --offline.

```bash
spechatch new <kind> <title> [--epic EPIC] [--depends-on DEPENDS_ON] [--version SPEC_VERSION] [--author AUTHOR] [--offline] [--remote] [--local] [--id ID] [--no-hooks]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `kind` | Tipo de especificación (p. ej., spec, epic, bugfix, hotfix, brainstorm). |
| `title` | Título legible por humanos de la especificación. |
| `--epic` `EPIC` | ID de la épica propietaria (p. ej., E-0001). |
| `--depends-on` `DEPENDS_ON` | IDs de especificaciones upstream separados por comas. |
| `--version` `SPEC_VERSION` | Versión SemVer objetivo o publicada (p. ej., 0.4.1). |
| `--author` `AUTHOR` | Identificador de autor (por defecto SPECHATCH_AUTHOR si está configurado). |
| `--offline` | Asigna un ID sin colisiones DRAFT-YYYYMMDD-<slug> sin avanzar los contadores. |
| `--remote` | Asigna el ID de especificación de forma atómica desde el servidor incubator configurado. |
| `--local` | Fuerza la creación solo local incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--id` `ID` | Sobrescritura explícita del ID de especificación. |
| `--no-hooks` | Omite los hooks before-spec y after-spec configurados. |

**Ejemplos:**

```bash
# Genera una especificación multiarchivo (specification.md, plan.md, tasks.md) con el siguiente ID local.
spechatch new spec "OAuth2 PKCE Login"

# Asigna un ID secuencial atómico BUG-* desde el Incubator e inserta o actualiza de inmediato.
spechatch new bugfix "Fix null pointer in parser" --remote

# Crea una especificación sin conexión en español DRAFT-* para reconciliarla luego con 'spechatch sync'.
spechatch --lang es-ES new spec "Pagos con Tarjeta" --offline
```

**Archivos relevantes:**

- `specs/` — Directorio predeterminado para especificaciones generadas.
- `.spechatch/templates/` — Sobrescrituras locales opcionales de plantillas Markdown del proyecto.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch sync`](#spechatch-sync), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test)

---

## `spechatch ping`

Alias conciso de 'spechatch healthcheck'. Comprueba el servidor Incubator en ejecución y su base de datos subyacente (SELECT 1) en SPECHATCH_URL, o hace ping directamente a SPECHATCH_DATABASE_URL cuando se pasa --db.

```bash
spechatch ping [--db] [--timeout TIMEOUT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--db` | Hace ping directamente a SPECHATCH_DATABASE_URL (SELECT 1) sin requerir un servidor en ejecución. |
| `--timeout` `TIMEOUT` | Tiempo límite de petición HTTP en segundos (predeterminado: 15.0 para despertares de BD con escalado a cero). |
| `--json` | Imprime los resultados del healthcheck en JSON legible por máquina. |

**Ejemplos:**

```bash
# Comprueba la salud HTTP + base de datos del Incubator y muestra la latencia de ida y vuelta.
spechatch ping

# Despierta y verifica una base de datos con escalado a cero (p. ej., Neon) directamente sin servidor.
spechatch ping --db
```

**Códigos de salida:** `0` El destino respondió correctamente. · `1` Destino inaccesible, degradado o falta el extra [incubator] para --db.

**Véase también:** [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch serve`](#spechatch-serve)

---

## `spechatch promote`

Promueve una especificación de ideación ('brainstorm' BS-* o 'nice-to-have' NTH-*) a una 'spec' o 'epic' ejecutable completa conservando el documento fuente y la pista de auditoría íntegra. Añade enlaces cruzados promoted_from/promoted_to, agrega una referencia Origin a la nueva especificación, marca la especificación fuente como completa y sincroniza specs/ROADMAP.md (más asignación de ID e inserción/actualización opcional en Incubator con --remote).

```bash
spechatch promote <spec_id> [--to {spec|epic}] [--title TITLE] [--epic EPIC] [--depends-on DEPENDS_ON] [--version SPEC_VERSION] [--author AUTHOR] [--remote] [--local] [--id ID] [--force] [--no-hooks]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `spec_id` | ID de la especificación fuente brainstorm o nice-to-have (p. ej., BS-0001, NTH-0001). |
| `--to` `spec`/`epic` | Tipo de especificación destino: spec (predeterminado) o epic. |
| `--title` `TITLE` | Sobrescritura opcional de título para la especificación promovida (por defecto el título fuente). |
| `--epic` `EPIC` | ID de la épica propietaria (p. ej., E-0001). |
| `--depends-on` `DEPENDS_ON` | IDs de especificaciones upstream separados por comas. |
| `--version` `SPEC_VERSION` | Versión SemVer objetivo (p. ej., 0.27.0). |
| `--author` `AUTHOR` | Identificador de autor (por defecto SPECHATCH_AUTHOR o autores fuente). |
| `--remote` | Asigna de forma atómica el ID destino desde el incubator e inserta/actualiza ambas especificaciones. |
| `--local` | Fuerza la promoción solo local incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--id` `ID` | Sobrescritura explícita del ID de especificación destino. |
| `--force` | Permite volver a promover una especificación que ya tiene promoted_to establecido. |
| `--no-hooks` | Omite los hooks after-spec configurados. |

**Ejemplos:**

```bash
# Promueve el brainstorm BS-0001 a una especificación multiartefacto completa y sincroniza ROADMAP.md.
spechatch promote BS-0001 --version 0.27.0

# Promueve el nice-to-have NTH-0002 a una épica con asignación remota atómica de ID.
spechatch promote NTH-0002 --to epic --remote

# Vuelve a promover BS-0001 con un título personalizado aunque ya hubiera sido promovido.
spechatch promote BS-0001 --title "Optional Agent Packs Phase A" --force
```

**Códigos de salida:** `0` Especificación fuente promovida y ROADMAP.md sincronizado. · `1` Especificación no encontrada, tipo no promovible, ya promovida sin --force o error remoto.

**Véase también:** [`spechatch new`](#spechatch-new), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify)

---

## `spechatch resolve`

Resuelve de forma determinista conflictos SDD posteriores a un merge en repositorios independientes o multirrama: renumera IDs de especificaciones duplicados (manteniendo la más antigua o la especificada en --keep), regenera specs/ROADMAP.md en conflicto e informa de cualquier archivo de especificación que contenga marcadores de conflicto Git de texto sin resolver sin tocarlos.

```bash
spechatch resolve [--dry-run] [--keep PATH] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dry-run` | Previsualiza la renumeración planificada y la regeneración del roadmap sin escribir archivos. |
| `--keep` `PATH` | Ruta de especificación que debe conservar su ID original al resolver un duplicado (repetible). |
| `--json` | Emite un informe de resolución JSON legible por máquina. |

**Ejemplos:**

```bash
# Previsualiza la renumeración de IDs duplicados y la regeneración del roadmap planificadas.
spechatch resolve --dry-run

# Resuelve el ID duplicado 000005 manteniendo specs/000005-search en 000005.
spechatch resolve --keep specs/000005-search
```

**Archivos relevantes:**

- `specs/ROADMAP.md` — Regenerado limpiamente cuando tiene conflictos o derivas.

**Códigos de salida:** `0` El repositorio está limpio o todos los conflictos de IDs duplicados y roadmap se resolvieron. · `1` Quedan marcadores de conflicto Git de texto sin resolver en archivos de especificaciones o error de configuración.

**Véase también:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch sync`](#spechatch-sync)

---

## `spechatch revalidate`

Actualiza los `upstream_hashes` registrados en el frontmatter YAML de las specs dependientes tras revisar cambios en specs anteriores declaradas en `depends_on:`. Limpia los avisos `needs_revalidation` en `spechatch verify`, `spechatch_context`, `specs/ROADMAP.md` y el Live Spec Board sin modificar ramas no relacionadas.

```bash
spechatch revalidate [SPEC_ID] [--all-stale] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | ID(s) de spec a revalidar (p. ej., `000042`). |
| `--all-stale` | Revalida todas las specs actualmente marcadas como pendientes de revalidación. |
| `--json` | Muestra los IDs revalidados y hashes actualizados en JSON. |

**Ejemplos:**

```bash
# Actualiza upstream_hashes en la spec 000042 y sincroniza specs/ROADMAP.md.
spechatch revalidate 000042

# Revalida todas las specs obsoletas e imprime un resumen JSON.
spechatch revalidate --all-stale --json
```

**Archivos relevantes:**

- `specs/**/specification.md` — Frontmatter YAML de specs dependientes (`upstream_hashes`).

**Códigos de salida:** `0` Revalidación completada con éxito. · `1` ID de spec desconocido o frontmatter inválido.

**Ver también:** [`spechatch revise`](#spechatch-revise), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch revise`

Abre una nueva revisión de especificación viva (rev + 1) con un Change Delta estructurado (Added / Modified / Removed) en el Incubator, añade la sección Change Delta al archivo Markdown local de la especificación (salvo --no-local-delta) y reabre una especificación 'done' a 'in_progress'.

```bash
spechatch revise <spec_id> [--summary SUMMARY] [--added ADDED] [--modified MODIFIED] [--removed REMOVED] [--no-local-delta]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `spec_id` | ID de especificación a revisar. |
| `--summary` `SUMMARY` | *(obligatorio)* Resumen de la revisión. |
| `--added` `ADDED` | Requisito añadido. |
| `--modified` `MODIFIED` | Requisito modificado. |
| `--removed` `REMOVED` | Requisito eliminado. |
| `--no-local-delta` | No añade la sección Change Delta al archivo markdown local. |

**Ejemplos:**

```bash
# Registra el delta de revisión en el Incubator y lo añade a la especificación 000012.
spechatch revise 000012 --summary "Add rate limiting" --added "100 req/min limit"

# Registra la revisión en el Incubator sin editar el Markdown local.
spechatch revise 000012 --summary "Clarify retry policy" --modified "Exponential backoff" --no-local-delta
```

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch approve`](#spechatch-approve), [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch retro`

Genera un informe de retrospectiva determinista y offline-first para sprints, lanzamientos o épicas (Markdown, JSON o texto plano) a partir de los datos locales del ciclo de vida SDD: métricas de entrega y ratio de defectos, focos de fricción (bloqueos del bucle de reparación, revisiones `Change Delta` post-merge, specs bloqueadas/obsoletas), memoria `DEC-*`/`LL-*` y defectos sin lecciones aprendidas.

```bash
spechatch retro [--since SINCE] [--from DATE_FROM] [--to DATE_TO] [--epic EPIC] [--format {markdown|json|text}] [--output OUTPUT] [--config CONFIG]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--since` `SINCE` | Ventana relativa (ej. `7d`, `2w`, `1m`). Mutuamente excluyente con `--from`. |
| `--from` `DATE_FROM` | Fecha inicial (`YYYY-MM-DD`, incluida). |
| `--to` `DATE_TO` | Fecha final (`YYYY-MM-DD`, incluida). |
| `--epic` `EPIC` | Filtra la retrospectiva a un solo ID de épica (ej. `E-0009`). |
| `--format` `markdown`/`json`/`text` | Formato de salida: `markdown` (por defecto), `json` o `text`. |
| `-o`, `--output` `OUTPUT` | Escribe el informe en un archivo en lugar de stdout. |
| `--config` `CONFIG` | Ruta a `spechatch.project.yml`. |

**Ejemplos:**

```bash
# Genera una retrospectiva en Markdown de los últimos 14 días.
spechatch retro --since 14d

# Emite una retrospectiva en JSON para la épica E-0009.
spechatch retro --epic E-0009 --format json

# Guarda la retrospectiva mensual en reports/retro.md.
spechatch retro --since 1m -o reports/retro.md
```

**Códigos de salida:** `0` Informe generado correctamente. · `1` Error de configuración o argumentos de fecha/filtro inválidos.

**Ver también:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch decisions`](#spechatch-decisions), [`spechatch changelog`](#spechatch-changelog)

---

## `spechatch roadmap`

Renderiza o compara de forma determinista paths.roadmap_file (por defecto specs/ROADMAP.md) agrupado por tipo de especificación (Epics, Specs, Bugfixes, Hotfixes, etc.) en la configuración regional BCP 47 activa. Pasa --remote en 'roadmap sync' para insertar/actualizar también todas las especificaciones locales en la base de datos del Incubator, y combínalo con --prune (maintainer+) para eliminar filas huérfanas del registro remoto y reconciliar los contadores por tipo del Incubator con Git.

```bash
spechatch roadmap <diff|sync>
```

### `spechatch roadmap diff`

Comprueba si existe deriva entre las especificaciones en disco y el archivo de roadmap.

```bash
spechatch roadmap diff
```

### `spechatch roadmap summarize`

Genera un informe resumen orientado a la audiencia con las especificaciones implementadas y activas.

```bash
spechatch roadmap summarize [--audience {engineering|stakeholders}] [--format {markdown|html|json|text|csv}] [--from YYYY-MM-DD] [--since DURATION] [--to YYYY-MM-DD] [--status STATUS] [--epic EPIC_ID] [--sort {newest|oldest}] [--mode {chronological|grouped}] [--output PATH] [--notify] [--webhook WEBHOOK_ID] [--webhook-url URL] [--webhook-format {json|slack|discord|teams}] [--webhook-secret SECRET]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--audience` `engineering`/`stakeholders` | Audiencia objetivo: `engineering` (predeterminado) o `stakeholders`. |
| `--format` `markdown`/`html`/`json`/`text`/`csv` | Formato de salida: `markdown` (predeterminado), `html`, `json`, `text` o `csv`. |
| `--from` `YYYY-MM-DD` | Fecha inicial inclusiva (`YYYY-MM-DD`) según fecha de actualización/creación. |
| `--since` `DURATION` | Ventana inicial relativa (p. ej. `7d`, `2w`, `1m`); mutuamente excluyente con `--from`. |
| `--to` `YYYY-MM-DD` | Fecha final inclusiva (`YYYY-MM-DD`) según fecha de actualización/creación. |
| `--status` `STATUS` | Filtra por estado (repetible o separado por comas, p. ej. `--status done`). |
| `--epic` `EPIC_ID` | Filtra el informe a una épica específica y sus specs hijas (p. ej. `E-0003`). |
| `--sort` `newest`/`oldest` | Ordena specs y destacados de webhook por fecha/ID: `newest` u `oldest` (webhooks usan `newest` por defecto). |
| `--mode` `chronological`/`grouped` | Diseño de destacados en webhook: `chronological` (predeterminado, lista cronológica única) o `grouped` (Shipped Epics + Recent Highlights). |
| `-o`, `--output` `PATH` | Escribe el informe en `PATH` en lugar de stdout. |
| `--notify` | Envía un evento `roadmap.summarized` a los webhooks del Incubator coincidentes. |
| `--webhook` `WEBHOOK_ID` | Apunta a un único webhook registrado en el Incubator (requiere `--notify`; evita difusión a `*`). |
| `--webhook-url` `URL` | Envío independiente Git-only: hace POST directo del resumen a una URL webhook (sin Incubator). |
| `--webhook-format` `json`/`slack`/`discord`/`teams` | Formato de payload para envío independiente `--webhook-url` (predeterminado: `json`). |
| `--webhook-secret` `SECRET` | Secreto opcional para firma HMAC-SHA256 (`X-SpecHatch-Signature-256`) con `--webhook-url`. |

### `spechatch roadmap sync`

Escribe el archivo de roadmap de forma determinista.

```bash
spechatch roadmap sync [--dry-run] [--remote] [--local] [--prune] [--changelog] [--no-changelog]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dry-run` | Previsualiza el diff del roadmap sin escribir en disco. |
| `--remote` | También inserta/actualiza todas las especificaciones locales en el registro de base de datos del incubator. |
| `--local` | Actualiza solo el ROADMAP.md local, incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--prune` | Elimina filas huérfanas de especificaciones en el Incubator y reconcilia SpecCounters para coincidir con Git (requiere --remote o auto-sync). |
| `--changelog` | Regenera también paths.changelog_file a partir de las especificaciones completadas (sobrescribe changelog.auto_sync). |
| `--no-changelog` | Omite la regeneración automática de CHANGELOG.md incluso cuando changelog.auto_sync es true. |

**Ejemplos:**

```bash
# Actualiza specs/ROADMAP.md de forma determinista a partir de todas las especificaciones en disco.
spechatch roadmap sync

# Actualiza specs/ROADMAP.md e inserta/actualiza los metadatos de cada especificación en el Incubator.
spechatch roadmap sync --remote

# Previsualiza filas huérfanas del registro del Incubator y reinicios de contadores sin modificar el estado remoto.
spechatch roadmap sync --remote --prune --dry-run

# Inserta/actualiza especificaciones locales, elimina filas remotas huérfanas y reconcilia los contadores del Incubator.
spechatch roadmap sync --remote --prune

# Sale con 0 si specs/ROADMAP.md coincide con el disco, o imprime un diff unificado y sale con 1.
spechatch roadmap diff

# Envía un evento roadmap.summarized a los webhooks del Incubator coincidentes (o pasa --webhook ID para uno solo).
spechatch roadmap summarize --since 7d --audience stakeholders --notify

# Envío independiente Git-only: hace POST directo de una Adaptive Card de Teams sin servidor Incubator.
spechatch roadmap summarize --since 7d --audience stakeholders --webhook-url https://hooks.example.com --webhook-format teams
```

**Archivos relevantes:**

- `specs/ROADMAP.md` — Tabla de roadmap generada de forma determinista.

**Códigos de salida:** `0` Roadmap sincronizado o ya actualizado. · `1` Deriva de roadmap detectada ('diff') o fallo en la sincronización con Incubator.

**Véase también:** [`spechatch new`](#spechatch-new), [`spechatch verify`](#spechatch-verify), [`spechatch bootstrap`](#spechatch-bootstrap)

---

## `spechatch rules`

Lista o sincroniza paquetes de reglas SDD integrados (spechatch-core, gitflow, quality-gate, release), reglas de puntos de entrada de comandos canónicos, espejos Cursor .cursor/rules/*.mdc, Claude Code CLAUDE.md y Codex AGENTS.md.

```bash
spechatch rules <add|catalog|list|remove|sync>
```

### `spechatch rules add`

Habilita una o más reglas integradas en spechatch.project.yml.

```bash
spechatch rules add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `NAME` | Nombre(s) de habilidad o paquete de reglas a habilitar. |
| `--sync` | Renderiza y sincroniza de inmediato los archivos recién habilitados. |
| `--global` | Instala skills integradas en los directorios globales de usuario del IDE (sin requerir `spechatch.project.yml`). |
| `--ide` `CSV` | Destinos IDE globales para `--global`: `auto`, `all`, o lista separada por comas `antigravity,claude,cursor,codex` (predeterminado: `auto`). |
| `--target-dir` `PATH` | Directorio de destino explícito para la instalación global con `--global`. |
| `--force` | Sobrescribe archivos existentes no gestionados al usar `--global`. |
| `--dry-run` | Previsualiza las instalaciones globales planificadas sin escribir archivos. |

### `spechatch rules catalog`

Explora las reglas integradas disponibles por nivel.

```bash
spechatch rules catalog [--tier {core|methodology|tooling|custom}]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtro opcional por nivel (core, methodology, tooling o custom). |

### `spechatch rules list`

Muestra el estado de sincronización de las reglas configuradas.

```bash
spechatch rules list
```

### `spechatch rules remove`

Deshabilita una o más reglas integradas en spechatch.project.yml.

```bash
spechatch rules remove <NAME...>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `NAME` | Nombre(s) de habilidad o paquete de reglas a deshabilitar. |

### `spechatch rules sync`

Renderiza y sincroniza las reglas configuradas.

```bash
spechatch rules sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dry-run` | Muestra las acciones planificadas sin modificar ningún archivo. |
| `--diff` | Muestra diffs unificados sin modificar ningún archivo. |
| `--force` | Sobrescribe archivos no gestionados existentes. |
| `--targets` `TARGETS` | Sobrescritura opcional de destinos de IDE separados por comas cuando agents.compiler.enabled es true (p. ej., cursor,claude). |

**Ejemplos:**

```bash
# Muestra el estado de sincronización de todos los destinos de reglas configurados.
spechatch rules list

# Previsualiza creaciones, actualizaciones de reglas y eliminaciones de Cursor planificadas sin escribir.
spechatch rules sync --dry-run
```

**Archivos relevantes:**

- `.agents/rules/` — Archivos de reglas de Antigravity.
- `.cursor/rules/` — Reglas .mdc reflejadas de Cursor.

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch skills`](#spechatch-skills), [`spechatch agents`](#spechatch-agents)

---

## `spechatch sandbox`

Compila la política `sandbox:` canónica declarada en `spechatch.project.yml` en archivos nativos deterministas y sin tokens de sandbox e ignore para Claude Code (`.claude/settings.json`), Cursor (`.cursor/sandbox.json`), OpenAI Codex CLI (`.codex/config.toml`), JetBrains / IntelliJ (`.aiignore` y `--global` opcional `~/.junie/allowlist.json`) y VS Code (`.vscode/settings.json`). Soporta vistas previas `--dry-run`, detección de derivas `--check` y `sandbox targets`.

```bash
spechatch sandbox <compile|sync|targets>
```

### `spechatch sandbox compile`

Compila la política `sandbox:` desde `spechatch.project.yml` a las configuraciones de IDE.

```bash
spechatch sandbox compile [--target TARGET] [--dry-run] [--check] [--global] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--target` `TARGET` | Destino(s) IDE a compilar (repetible: claude-code, cursor, codex, jetbrains, vscode). |
| `--dry-run` | Muestra diffs unificados sin escribir archivos. |
| `--check` | Sale con 1 si algún archivo sandbox compilado tiene deriva (sin escrituras). |
| `--global` | Combina también archivos globales opcionales (p. ej. `~/.junie/allowlist.json` para jetbrains). |
| `--json` | Emite salida JSON legible por máquinas. |

### `spechatch sandbox sync`

Alias de `sandbox compile`.

### `spechatch sandbox targets`

Lista los destinos sandbox IDE soportados y el soporte de capacidades.

```bash
spechatch sandbox targets [--json]
```

**Ejemplos:**

```bash
spechatch sandbox targets
spechatch sandbox compile --dry-run
spechatch sandbox compile
spechatch sandbox compile --check
spechatch sandbox compile --target jetbrains --global
```

---

## `spechatch search`

Búsqueda local de texto completo, determinista y sin dependencias en todas las especificaciones del proyecto (`specification.md`, `plan.md`, `tasks.md`, `EPIC.md`, bugfixes, hotfixes, brainstorms, nice-to-haves) y decisiones arquitectónicas `DEC-*` (incluyendo elección, justificación, alternativas descartadas y globs de alcance). Usa BM25 ponderado por campo con impulsos para IDs exactos y frases, deduplicando especificaciones multiarchivo a un único mejor resultado por registro.

```bash
spechatch search <query...> [--kind KIND] [--status STATUS] [--epic EPIC] [--section SECTION] [--limit LIMIT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `query` | Palabras clave, frases o IDs a buscar en las especificaciones y decisiones locales. |
| `--kind` `KIND` | Filtra por tipo (repetible o separado por comas, p. ej. `spec,decision,bugfix`). |
| `--status` `STATUS` | Filtra por estado (repetible o separado por comas, p. ej. `draft,done,active`). |
| `--epic` `EPIC` | Filtra resultados a un ID de épica padre específico (p. ej. `E-0004`). |
| `--section` `SECTION` | Filtra coincidencias a encabezados que contengan este texto (p. ej. `'Acceptance Criteria'`). |
| `--limit` `LIMIT` | Número máximo de coincidencias ordenadas a devolver (1–50, predeterminado: 10). |
| `--json` | Emite salida JSON legible por máquina. |

**Ejemplos:**

```bash
# Busca en todas las especificaciones y decisiones locales e imprime fragmentos ordenados con ubicación de archivo.
spechatch search "webhook digest"

# Busca solo en decisiones arquitectónicas DEC-* (incluidas alternativas descartadas).
spechatch search "sqlite" --kind decision

# Filtra coincidencias por épica y estado y emite salida JSON estructurada.
spechatch search "sandbox" --epic E-0007 --status done --json

# Busca solo dentro de secciones Acceptance Criteria, limitado a 5 resultados.
spechatch search "timeout" --section "Acceptance Criteria" --limit 5
```

**Archivos relevantes:**

- `specs/` — Especificaciones locales y registros de un solo archivo indexados bajo demanda.
- `specs/decisions/` — Archivos independientes de decisiones arquitectónicas `DEC-*` indexados bajo demanda.

**Códigos de salida:** `0` Búsqueda completada correctamente (con cero o más coincidencias). · `1` Consulta vacía, `--limit` o `--kind` no válidos, o falta `spechatch.project.yml`.

**Véase también:** [`spechatch ask`](#spechatch-ask), [`spechatch understand`](#spechatch-understand), [`spechatch decisions`](#spechatch-decisions), [`spechatch status`](#spechatch-status)

---

## `spechatch secret`

Gestiona la configuración y secretos SPECHATCH_* locales (.spechatch/.env) y globales de usuario (~/.config/spechatch/.env) con permisos chmod 0600, protecciones automáticas de .gitignore, aislamiento por secret_prefix de proyecto y recorte automático de espacios en blanco externos al escribir.

```bash
spechatch secret <delete|edit|get|list|put>
```

### `spechatch secret delete`

Elimina una clave secreta del almacén.

```bash
spechatch secret delete <key> [--local] [--shared]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Nombre de la clave secreta a eliminar. |
| `--local` | Elimina del archivo local .spechatch/.env del repositorio en lugar de ~/.config/spechatch/.env. |
| `--shared` | Elimina la variable compartida sin prefijo SPECHATCH_<KEY> en lugar de usar secret_prefix. |

### `spechatch secret edit`

Actualiza una clave secreta existente (falla si no existe).

```bash
spechatch secret edit <key> [value] [--local] [--shared]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Nombre de la clave secreta (p. ej., API_KEY o SPECHATCH_API_KEY). |
| `value` | Valor del secreto (omitir para solicitarlo interactivamente). |
| `--local` | Almacena en .spechatch/.env local del repositorio en lugar de ~/.config/spechatch/.env. |
| `--shared` | Almacena como SPECHATCH_<KEY> compartido sin prefijo en lugar de usar secret_prefix. |

### `spechatch secret get`

Muestra un secreto almacenado (enmascarado por defecto).

```bash
spechatch secret get <key> [--local] [--global] [--shared] [--reveal]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Nombre de la clave secreta. |
| `--local` | Lee solo el almacén local del repositorio. |
| `--global` | Lee solo el almacén global de usuario. |
| `--shared` | Lee el valor compartido sin prefijo SPECHATCH_<KEY> en lugar de usar secret_prefix. |
| `--reveal` | Imprime el valor en texto plano. |

### `spechatch secret list`

Lista los secretos almacenados (enmascarados por defecto).

```bash
spechatch secret list [--local] [--global] [--reveal]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--local` | Lista solo el almacén local del repositorio. |
| `--global` | Lista solo el almacén global de usuario. |
| `--reveal` | Imprime los valores en texto plano. |

### `spechatch secret put`

Crea o actualiza una clave secreta (solicita de forma segura si se omite el valor).

```bash
spechatch secret put <key> [value] [--local] [--shared]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `key` | Nombre de la clave secreta (p. ej., API_KEY o SPECHATCH_API_KEY). |
| `value` | Valor del secreto (omitir para solicitarlo interactivamente). |
| `--local` | Almacena en .spechatch/.env local del repositorio en lugar de ~/.config/spechatch/.env. |
| `--shared` | Almacena como SPECHATCH_<KEY> compartido sin prefijo en lugar de usar secret_prefix. |

**Ejemplos:**

```bash
# Solicita de forma segura (enmascarado) y guarda SPECHATCH_<PREFIX>_API_KEY en ~/.config/spechatch/.env.
spechatch secret put API_KEY

# Almacena SPECHATCH_INCUBATOR_AUTO_SYNC=true local al repositorio en .spechatch/.env.
spechatch secret put INCUBATOR_AUTO_SYNC true --local

# Muestra todos los secretos globales y locales almacenados con valores enmascarados (pasa --reveal para texto plano).
spechatch secret list
```

**Archivos relevantes:**

- `~/.config/spechatch/.env` — Almacén global de secretos del usuario (chmod 0600).
- `.spechatch/.env` — Almacén local de secretos del repositorio (ignorado automáticamente en git, chmod 0600).

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch admin`](#spechatch-admin), [`spechatch serve`](#spechatch-serve), [`spechatch healthcheck`](#spechatch-healthcheck)

---

## `spechatch security`

Ejecuta auditorías de seguridad integradas de Capa 1 para SDD y agentes de IA (`security audit`) y escáneres de seguridad externos configurados por el proyecto de Capa 2 (`security scan`) declarados bajo `security.scanners` en spechatch.project.yml. Soporta exportación unificada a JSON y SARIF 2.1.0 para GitHub Code Scanning.

```bash
spechatch security <audit|scan>
```

### `spechatch security audit`

Escanea especificaciones, reglas de IA, configuración del espacio de trabajo y flujos de CI en busca de riesgos de seguridad.

```bash
spechatch security audit [--category {all|secrets|ai-rules|workspace|ci}] [--fail-on {critical|high|medium|low}] [--json] [--sarif] [--output PATH]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--category` `all`/`secrets`/`ai-rules`/`workspace`/`ci` | Categoría de auditoría a ejecutar (predeterminado: all). |
| `--fail-on` `critical`/`high`/`medium`/`low` | Severidad mínima que provoca un código de salida distinto de cero (predeterminado: high). |
| `--json` | Emite un informe de auditoría de seguridad en JSON legible por máquina. |
| `--sarif` | Emite un informe SARIF 2.1.0 para GitHub Code Scanning. |
| `-o`, `--output` `PATH` | Escribe la salida JSON o SARIF en PATH en lugar de stdout. |

### `spechatch security scan`

Ejecuta los escáneres de seguridad externos configurados en spechatch.project.yml.

```bash
spechatch security scan [--scanner NAME] [--include-audit] [--fail-on {critical|high|medium|low}] [--allow-missing] [--json] [--sarif] [--output PATH]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--scanner` `NAME` | Ejecuta solo el/los escáner(es) configurado(s) con ese nombre (repetible). |
| `--include-audit` | Combina los hallazgos de la auditoría integrada de Capa 1 `security audit` en el informe de escaneo. |
| `--fail-on` `critical`/`high`/`medium`/`low` | Sobrescribe el umbral de severidad `security.fail_on` (predeterminado: valor de configuración o high). |
| `--allow-missing` | No falla la ejecución cuando el binario de un escáner configurado no está instalado. |
| `--json` | Emite un informe de escaneo de seguridad en JSON legible por máquina. |
| `--sarif` | Emite un informe SARIF 2.1.0 para GitHub Code Scanning. |
| `-o`, `--output` `PATH` | Escribe la salida JSON o SARIF en PATH en lugar de stdout. |

**Ejemplos:**

```bash
# Ejecuta las cuatro categorías de auditoría de seguridad integradas y falla ante hallazgos high o critical.
spechatch security audit

# Audita .agents/, .cursor/, CLAUDE.md, AGENTS.md y specs/ en busca de Unicode oculto o curl|sh.
spechatch security audit --category ai-rules --fail-on medium

# Ejecuta los escáneres externos configurados + auditoría de Capa 1 y exporta un informe SARIF 2.1.0.
spechatch security scan --include-audit --sarif -o security.sarif

# Ejecuta un solo escáner configurado y emite hallazgos normalizados en JSON.
spechatch security scan --scanner pip-audit --json
```

**Archivos relevantes:**

- `spechatch.project.yml` — Comprobado en busca de secretos en texto plano y contiene la configuración `security.scanners`.
- `.github/workflows/*.yml` — Comprobado en busca de acciones sin fijar y permisos write-all.
- `.agents/, .cursor/, specs/` — Comprobado en busca de Unicode oculto y tuberías de shell inseguras.

**Códigos de salida:** `0` Ningún hallazgo igual o superior al umbral de severidad --fail-on configurado. · `1` Hallazgos iguales o superiores a --fail-on, binario de escáner faltante o error de configuración.

**Véase también:** [`spechatch secret`](#spechatch-secret), [`spechatch verify`](#spechatch-verify), [`spechatch doctor`](#spechatch-doctor), [`spechatch ci`](#spechatch-ci)

---

## `spechatch serve`

Inicia el servidor Incubator sin estado basado en FastAPI + SQLModel (requiere el extra opcional `[incubator]`). Ejecuta migraciones Alembic automáticamente al arrancar contra PostgreSQL/Neon, MySQL/MariaDB o SQLite local. La autenticación Bearer con clave API y RBAC están habilitados de forma predeterminada (`SPECHATCH_AUTH_ENABLED=true`); pasa `--auth` para sobrescribir explícitamente `SPECHATCH_AUTH_ENABLED=false`, o pasa `--allow-insecure-open-mode` para desarrollo local individual sin autenticación. Rechaza enlaces fuera de loopback en modo abierto salvo que se especifique `--allow-insecure-open-mode`.

```bash
spechatch serve [--host HOST] [--port PORT] [--reload] [--auth] [--allow-insecure-open-mode]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--host` `HOST` | Host de enlace (predeterminado 127.0.0.1). |
| `--port` `PORT` | Puerto de enlace (predeterminado 8787). |
| `--reload` | Habilita la recarga automática para desarrollo. |
| `--auth` | Exige autenticación Bearer con clave API y RBAC (predeterminado; sobrescribe `SPECHATCH_AUTH_ENABLED=false`). |
| `--allow-insecure-open-mode` | Inicia en modo abierto de superusuario sin autenticación (establece `SPECHATCH_AUTH_ENABLED=false`; solo desarrollo local). |

**Ejemplos:**

```bash
# Inicia el servidor Incubator autenticado en 127.0.0.1:8787 (autenticación habilitada por defecto).
spechatch serve

# Enlaza en todas las interfaces para Docker o acceso en red compartida con autenticación activa.
spechatch serve --host 0.0.0.0 --port 8787

# Inicia en modo abierto local sin autenticación (muestra una advertencia; solo desarrollo local).
spechatch serve --allow-insecure-open-mode
```

**Códigos de salida:** `0` El servidor se detuvo limpiamente. · `1` Falta el extra [incubator], enlace inseguro fuera de loopback rechazado o error al arrancar.

**Véase también:** [`spechatch admin`](#spechatch-admin), [`spechatch healthcheck`](#spechatch-healthcheck), [`spechatch bootstrap`](#spechatch-bootstrap)

---

## `spechatch setup`

Grupo de comandos de incorporación guiada 0-to-hero para repositorios. Ejecutar `spechatch setup` o `spechatch setup wizard` orquesta el escaneo del repositorio, `spechatch.project.yml`, `specs/constitution.md`, Architecture Blueprint opcional, sincronización de IDEs / Universal Agent Compiler, paquetes opcionales, hooks de Git, configuración MCP, secretos de Incubator opcionales y diagnóstico `spechatch doctor`.

```bash
spechatch setup [--defaults] [--dry-run] <self-update|summarize|wizard>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `-y`, `--yes`, `--defaults` | Ejecuta en modo no interactivo usando los valores detectados. |
| `--dry-run` | Previsualiza acciones sin crear ni modificar archivos. |

### `spechatch setup self-update`

Comprueba en PyPI si existe una nueva versión de `spechatch` y actualiza la CLI instalada de forma segura (`--dry-run`, `-y`/`--yes`, `--check`, `--json`).

### `spechatch setup summarize`

Imprime un resumen de solo lectura y sin secretos de la configuración de SpecHatch (`--format text|markdown|json`, `-o`/`--output PATH`, `--profile full|core`).

### `spechatch setup wizard`

Inicia el asistente interactivo de 7 pasos (predeterminado al ejecutar `spechatch setup`).

---

## `spechatch skills`

Lista o sincroniza las habilidades de agente SDD integradas (spechatch-driven-development, spechatch-context, spechatch-sync-cursor) en .agents/skills/ (Antigravity) y .claude/skills/ (cuando 'claude' está habilitado en agents.targets).

```bash
spechatch skills <add|catalog|list|remove|sync>
```

### `spechatch skills add`

Habilita una o más habilidades integradas en spechatch.project.yml.

```bash
spechatch skills add <NAME...> [--sync] [--global] [--ide CSV] [--target-dir PATH] [--force] [--dry-run]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `NAME` | Nombre(s) de habilidad o paquete de reglas a habilitar. |
| `--sync` | Renderiza y sincroniza de inmediato los archivos recién habilitados. |
| `--global` | Instala skills integradas en los directorios globales de usuario del IDE (sin requerir `spechatch.project.yml`). |
| `--ide` `CSV` | Destinos IDE globales para `--global`: `auto`, `all`, o lista separada por comas `antigravity,claude,cursor,codex` (predeterminado: `auto`). |
| `--target-dir` `PATH` | Directorio de destino explícito para la instalación global con `--global`. |
| `--force` | Sobrescribe archivos existentes no gestionados al usar `--global`. |
| `--dry-run` | Previsualiza las instalaciones globales planificadas sin escribir archivos. |

### `spechatch skills catalog`

Explora las habilidades integradas disponibles por nivel.

```bash
spechatch skills catalog [--tier {core|methodology|tooling|custom}]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--tier` `core`/`methodology`/`tooling`/`custom` | Filtro opcional por nivel (core, methodology, tooling o custom). |

### `spechatch skills list`

Muestra el estado de sincronización de las habilidades configuradas.

```bash
spechatch skills list
```

### `spechatch skills remove`

Deshabilita una o más habilidades integradas en spechatch.project.yml.

```bash
spechatch skills remove <NAME...>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `NAME` | Nombre(s) de habilidad o paquete de reglas a deshabilitar. |

### `spechatch skills sync`

Renderiza y sincroniza las habilidades configuradas.

```bash
spechatch skills sync [--dry-run] [--diff] [--force] [--targets TARGETS]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--dry-run` | Muestra las acciones planificadas sin modificar ningún archivo. |
| `--diff` | Muestra diffs unificados sin modificar ningún archivo. |
| `--force` | Sobrescribe archivos no gestionados existentes. |
| `--targets` `TARGETS` | Sobrescritura opcional de destinos de IDE separados por comas cuando agents.compiler.enabled es true (p. ej., cursor,claude). |

**Ejemplos:**

```bash
# Muestra el estado de sincronización de las habilidades SDD configuradas.
spechatch skills list

# Muestra diffs unificados para actualizaciones de habilidades sin modificar archivos.
spechatch skills sync --diff
```

**Archivos relevantes:**

- `.agents/skills/` — Directorios de habilidades SDD de Antigravity.
- `.claude/skills/` — Directorios de habilidades SDD de Claude Code (cuando el destino 'claude' está habilitado).

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch rules`](#spechatch-rules), [`spechatch agents`](#spechatch-agents)

---

## `spechatch status`

Muestra un panel matutino local-first para tu repositorio: versión del proyecto, rama Git, modo de aplicación, barra de progreso global de specs, salud de roadmap y compilador de agentes, specs activas/abiertas con barras de progreso de tareas, decisiones arquitectónicas activas y specs publicadas recientemente. Pasa `--board` para un tablero Kanban de 3 columnas en terminal, `--graph` para un árbol de épicas y dependencias `depends_on`, `--json` para salida estructurada o `--remote` para enriquecer con reservas en vivo y regresiones del Incubator.

```bash
spechatch status [--board] [--graph] [--epic EPIC_ID] [--recent N] [--remote] [--local] [--no-color] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--board` | Muestra un tablero Kanban de 3 columnas en terminal (`OPEN \| IN PROGRESS \| DONE`). |
| `--graph` | Muestra el árbol de épicas y dependencias `depends_on` con etiquetas `ready`/`blocked`/`draft`/`deferred`. |
| `--epic` `EPIC_ID` | Filtra la vista a una única épica y sus specs hijas. |
| `--recent` `N` | Número de specs publicadas recientemente a mostrar (por defecto: `5`). |
| `--remote` | Enriquece el estado con reservas activas y salud de pruebas desde el Incubator. |
| `--local` | Usa solo el estado local de Git, incluso si `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |
| `--no-color` | Desactiva los colores ANSI (también se desactiva automáticamente si stdout no es TTY o `NO_COLOR` está definido). |
| `--json` | Devuelve el `StatusSnapshot` estructurado en JSON. |

**Ejemplos:**

```bash
# Mostrar el panel matutino local-first por defecto.
spechatch status

# Mostrar el tablero Kanban de 3 columnas (OPEN | IN PROGRESS | DONE · RECENT).
spechatch status --board --recent 5

# Mostrar el árbol de épicas y dependencias depends_on.
spechatch status --graph --epic E-0006

# Enriquecer el panel con reservas activas y salud de pruebas del Incubator.
spechatch status --remote

# Devolver el StatusSnapshot completo en JSON.
spechatch status --json
```

![Panel matutino spechatch status --remote](/images/status-cockpit.png)

**Archivos relevantes:**

- `spechatch.project.yml` — Configuración del proyecto, estados y ajustes del compilador.
- `specs/` — Specs detectadas, tareas y decisiones arquitectónicas activas.

**Códigos de salida:** `0` Estado renderizado correctamente. · `1` Configuración inválida o error en la solicitud explícita `--remote` al Incubator.

---

## `spechatch step`

Inspecciona el progreso de casillas de verificación en tasks.md (tareas completadas frente a totales) para uno o más IDs de especificación encadenados (separados por espacios o comas) y opcionalmente envía los contadores de progreso actualizados al Incubator con --remote.

```bash
spechatch step <SPEC_ID...> [--remote] [--local]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | Uno o más IDs de especificación a inspeccionar/sincronizar (separados por espacios o comas). |
| `--remote` | Inserta o actualiza los recuentos de tareas en el registro del incubator. |
| `--local` | Omite la actualización remota incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |

**Ejemplos:**

```bash
# Muestra el progreso local de tasks.md para la especificación 000018.
spechatch step 000018

# Informa el progreso de múltiples IDs de especificación encadenados en una sola pasada.
spechatch step 000018 000019 BUG-0001

# Informa el progreso y actualiza tasks_done/tasks_total en el Incubator.
spechatch step 000018 --remote
```

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify), [`spechatch claim`](#spechatch-claim)

---

## `spechatch sync`

Reconcilia especificaciones sin conexión DRAFT-* contra el servidor Incubator: asigna de forma atómica IDs secuenciales mediante Idempotency-Keys deterministas, renombra carpetas/archivos borrador, reescribe id/encabezados en frontmatter y referencias cruzadas (epic_id / depends_on), inserta/actualiza en /roadmap y sincroniza specs/ROADMAP.md.

```bash
spechatch sync
```

**Ejemplos:**

```bash
# Previsualiza qué especificaciones locales DRAFT-* se reconciliarían sin modificar archivos.
spechatch sync --dry-run

# Promueve todas las especificaciones sin conexión DRAFT-* a IDs secuenciales del Incubator y sincroniza el roadmap.
spechatch sync
```

**Códigos de salida:** `0` Comando completado correctamente. · `1` Error de configuración, fallo de validación o error en tiempo de ejecución.

**Véase también:** [`spechatch new`](#spechatch-new), [`spechatch bootstrap`](#spechatch-bootstrap), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch test`

Valida el frontmatter de especificaciones, artefactos obligatorios, marcadores de ambigüedad Clarify y rutas de pruebas vinculadas rotas; ejecuta ejecutores de pruebas agnósticos al lenguaje configurados hacia JUnit XML ('test run'); o ingiere informes JUnit XML existentes ('test ingest') para actualizar el estado de salud en vivo de las especificaciones (healthy / regressed) en el Incubator.

```bash
spechatch test [spec_id] [--run-linked] [--junit JUNIT] [--commit COMMIT] [--branch BRANCH] [--runner RUNNER] [--remote] [--local] [--timeout SECONDS]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `spec_id` | ID de especificación opcional a validar (por defecto todas las especificaciones). |
| `--run-linked` | Ejecuta también los comandos de prueba vinculados declarados en el frontmatter de la especificación. |
| `--junit` `JUNIT` | Ruta de archivo o patrón glob JUnit XML a ingerir (usar con 'spechatch test ingest'). |
| `--commit` `COMMIT` | SHA de commit de Git para ingesta de JUnit. |
| `--branch` `BRANCH` | Nombre de rama de Git para ingesta de JUnit. |
| `--runner` `RUNNER` | Nombre opcional del ejecutor de pruebas configurado a ejecutar (usar con 'spechatch test run'). |
| `--remote` | Envía los resultados de atribución JUnit al servidor incubator. |
| `--local` | Omite la ingesta remota de pruebas incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--timeout` `SECONDS` | Tiempo de espera HTTP en segundos para la ingesta remota de pruebas (sobrescribe SPECHATCH_TIMEOUT; predeterminado: 30). |

**Ejemplos:**

```bash
# Valida todas las especificaciones bajo paths.specs_dir en el modo de aplicación configurado.
spechatch test

# Ejecuta tests.runners configurados, atribuye resultados JUnit e ingiere la salud en Neon.
spechatch test run --remote

# Ingiere un informe JUnit XML existente de CI y atribuye regresiones a las especificaciones.
spechatch test ingest --junit report.xml --commit abc1234 --branch main --remote
```

**Códigos de salida:** `0` Todas las especificaciones validadas y todas las pruebas ejecutadas/ingeridas aprobaron. · `1` Fallo de validación, fallo/regresión de pruebas o error de ingesta en el Incubator.

**Véase también:** [`spechatch verify`](#spechatch-verify), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch install-hooks`](#spechatch-install-hooks)

---

## `spechatch transition`

Valida y transiciona el estado del ciclo de vida de una especificación (p. ej., `approved`, `in_progress`, `in_review`, `done`), actualiza su frontmatter YAML y la marca temporal `updated`, regenera `specs/ROADMAP.md` y sincroniza automáticamente con el Incubator para mover la tarjeta en tiempo real en el Live Spec Board.

```bash
spechatch transition <SPEC_ID> <STATUS> [--version VERSION] [--force] [--json] [--remote] [--no-remote]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `SPEC_ID` | ID de spec a transicionar (p. ej., `000124`, `E-0009`, `BUG-0017`). |
| `STATUS` | Estado destino declarado en `spechatch.project.yml` (p. ej., `approved`, `in_progress`, `in_review`, `done`). |
| `--version` `VERSION` | Versión de lanzamiento opcional (p. ej., `0.139.2`) escrita atómicamente junto con el estado. |
| `--force` | Omite los controles `statuses.transitions` o `requires_no_ambiguity`. |
| `--json` | Emite salida JSON legible por máquina. |
| `--remote` | Actualiza el estado en el registro del Incubator. |
| `--local`, `--no-remote` | Omite la actualización remota incluso cuando `SPECHATCH_INCUBATOR_AUTO_SYNC=true`. |

**Ejemplos:**

```bash
# Transiciona la spec 000124 a in_progress, sincroniza ROADMAP.md y actualiza el Incubator.
spechatch transition 000124 in_progress

# Transiciona en local sin sincronización remota y emite salida JSON.
spechatch transition 000124 approved --no-remote --json

# Omite las reglas configuradas en statuses.transitions o requires_no_ambiguity.
spechatch transition 000124 in_progress --force
```

**Códigos de salida:** `0` Comando completado con éxito. · `1` Error de configuración, validación o ejecución.

**Ver también:** [`spechatch clarify`](#spechatch-clarify), [`spechatch step`](#spechatch-step), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch board`](#spechatch-board)

---

## `spechatch understand`

Informe determinista sin LLM que explica qué se implementó realmente para una spec, épica (con resumen automático de specs hijas), bugfix o hotfix. Combina artefactos de spec, criterios de aceptación BDD, commits y diffs de Git, superficies de código extraídas y conteos de pruebas vinculadas.

```bash
spechatch understand <spec_id> [--audience {technical|non-technical}] [--format {text|markdown|json}] [--no-git]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `spec_id` | ID de la spec, épica, bugfix o hotfix a explicar (p. ej. `000090`, `E-0006`, `BUG-0015`). |
| `--audience` `technical`/`non-technical` | Audiencia objetivo para la explicación (predeterminado: `technical`). |
| `--format` `text`/`markdown`/`json` | Formato de salida (predeterminado: `text`). |
| `--no-git` | Omite la inspección del historial de Git. |

---

## `spechatch verify`

Ejecuta la puerta completa de verificación pre-commit / CI: valida todas las especificaciones, comprueba si specs/ROADMAP.md presenta deriva (salvo --no-roadmap), opcionalmente ejecuta pruebas vinculadas (--run-linked) y, cuando se pasa --staged, detecta deriva especificación-implementación (ediciones de código en archivos propiedad de especificaciones completadas sin una revisión de especificación).

```bash
spechatch verify [--staged] [--diff BASE] [--spec SPEC_ID] [--strict-scope] [--lint-tests] [--coverage] [--allow-orphan] [--run-linked] [--no-roadmap] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--staged` | Inspecciona los archivos en stage de Git en busca de deriva especificación-implementación. |
| `--diff` `BASE` | Inspecciona los archivos modificados en HEAD respecto al merge-base con BASE (p. ej. `origin/main`). |
| `--spec` `SPEC_ID` | Evalúa el control scope-creep estrictamente contra este ID de spec (p. ej. `000042`). |
| `--strict-scope` | Eleva los hallazgos `spec_scope_creep` de advertencia a error. |
| `--lint-tests` | Ejecuta linting estático políglota anti-fake-green en las pruebas vinculadas (Python, JS/TS, Go, Rust, PHP). |
| `--coverage` | Detecta cambios en archivos fuente huérfanos/sin spec en `--staged` o `--diff` (`000159`). |
| `--allow-orphan` | Suprime los hallazgos `unspecced_code_change` en PRs chore/Dependabot manteniendo el informe de cobertura. |
| `--run-linked` | Ejecuta los comandos de prueba vinculados declarados en el frontmatter de la especificación. |
| `--no-roadmap` | Omite la verificación de deriva del roadmap. |
| `--json` | Emite un informe de verificación JSON legible por máquina. |

**Ejemplos:**

```bash
# Valida todas las especificaciones y verifica que specs/ROADMAP.md esté actualizado.
spechatch verify

# Ejecuta detección de deriva en Git en stage con linting anti-fake-green de pruebas.
spechatch verify --staged --lint-tests

# Verifica los cambios de la rama respecto a origin/main y falla en spec_scope_creep.
spechatch verify --diff origin/main --strict-scope
```

**Códigos de salida:** `0` Verificación aprobada (o mode=advisory emitió solo advertencias). · `1` Uno o más hallazgos de error en mode=strict.

**Véase también:** [`spechatch attest`](#spechatch-attest), [`spechatch test`](#spechatch-test), [`spechatch install-hooks`](#spechatch-install-hooks), [`spechatch revise`](#spechatch-revise), [`spechatch roadmap`](#spechatch-roadmap)

---

## `spechatch attest`

Genera o verifica un manifiesto JSON determinista **Release Truth Bundle** con hash SHA-256 que captura la Single Source of Truth del repositorio (commit/rama Git, SHA-256 de la constitution, deriva del roadmap, hashes de decisiones `DEC-*`, hashes y conteos de AC de specs, hallazgos de verificación y resúmenes opcionales de JUnit/SARIF).

```bash
spechatch attest [-o PATH] [--junit XML] [--sarif SARIF] [--lint-tests] [--version VER] [--verify BUNDLE_JSON] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `-o`, `--output` `PATH` | Escribe el Truth Bundle JSON en `PATH` (predeterminado: stdout). |
| `--junit` `XML` | Incluye el resumen de pruebas JUnit XML en el Truth Bundle (repetible). |
| `--sarif` `SARIF` | Incluye el resumen de escaneo de seguridad SARIF 2.1.0 (repetible). |
| `--lint-tests` | Incluye linting estático políglota anti-fake-green en la verificación del bundle. |
| `--version` `VER` | Sobrescribe la versión del proyecto registrada en el Truth Bundle. |
| `--verify` `BUNDLE_JSON` | Verifica un Truth Bundle existente contra manipulación SHA-256 y deriva del repositorio. |
| `--json` | Emite salida JSON legible por máquina durante `--verify`. |

**Ejemplos:**

```bash
# Genera un Truth Bundle JSON determinista para el commit actual.
spechatch attest -o truth-bundle.json

# Incluye resultados JUnit, escaneos SARIF y linting anti-fake-green.
spechatch attest -o release-truth.json --junit report.xml --sarif scan.sarif --lint-tests

# Verifica integridad SHA-256 y ausencia de deriva en constitution y specs.
spechatch attest --verify truth-bundle.json
```

**Códigos de salida:** `0` Truth Bundle generado o `--verify` aprobado sin discrepancias. · `1` Entrada JUnit/SARIF inválida, SHA-256 manipulado o deriva detectada.

**Véase también:** [`spechatch verify`](#spechatch-verify), [`spechatch test`](#spechatch-test), [`spechatch security`](#spechatch-security), [`spechatch changelog`](#spechatch-changelog)

---

## `spechatch version`

Inspecciona o incrementa la versión del proyecto en todos los manifiestos descubiertos (pyproject.toml + uv.lock, package.json + package-lock.json, Cargo.toml, VERSION e insignias de versión Shields.io en README.md). Soporta Versionado Semántico (--semver, predeterminado) con etiquetas opcionales de pre-lanzamiento (--pre) y Versionado por Calendario (--calver, YYYY.MM.MICRO).

```bash
spechatch version [--file PATH] [--remote] [--local] [--json] <bump|show>
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--file` `PATH` | Ruta explícita de manifiesto a inspeccionar/actualizar (repetible; sobrescribe el autodescubrimiento). |
| `--remote` | Consulta o asigna de forma atómica la versión del proyecto en el servidor Incubator. |
| `--local` | Fuerza operación solo local incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--json` | Emite salida JSON legible por máquina. |

### `spechatch version bump`

Incrementa y sincroniza la versión en los manifiestos del proyecto (pyproject.toml, package.json, Cargo.toml, VERSION, README.md).

```bash
spechatch version bump [target] [--semver] [--calver] [--pre LABEL] [--file PATH] [--remote] [--local] [--dry-run] [--no-lock] [--changelog] [--no-changelog] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `target` | Parte SemVer ('patch', 'minor', 'major') o versión explícita (p. ej., '1.2.3'). Por defecto 'patch'. |
| `--semver` | Usa Versionado Semántico (X.Y.Z; predeterminado). |
| `--calver` | Usa Versionado por Calendario (YYYY.MM.MICRO). |
| `--pre` `LABEL` | Crea o incrementa una etiqueta de pre-lanzamiento SemVer (p. ej., 'rc', 'alpha', 'beta'). |
| `--file` `PATH` | Ruta explícita de manifiesto a actualizar (repetible; sobrescribe el autodescubrimiento). |
| `--remote` | Asigna de forma atómica la siguiente versión monotónica en el Incubator antes de actualizar manifiestos locales. |
| `--local` | Incrementa solo en local incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--dry-run` | Previsualiza el incremento de versión y los archivos afectados sin modificar el disco. |
| `--no-lock` | Omite actualizar uv.lock tras actualizar pyproject.toml. |
| `--changelog` | Regenera también paths.changelog_file a partir de las especificaciones completadas (sobrescribe changelog.auto_sync). |
| `--no-changelog` | Omite la regeneración automática de CHANGELOG.md incluso cuando changelog.auto_sync es true. |
| `--json` | Emite un informe de incremento JSON legible por máquina. |

### `spechatch version show`

Imprime la versión actual del proyecto.

```bash
spechatch version show [--file PATH] [--remote] [--local] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--file` `PATH` | Ruta explícita de manifiesto a inspeccionar (repetible). |
| `--remote` | Obtiene también la versión registrada en el Incubator y marca deriva local. |
| `--local` | Omite la consulta al Incubator incluso cuando SPECHATCH_INCUBATOR_AUTO_SYNC=true. |
| `--json` | Emite salida JSON legible por máquina. |

**Ejemplos:**

```bash
# Muestra la versión actual del proyecto detectada a partir de los manifiestos.
spechatch version show

# Incrementa la versión SemVer minor en todos los manifiestos detectados y actualiza uv.lock.
spechatch version bump minor

# Previsualiza un incremento SemVer release-candidate sin escribir archivos.
spechatch version bump patch --pre rc --dry-run

# Incrementa usando Versionado por Calendario (YYYY.MM.MICRO).
spechatch version bump --calver
```

**Archivos relevantes:**

- `pyproject.toml / uv.lock` — Versión del paquete Python y archivo lockfile.
- `package.json / package-lock.json` — Versión del paquete Node/TypeScript.
- `Cargo.toml` — Versión del crate Rust.
- `VERSION / README.md` — Archivo plano de versión e insignia de versión Shields.io.

**Códigos de salida:** `0` Versión inspeccionada o incrementada correctamente. · `1` No se encontraron manifiestos soportados, objetivo de versión inválido o error de archivo.

**Véase también:** [`spechatch changelog`](#spechatch-changelog), [`spechatch roadmap`](#spechatch-roadmap), [`spechatch verify`](#spechatch-verify)

---

## `spechatch webhook`

Gestiona webhooks accionables con alcance de proyecto en el servidor Incubator: registra endpoints con filtros de eventos y formatos predefinidos de carga útil (json, slack, discord, teams), lista webhooks, alterna el estado activo, envía una entrega de prueba firmada webhook.ping, inspecciona registros de entregas recientes o elimina webhooks.

```bash
spechatch webhook <add|delete|deliveries|list|test|toggle|update>
```

### `spechatch webhook add`

Registra un nuevo webhook de proyecto.

```bash
spechatch webhook add <url> [--events EVENTS] [--format {json|slack|discord|teams}] [--template PATH] [--secret SECRET] [--project PROJECT]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `url` | URL HTTP(S) destino del webhook. |
| `--events` `EVENTS` | Filtro de eventos separados por comas (p. ej., spec.regressed,spec.approved; vacío = todos). |
| `--format` `json`/`slack`/`discord`/`teams` | Formato predefinido de carga útil (predeterminado: json). |
| `--template` `PATH` | Archivo de plantilla de carga útil local opcional en JSON o texto/Markdown (marcadores {{token}}). |
| `--secret` `SECRET` | Secreto opcional de firma HMAC-SHA256. |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |

### `spechatch webhook delete`

Elimina un webhook registrado.

```bash
spechatch webhook delete <webhook_id> [--project PROJECT]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `webhook_id` | ID del webhook (p. ej., whk_...). |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |

### `spechatch webhook deliveries`

Lista los registros de entregas recientes del webhook.

```bash
spechatch webhook deliveries <webhook_id> [--limit LIMIT] [--project PROJECT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `webhook_id` | ID del webhook (p. ej., whk_...). |
| `--limit` `LIMIT` | Máximo de entregas a mostrar (1-50). |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |
| `--json` | Emite salida en JSON. |

### `spechatch webhook list`

Lista los webhooks registrados para el proyecto.

```bash
spechatch webhook list [--project PROJECT] [--json]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |
| `--json` | Emite salida en JSON. |

### `spechatch webhook test`

Envía una entrega de prueba firmada webhook.ping.

```bash
spechatch webhook test <webhook_id> [--project PROJECT]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `webhook_id` | ID del webhook (p. ej., whk_...). |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |

### `spechatch webhook toggle`

Habilita o deshabilita un webhook.

```bash
spechatch webhook toggle <webhook_id> [--enable] [--disable] [--project PROJECT]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `webhook_id` | ID del webhook (p. ej., whk_...). |
| `--enable` | Habilita el webhook. |
| `--disable` | Deshabilita el webhook. |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |

### `spechatch webhook update`

Actualiza los eventos, el formato o la plantilla de carga útil personalizada de un webhook.

```bash
spechatch webhook update <webhook_id> [--events EVENTS] [--format {json|slack|discord|teams}] [--template PATH] [--clear-template] [--project PROJECT]
```

| Argumento / Opción | Descripción |
| :--- | :--- |
| `webhook_id` | ID del webhook (p. ej., whk_...). |
| `--events` `EVENTS` | Filtro de eventos separados por comas (una cadena vacía limpia el filtro para todos los eventos). |
| `--format` `json`/`slack`/`discord`/`teams` | Cambia el formato predefinido de carga útil. |
| `--template` `PATH` | Sube un archivo de plantilla de carga útil local en JSON o texto/Markdown. |
| `--clear-template` | Elimina la plantilla personalizada y vuelve al formato predefinido integrado. |
| `--project` `PROJECT` | Sobrescribe el slug del proyecto. |

**Ejemplos:**

```bash
# Registra un webhook de Slack para alertas de regresiones y aprobaciones.
spechatch webhook add https://hooks.slack.com/services/... --events spec.regressed,spec.approved --format slack

# Envía una entrega firmada webhook.ping e imprime el estado HTTP y la latencia.
spechatch webhook test whk_0123456789abcdef

# Inspecciona los intentos de entrega más recientes guardados en la BD del Incubator.
spechatch webhook deliveries whk_0123456789abcdef
```

**Códigos de salida:** `0` Operación de webhook completada correctamente. · `1` Incubator inaccesible, autenticación fallida o webhook no encontrado.

**Véase también:** [`spechatch serve`](#spechatch-serve), [`spechatch test`](#spechatch-test), [`spechatch approve`](#spechatch-approve), [`spechatch claim`](#spechatch-claim)
