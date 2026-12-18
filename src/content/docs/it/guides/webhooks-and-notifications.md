---
title: "Webhook e notifiche"
description: "Invia notifiche firmate HMAC-SHA256 su ciclo di vita, regressioni e aggiornamenti di versione a Slack, Discord, Microsoft Teams o endpoint personalizzati."
---
L'Incubator invia in modo asincrono webhook **firmati HMAC-SHA256** e filtrati per evento ogni volta che si verificano eventi chiave legati a specifiche, stato dei test o versioni — con schede ricche integrate per **Slack**, **Discord** e **Microsoft Teams**, oltre a template locali JSON/Markdown personalizzabili.


---

## 1. Eventi supportati

| Evento | Trigger |
| :--- | :--- |
| `roadmap.upserted` | Spec creata o modificata nello stato/versione (le risincronizzazioni solo di metadati vengono deduplicate). |
| `roadmap.summarized` | Sintesi della roadmap inviata su richiesta o a calendario tramite `spechatch roadmap summarize --notify` (o `--webhook-url`). |
| `decision.created` / `decision.superseded` / `decision.deprecated` | Decisione Architetturale (`DEC-*`) registrata, sostituita o deprecata nel ledger dell'Incubator. |
| `spec.claimed` / `spec.released` | Uno sviluppatore o un agente acquisisce o rilascia un lease TTL consultivo soft. |
| `spec.approved` | Approvazione del checkpoint umano registrata (`spechatch approve`). |
| `spec.revised` | Revisione vivente aperta con un Change Delta (`spechatch revise`). |
| `spec.regressed` / `spec.recovered` | L'ingestione JUnit CI/locale rileva una spec in errore o la successiva correzione (raggruppate se ≥ `SPECHATCH_WEBHOOK_BATCH_THRESHOLD`). |
| `spec.abandoned` | Spec contrassegnata esplicitamente come `abandoned`. |
| `version.bumped` | Versione atomica del progetto aggiornata tramite `spechatch version bump --remote` o `spechatch_version`. |
| `webhook.ping` | Test manuale di connettività (`spechatch webhook test <id>`). |

---

## 2. Registra un webhook (`slack`, `discord`, `teams` o `json`)

Registra i webhook di progetto con `spechatch webhook add` (richiede `maintainer+` o `superuser`):

```bash
# Microsoft Teams (URL webhook in ingresso di Power Automate Workflows)
spechatch webhook add "https://prod-xx.westeurope.logic.azure.com/workflows/..." \
  --format teams \
  --events roadmap.upserted,spec.regressed,spec.approved,version.bumped

# Slack Incoming Webhook
spechatch webhook add "https://hooks.slack.com/services/T000/B000/XXXX" \
  --format slack \
  --events spec.regressed,spec.recovered,spec.approved,version.bumped

# Discord Webhook
spechatch webhook add "https://discord.com/api/webhooks/123456/abcdef" \
  --format discord \
  --events roadmap.upserted,spec.regressed

# JSON grezzo con segreto di firma HMAC-SHA256
spechatch webhook add "https://ci.example.com/hooks/spechatch" \
  --format json \
  --secret "my-shared-hmac-secret"
```

### Schede ricche integrate in azione

Pronto all'uso, `--format teams` genera Adaptive Card pulite per Microsoft Teams che mostrano ID spec, titolo, evento, tipo, transizione di stato (`draft → done`), versione e attore:

![Adaptive Card di Microsoft Teams inviate dai webhook di spechatch](/images/teams-webhook-cards.png)

---

## 3. Testa, ispeziona le consegne e gestisci i webhook

Ogni webhook mantiene un registro scorrevole delle ultime 50 consegne con codici di stato HTTP, latenze e messaggi di errore:

```bash
# Elenca i webhook del progetto (i segreti non vengono mai esposti)
spechatch webhook list

# Invia un ping sincrono per verificare la connettività
spechatch webhook test whk_01abc...

# Ispeziona le consegne recenti
spechatch webhook deliveries whk_01abc... --limit 20

# Metti temporaneamente in pausa o riabilita un webhook
spechatch webhook toggle whk_01abc... --disable
spechatch webhook toggle whk_01abc... --enable

# Elimina un webhook
spechatch webhook delete whk_01abc...
```

