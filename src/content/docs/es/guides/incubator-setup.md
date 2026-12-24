---
title: "Configuración del servidor Incubator"
description: "Despliega el servidor Incubator FastAPI multiproyecto con PostgreSQL/Neon, MySQL/MariaDB, SQLite o Docker, inicializa RBAC y transmite eventos SSE."
---
El **Incubator** es un servidor opcional y sin estado basado en FastAPI + SQLModel + Alembic que coordina a múltiples desarrolladores, repositorios y agentes de IA en torno a una única base de datos autoritativa (**Neon PostgreSQL**, **MySQL 8+ / MariaDB 10.6+** o **SQLite**).

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/live-spec-board.mp4" type="video/mp4" />
</video>

---

## 1. Elige y configura tu base de datos (solo servidor / operador)

> **Nota de seguridad — Secreto exclusivo del servidor y del operador superusuario:** `SPECHATCH_DATABASE_URL` es un **secreto del lado del servidor** del propio servicio Incubator (configurado en el gestor de secretos de tu plataforma de alojamiento o en el entorno de ejecución del contenedor). Solo el **operador / superusuario del Incubator** necesita acceso local temporal a `SPECHATCH_DATABASE_URL` al ejecutar la inicialización directa en base de datos por única vez (`spechatch admin init`) o comandos de recuperación de emergencia (`spechatch admin ...`). **Los desarrolladores habituales y los agentes de IA NUNCA deben configurar `SPECHATCH_DATABASE_URL`**: solo almacenan `SPECHATCH_URL` y su `SPECHATCH_API_KEY` personal (`shk_*`) y se comunican con el Incubator estrictamente por HTTPS.

`spechatch` normaliza automáticamente las URLs de base de datos (`postgres://` / `postgresql://` → `postgresql+psycopg://`; `mysql://` / `mariadb://` → `mysql+pymysql://` con el extra `[mysql]`) y añade el prefijo `SPECHATCH_TABLE_PREFIX` a cada tabla (por defecto `spechatch_`).

```bash
# En el servidor Incubator (o en la máquina del operador solo para el `spechatch admin init` inicial):
# Guárdalo en el gestor de secretos de tu servidor o en local en ~/.config/spechatch/.env (permisos 0600)
spechatch secret put DATABASE_URL --shared

# Verifica la conectividad con la BD (y despierta instancias Neon con escalado a cero)
spechatch ping --db
```

En el primer arranque, Alembic ejecuta automáticamente todas las migraciones incluidas (`0001`–`0008`), creando las 15 tablas `spechatch_*`:

![Las 15 tablas spechatch_* creadas automáticamente en Neon PostgreSQL](/images/incubator-db-tables.png)

---

## 2. Inicializa tu primer superusuario (modo producción / autenticado)

Para despliegues compartidos en equipo, habilita siempre la autenticación (`SPECHATCH_AUTH_ENABLED=true`). Ejecuta una sola vez el comando de inicialización directa en base de datos para crear el `superuser` inicial y emitir tu primera clave API humana `shk_*`:

```bash
spechatch admin init --username admin --full-name "Platform Admin"
```

Guarda en local la clave `shk_*` mostrada una única vez y la URL del servidor:

```bash
spechatch secret put URL https://incubator.example.com --shared
spechatch secret put API_KEY --shared
```

> **Recuperación de emergencia:** Si un superusuario pierde su clave o abandona el equipo, los operadores con acceso directo a la BD pueden ejecutar `spechatch admin reset-password <user> --rotate-key` o `spechatch admin transfer-superuser --from <old> --to <new>`.

---

## 3. Ejecuta el servidor (proceso local o Docker)

### Opción A — Proceso local (`spechatch serve`)

```bash
# Servidor local autenticado (127.0.0.1:8787; SPECHATCH_AUTH_ENABLED=true por defecto)
spechatch serve

# Enlace en producción (autenticación activa por defecto)
spechatch serve --host 0.0.0.0 --port 8787

# Modo abierto local individual opcional (exclusión explícita, solo desarrollo local)
spechatch serve --allow-insecure-open-mode
```

### Opción B — Contenedor Docker sin estado (`spechatch incubator init`)

En cualquier directorio o repositorio de despliegue, genera un `Dockerfile` basado en PyPI listo para construir (usuario no root `USER spechatch`, controladores `[incubator,mysql]`, `HEALTHCHECK` en `/api/spechatch/v1/health`) y un `.dockerignore`:

