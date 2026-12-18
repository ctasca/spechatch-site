---
title: "Webhooks y notificaciones"
description: "Envía alertas firmadas con HMAC-SHA256 sobre el ciclo de vida, regresiones e incrementos de versión a Slack, Discord, Microsoft Teams o endpoints personalizados."
---
El Incubator despacha webhooks asíncronos **firmados con HMAC-SHA256** y filtrados por evento cada vez que ocurren eventos clave de especificaciones, estado de pruebas o versiones, con tarjetas enriquecidas integradas para **Slack**, **Discord** y **Microsoft Teams**, además de plantillas locales personalizadas en JSON/Markdown.


---

## 1. Eventos soportados

| Evento | Disparador |
| :--- | :--- |
| `roadmap.upserted` | Especificación creada o con cambio de estado/versión (las resincronizaciones solo de metadatos se deduplican). |
| `roadmap.summarized` | Resumen de hoja de ruta enviado bajo demanda o programado mediante `spechatch roadmap summarize --notify` (o `--webhook-url`). |
| `decision.created` / `decision.superseded` / `decision.deprecated` | Decisión Arquitectónica (`DEC-*`) registrada, sustituida o marcada obsoleta en el Incubator. |
| `spec.claimed` / `spec.released` | Un desarrollador o agente adquiere o libera un arrendamiento consultivo suave con TTL. |
| `spec.approved` | Se registra una aprobación en punto de control humano (`spechatch approve`). |
| `spec.revised` | Se abre una revisión viva con un Change Delta (`spechatch revise`). |
| `spec.regressed` / `spec.recovered` | La ingesta de JUnit en CI/local detecta una especificación con fallos o su corrección posterior (agrupadas si ≥ `SPECHATCH_WEBHOOK_BATCH_THRESHOLD`). |
| `spec.abandoned` | Especificación marcada explícitamente como `abandoned`. |
| `version.bumped` | Versión atómica del proyecto incrementada mediante `spechatch version bump --remote` o `spechatch_version`. |
| `webhook.ping` | Prueba manual de conectividad (`spechatch webhook test <id>`). |

---

## 2. Registra un webhook (`slack`, `discord`, `teams` o `json`)

Registra webhooks del proyecto con `spechatch webhook add` (requiere rol `maintainer+` o `superuser`):

```bash
# Microsoft Teams (URL de webhook entrante de Power Automate Workflows)
spechatch webhook add "https://prod-xx.westeurope.logic.azure.com/workflows/..." \
  --format teams \
  --events roadmap.upserted,spec.regressed,spec.approved,version.bumped

# Webhook entrante de Slack
spechatch webhook add "https://hooks.slack.com/services/T000/B000/XXXX" \
  --format slack \
  --events spec.regressed,spec.recovered,spec.approved,version.bumped

# Webhook de Discord
spechatch webhook add "https://discord.com/api/webhooks/123456/abcdef" \
  --format discord \
  --events roadmap.upserted,spec.regressed

# JSON sin procesar con secreto de firma HMAC-SHA256
spechatch webhook add "https://ci.example.com/hooks/spechatch" \
  --format json \
  --secret "my-shared-hmac-secret"
```

### Tarjetas enriquecidas integradas en acción

De forma predeterminada, `--format teams` renderiza tarjetas adaptativas limpias de Microsoft Teams mostrando el ID de la especificación, título, evento, tipo, transición de estado (`draft → done`), versión y actor:

![Tarjetas adaptativas de Microsoft Teams enviadas por los webhooks de spechatch](/images/teams-webhook-cards.png)

---

## 3. Prueba, inspecciona entregas y gestiona webhooks

Cada webhook conserva un registro rotativo de 50 filas de entregas con códigos de estado HTTP, latencias y mensajes de error:

```bash
# Lista los webhooks del proyecto (los secretos nunca se exponen)
spechatch webhook list

# Envía un ping síncrono para verificar la conectividad
spechatch webhook test whk_01abc...

# Inspecciona las entregas recientes
spechatch webhook deliveries whk_01abc... --limit 20

# Pausa temporalmente o vuelve a habilitar un webhook
spechatch webhook toggle whk_01abc... --disable
spechatch webhook toggle whk_01abc... --enable

# Elimina un webhook
spechatch webhook delete whk_01abc...
```