---

## 4. Template di payload locali personalizzati (`--template`)

Ti servono layout Slack Block Kit personalizzati, pulsanti nelle Adaptive Card di Teams o JSON personalizzato per un'automazione interna? Passa `--template <file>` su `add` o `update`.

Segnaposto disponibili nei template:
- `{{event}}`, `{{project}}`, `{{spec_id}}`, `{{title}}`, `{{kind}}`
- `{{status}}`, `{{previous_status}}`, `{{status_transition}}`
- `{{version}}`, `{{actor}}`, `{{next_action}}`, `{{timestamp}}`

Esempio di template JSON personalizzato (`webhook-card.json`):

```json
{
  "text": "[{{project}}] {{spec_id}} — {{title}} ({{status_transition}} @ v{{version}}) by {{actor}}"
}
```

Applica o rimuovi un template personalizzato in qualsiasi momento:

```bash
# Associa un template personalizzato a un webhook esistente
spechatch webhook update whk_01abc... --template webhook-card.json

# Ripristina il formato predefinito integrato
spechatch webhook update whk_01abc... --clear-template
```

---

## 6. Digest raggruppati per regressioni e ripristini dei test

Quando una singola esecuzione JUnit coinvolge più specifiche contemporaneamente, l'Incubator comprime automaticamente i singoli eventi `spec.regressed` o `spec.recovered` in un'unica scheda digest al raggiungimento della soglia `SPECHATCH_WEBHOOK_BATCH_THRESHOLD` (predefinita `3`; imposta `0` per disabilitare il raggruppamento).

---

## 7. Webhook di sintesi della roadmap (`roadmap.summarized`)

Invia sintesi periodiche o su richiesta orientate al pubblico (`engineering` o `stakeholders`) direttamente su Teams, Slack, Discord o JSON — tramite l'Incubator oppure in modalità standalone da repository Git-only:

```bash
# 1. Fan-out Incubator: invia a tutti i webhook sottoscritti a roadmap.summarized (o '*')
spechatch roadmap summarize --since 7d --audience stakeholders --notify

# 2. Invio mirato a un singolo webhook registrato (evita il fan-out su '*')
spechatch roadmap summarize --since 7d --audience stakeholders --notify --webhook whk_01abc...

# 3. Raggruppa la scheda in "Shipped Epics" + "Recent Highlights" (predefinito: --mode chronological)
spechatch roadmap summarize --since 7d --audience stakeholders --mode grouped --sort newest --notify

# 4. Invio standalone Git-only (nessun server Incubator richiesto)
spechatch roadmap summarize --since 7d --audience stakeholders \
  --webhook-url "https://prod-xx.westeurope.logic.azure.com/workflows/..." \
  --webhook-format teams \
  --webhook-secret "my-shared-hmac-secret"
```

- **Finestre relative o esplicite:** Usa `--since 7d` (`2w`, `1m`) per cron settimanali o `--from YYYY-MM-DD --to YYYY-MM-DD`.
- **Schede compatte:** Le evidenze sono limitate a 10 voci con suffisso `+ N more shipped item(s)` per rimanere leggibili su Teams/Slack/Discord.
- **Protezione SSRF:** Sia l'Incubator sia `--webhook-url` bloccano schemi non HTTP(S), endpoint di metadati cloud e indirizzi link-local.

---

## 8. Verifica delle firme HMAC-SHA256 (ricevitori personalizzati)

Quando un webhook è configurato con `--secret`, `spechatch` firma il corpo JSON grezzo della richiesta e invia:

- `X-Spechatch-Event`: nome dell'evento (es. `spec.regressed`)
- `X-Spechatch-Signature`: `sha256=<hex_digest>`

Verifica le firme in Python:

```python
import hashlib
import hmac


def verify_signature(raw_body: bytes, header_sig: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header_sig)
```