```bash
spechatch incubator init

# Construye en local
docker build --load -t spechatch-incubator .

# Ejecuta usando tu ~/.config/spechatch/.env guardado (o flags -e explícitos)
docker run --rm -p 8787:8787 \
  --env-file ~/.config/spechatch/.env \
  -e SPECHATCH_AUTH_ENABLED=true \
  spechatch-incubator
```

Verifica el servidor en ejecución:

```bash
spechatch healthcheck
```

---

## 4. Gestiona proyectos, usuarios, roles y claves API desde la CLI

Todo se puede administrar directamente mediante `spechatch incubator` (todos los subcomandos soportan `--json` y aceptan tanto un ID `usr_*` como un nombre de usuario):

```bash
# 1. Crea un proyecto (solo superusuario)
spechatch incubator project create my-app --name "My App" --description "Core platform"

# 2. Crea una cuenta de compañero (solo superusuario; solicita la contraseña de forma segura)
spechatch incubator user create alice --full-name "Alice Dev" --role member

# 3. Asigna un rol en el proyecto (owner | maintainer | developer | viewer)
spechatch incubator member add my-app alice --role developer

# 4. Emite una clave API personal (actor_type: human | agent | ci)
spechatch incubator key create alice --name alice-laptop --actor-type human
spechatch incubator key create alice --name alice-agent --actor-type agent
```

En su estación de trabajo, Alice **solo** configura la URL del Incubator y su clave API personal (nunca `DATABASE_URL`):

```bash
spechatch secret put URL https://incubator.example.com
spechatch secret put API_KEY   # pega shk_... cuando se solicite
```

### Administración diaria (Día 2)

```bash
# Listar e inspeccionar
spechatch incubator user list
spechatch incubator project list
spechatch incubator project show my-app
spechatch incubator member list my-app
spechatch incubator key list alice

# Actualizar, desactivar o reactivar usuarios y proyectos (el último superusuario activo está protegido con 409)
spechatch incubator user update alice --role superuser
spechatch incubator user deactivate bob
spechatch incubator project deactivate legacy-app
spechatch incubator project activate legacy-app

# Revocar una clave comprometida o inspeccionar el registro de auditoría inmutable
spechatch incubator key revoke key_01abc...
spechatch incubator audit --limit 50
```

### Referencia rápida de RBAC

| Acción | Roles permitidos |
| :--- | :--- |
| Crear / listar / actualizar / desactivar usuarios, ver `/audit` | Solo `superuser` |
| Crear proyectos | Solo `superuser` |
| Actualizar / desactivar / reactivar un proyecto, actualizar ajustes del proyecto | `owner` del proyecto o `superuser` |
| Añadir / eliminar miembros del proyecto, inicializar proyecto, gestionar webhooks | `maintainer+` del proyecto o `superuser` |
| Asignar IDs, actualizar roadmap, reclamar/revisar especificaciones, ingerir pruebas, incrementar versión | `developer+` del proyecto o `superuser` |
| Aprobar puntos de control humanos (`spechatch approve`) | `maintainer+` del proyecto **con clave `actor_type=human`** |
| Leer roadmap, contexto, épicas, estado de salud, versión | `viewer+` del proyecto o `superuser` |

---

## 5. Inicializa especificaciones existentes y sincroniza el estado de pruebas

Dentro de tu repositorio (con `spechatch.project.yml` configurado):

```bash
# Inicializa contadores monotónicos (mayor + 1) e importa las especificaciones existentes al registro
spechatch bootstrap

# Ejecuta los ejecutores de pruebas configurados e ingiere el estado por especificación en el Incubator
spechatch test run --remote

# Incrementa de forma atómica la versión del proyecto en el Incubator + manifiestos locales
spechatch version bump minor --remote
```

El `status`, `version`, `owner`, `content_hash` y `health` (`healthy` / `regressed`) de cada especificación se rastrean en vivo en `spechatch_spec_ledger`:

![Filas en vivo de spechatch_spec_ledger en Neon PostgreSQL](/images/incubator-spec-ledger.png)

Y ejecutar `spechatch test run --remote` atribuye los resultados de JUnit directamente a cada especificación mientras transmite actualizaciones `200 OK` al Incubator:

![Terminal dividida mostrando spechatch test run --remote junto a los registros en vivo de FastAPI Incubator](/images/incubator-test-ingest.png)

---

## 6. Referencia de API HTTP y SSE del Incubator

Todos los endpoints se encuentran bajo `/api/spechatch/v1` (Swagger UI interactiva disponible en `/docs`).

| Grupo | Método y ruta | Rol mínimo | Propósito |
| :--- | :--- | :--- | :--- |
| **Salud** | `GET /health` | Público | Comprobación de salud en vivo `SELECT 1` de la BD (`200 ok` / `503 degraded`), `db_latency_ms`, `auth_enabled` y `version`. |
| **Auth y usuarios** | `GET /auth/me` | Autenticado | Inspecciona el principal activo, scopes y membresías. |
| | `POST /users`, `GET /users`, `PATCH /users/{id}` | `superuser` | Crea, lista, actualiza o desactiva usuarios (hash Argon2id; impide degradar/desactivar al último superusuario activo). |
| | `POST /users/{id}/api-keys`, `GET /users/{id}/api-keys`, `DELETE /api-keys/{id}` | `superuser` / propio usuario | Emite (en texto plano una sola vez), lista y revoca claves API `shk_*`. |
| | `GET /audit` | `superuser` | Consulta el registro inmutable `auth_audit_events`. |
| **Proyectos** | `POST /projects`, `GET /projects`, `GET /projects/{slug}`, `PATCH /projects/{slug}` | `superuser` / `viewer+` / `owner` | Crea, lista, inspecciona, actualiza o archiva/reactiva proyectos. |
| | `POST /projects/{slug}/members`, `GET /projects/{slug}/members`, `DELETE /projects/{slug}/members/{user_id}` | `maintainer+` | Gestiona miembros y roles del proyecto. |
| | `GET /projects/{slug}/settings`, `PATCH /projects/{slug}/settings` | `viewer+` / `owner` | Lee o actualiza los ajustes de gobernanza autoritativos en BD (modo de cumplimiento, aprobaciones humanas, límites TTL de lease, hash de constitución). |
| | `GET /projects/{slug}/version`, `POST /projects/{slug}/version/bump` | `viewer+` / `developer+` | Lee o incrementa de forma atómica la versión monotónica SemVer/CalVer del proyecto (`FOR UPDATE`, `Idempotency-Key`, envía webhooks `version.bumped`). |
| **Registro (Ledger)** | `POST /projects/{slug}/ids` | `developer+` | Asignación atómica de IDs monotónicos (requiere cabecera `Idempotency-Key`). |
| | `POST /projects/{slug}/roadmap`, `POST /projects/{slug}/roadmap/bulk`, `GET /projects/{slug}/roadmap` | `developer+` / `viewer+` | Realiza upsert (individual o masivo con detección de ciclos DAG) o lista filas en vivo del roadmap (incluido `closed_reason`). |
| | `POST /projects/{slug}/specs/{id}/tests` | `developer+` | Registra una ejecución de pruebas de especificación vinculada a `content_hash`. |
| | `POST /projects/{slug}/specs/{id}/abandon` | `developer+` | Marca una especificación como `abandoned` sin reutilizar nunca su ID. |
| | `POST /projects/{slug}/bootstrap` | `maintainer+` | Inicializa de forma idempotente contadores y filas del registro desde un repositorio existente. |
| **Coordinación** | `POST /projects/{slug}/specs/{id}/approvals`, `GET .../approvals` | `maintainer+` (`human`) / `viewer+` | Registra/lista aprobaciones humanas en puntos de control vinculadas a `content_hash` y `constitution_hash`. |
| | `POST /projects/{slug}/specs/{id}/revise`, `GET .../revisions` | `developer+` / `viewer+` | Incrementa `rev`, registra el Change Delta y reabre una especificación `done`. |
| | `POST /projects/{slug}/specs/{id}/claim`, `DELETE .../claim` | `developer+` | Adquiere/renueva (`409` si existe un lease ajeno activo) o libera un lease TTL blando. |
| | `GET /projects/{slug}/epics/{id}`, `GET .../epics/{id}/next` | `viewer+` | Resumen dinámico de progreso de épica y cola de hijas desbloqueadas sin lease. |
| | `GET /projects/{slug}/context?spec_id=...` | `viewer+` | Contexto de orientación para agentes (especificaciones activas, leases, especificaciones con regresión, decisiones activas, dependencias de épica/upstream). |
| | `GET /projects/{slug}/events` | `viewer+` | Server-Sent Events tipados (`text/event-stream`; acepta Bearer API key o cookie de sesión del tablero). |
| **Live Spec Board** | `POST /projects/{slug}/board/session`, `GET /ui/projects/{slug}/board/redeem`, `GET /ui/projects/{slug}/board`, `GET /projects/{slug}/board/data`, `POST /projects/{slug}/board/logout` | `viewer+` / Cookie | Tablero Kanban y Grafo de Dependencias interactivos lanzados desde CLI (`spechatch board`) con tickets de un solo uso de `30s`, cookies `HttpOnly` por proyecto, CSP estricta sin `unsafe-inline` y actualizaciones SSE en tiempo real. |
| **CI y Webhooks** | `POST /projects/{slug}/tests/ingest` | `developer+` | Ingiere resultados JUnit atribuidos, actualiza `health` en vivo y emite `spec.regressed` / `spec.recovered` (con resumen por lotes opcional). |
| | `POST /projects/{slug}/webhooks`, `GET .../webhooks`, `PATCH .../webhooks/{id}`, `POST .../webhooks/{id}/test`, `GET .../webhooks/{id}/deliveries`, `DELETE .../webhooks/{id}` | `maintainer+` / `viewer+` | Registra (`json`/`slack`/`discord`/`teams`), lista (enmascarados), activa/desactiva, prueba con ping, inspecciona registros de entrega y elimina webhooks filtrados firmados con HMAC-SHA256. |