---

## 4. Plantillas locales de carga útil personalizadas (`--template`)

¿Necesitas diseños personalizados de Slack Block Kit, botones en tarjetas adaptativas de Teams o JSON personalizado para una automatización interna? Pasa `--template <file>` en `add` o `update`.

Marcadores de posición disponibles en la plantilla:
- `{{event}}`, `{{project}}`, `{{spec_id}}`, `{{title}}`, `{{kind}}`
- `{{status}}`, `{{previous_status}}`, `{{status_transition}}`
- `{{version}}`, `{{actor}}`, `{{next_action}}`, `{{timestamp}}`

Ejemplo de plantilla JSON personalizada (`webhook-card.json`):

```json
{
  "text": "[{{project}}] {{spec_id}} — {{title}} ({{status_transition}} @ v{{version}}) by {{actor}}"
}
```

Aplica o limpia una plantilla personalizada en cualquier momento:

```bash
# Adjunta una plantilla personalizada a un webhook existente
spechatch webhook update whk_01abc... --template webhook-card.json

# Vuelve al formato predefinido integrado
spechatch webhook update whk_01abc... --clear-template
```

---

## 6. Resúmenes agrupados de regresiones y recuperaciones de pruebas

Cuando una sola ejecución de JUnit afecta a varias especificaciones a la vez, el Incubator agrupa automáticamente los eventos `spec.regressed` o `spec.recovered` en una sola tarjeta resumen al alcanzar `SPECHATCH_WEBHOOK_BATCH_THRESHOLD` (por defecto `3`; usa `0` para desactivar la agrupación).

---

## 7. Webhooks de resumen de hoja de ruta (`roadmap.summarized`)

Envía resúmenes periódicos o bajo demanda adaptados a la audiencia (`engineering` o `stakeholders`) directamente a Teams, Slack, Discord o JSON — a través del Incubator o en modo independiente desde repositorios Git-only:

```bash
# 1. Difusión en Incubator: envía a los webhooks suscritos a roadmap.summarized (o '*')
spechatch roadmap summarize --since 7d --audience stakeholders --notify

# 2. Apunta a un único webhook registrado (evita la difusión a '*')
spechatch roadmap summarize --since 7d --audience stakeholders --notify --webhook whk_01abc...

# 3. Agrupa la tarjeta en "Shipped Epics" + "Recent Highlights" (predeterminado: --mode chronological)
spechatch roadmap summarize --since 7d --audience stakeholders --mode grouped --sort newest --notify

# 4. Envío independiente Git-only (sin necesidad de servidor Incubator)
spechatch roadmap summarize --since 7d --audience stakeholders \
  --webhook-url "https://prod-xx.westeurope.logic.azure.com/workflows/..." \
  --webhook-format teams \
  --webhook-secret "my-shared-hmac-secret"
```

- **Ventanas relativas o explícitas:** Usa `--since 7d` (`2w`, `1m`) para crons semanales o `--from YYYY-MM-DD --to YYYY-MM-DD`.
- **Tarjetas acotadas:** Los destacados se limitan a 10 elementos con sufijo `+ N more shipped item(s)` para mantenerse legibles en Teams/Slack/Discord.
- **Protección SSRF:** Tanto el Incubator como `--webhook-url` bloquean esquemas no HTTP(S), endpoints de metadatos en la nube e IPs link-local.

---

## 8. Verificación de firmas HMAC-SHA256 (receptores personalizados)

Cuando un webhook se configura con `--secret`, `spechatch` firma el cuerpo JSON sin procesar de la petición y envía:

- `X-Spechatch-Event`: nombre del evento (p. ej., `spec.regressed`)
- `X-Spechatch-Signature`: `sha256=<hex_digest>`

Verifica las firmas en Python:

```python
import hashlib
import hmac


def verify_signature(raw_body: bytes, header_sig: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header_sig)
```