---

## 7. Spec Board interactivo en vivo y Grafo de Dependencias (`spechatch board`)

Abre el Spec Board en tiempo real directamente desde tu terminal — autenticado con un ticket de un solo uso de `30s` canjeado por una cookie `HttpOnly` por proyecto (o `--local` para una vista previa offline en `127.0.0.1` con actualización automática por huella de archivos):

```bash
# Abrir el Live Spec Board conectado a tu Incubator (actualizaciones SSE en tiempo real)
spechatch board

# Abrir directamente en la vista interactiva de Grafo de Dependencias
spechatch board --view graph

# Ejecutar offline sobre specs/ locales en 127.0.0.1 con refresco automático
spechatch board --local
```

- **Tablero Kanban e Inspector lateral:** Sigue tus especificaciones por columnas de flujo con columnas `Done`, `Deferred` y `Wont Fix` plegables, ordenación `ID ↓` / `ID ↑` en `Done`, KPIs en vivo y panel lateral de detalle con progreso de tareas, estado de tests, responsable, leases y dependencias clicables:

![Live Spec Board mostrando columnas de flujo, columna Done expandida y panel Spec Inspector](/images/live-spec-board-drawer.png)

- **Columnas compactas plegables:** Mantén visibles las columnas activas plegando `Done`, `Deferred` y `Wont Fix` en barras verticales con contador (un clic para expandir):

![Live Spec Board con la columna Done plegada en barra vertical](/images/live-spec-board-collapsed.png)

- **Grafo de Dependencias interactivo y resaltado de linaje:** Desplaza, haz zoom y pasa el cursor sobre cualquier epic o spec para resaltar su linaje completo de dependencias:

![Grafo de Dependencias interactivo resaltando el linaje del epic E-0004](/images/live-spec-graph-lineage.png)

- **Filtrado por Epic y Tipo:** Filtra el tablero o grafo por búsqueda, ID de epic, tipo de spec, regresiones o leases activos:

![Grafo de Dependencias filtrado al epic E-0005 mostrando su DAG de specs hijas](/images/live-spec-graph-epic.png)

---

## Próximos pasos

- **[Webhooks y notificaciones](/es/guides/webhooks-and-notifications/)** — Recibe tarjetas enriquecidas en Slack, Discord o Microsoft Teams cuando las especificaciones cambien de estado, presenten regresiones o incrementen versión.
- **[Agentes de IA y MCP nativo](/es/guides/ai-agents-and-mcp/)** — Habilita `SPECHATCH_INCUBATOR_AUTO_SYNC=true` para que los agentes de IA se sincronicen sin fricciones con tu Incubator.
