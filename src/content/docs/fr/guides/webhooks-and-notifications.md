---
title: "Webhooks & Notifications"
description: "Diffusez des alertes signées HMAC-SHA256 de cycle de vie, de régression et d'incrémentation de version vers Slack, Discord, Microsoft Teams ou des points de terminaison personnalisés."
---
L'Incubator envoie de manière asynchrone des webhooks **signés HMAC-SHA256** et filtrés par événement dès qu'un événement clé de spécification, de santé des tests ou de version se produit — avec des cartes enrichies intégrées pour **Slack**, **Discord** et **Microsoft Teams**, ainsi que des modèles locaux personnalisés en JSON/Markdown.


---

## 1. Événements pris en charge

| Événement | Déclencheur |
| :--- | :--- |
| `roadmap.upserted` | Spécification créée ou changement de statut/version (les resynchronisations de métadonnées seules sont dédupliquées). |
| `roadmap.summarized` | Synthèse de feuille de route envoyée à la demande ou planifiée via `spechatch roadmap summarize --notify` (ou `--webhook-url`). |
| `decision.created` / `decision.superseded` / `decision.deprecated` | Décision d'architecture (`DEC-*`) enregistrée, remplacée ou dépréciée dans l'Incubator. |
| `spec.claimed` / `spec.released` | Un développeur ou un agent acquiert ou libère un bail consultatif souple avec TTL. |
| `spec.approved` | Approbation humaine d'un jalon enregistrée (`spechatch approve`). |
| `spec.revised` | Révision vivante ouverte avec un delta de changement (`spechatch revise`). |
| `spec.regressed` / `spec.recovered` | L'ingestion JUnit CI/locale détecte une spécification en échec ou un correctif ultérieur (groupés dès ≥ `SPECHATCH_WEBHOOK_BATCH_THRESHOLD`). |
| `spec.abandoned` | Spécification explicitement marquée `abandoned`. |
| `version.bumped` | Version atomique du projet incrémentée via `spechatch version bump --remote` ou `spechatch_version`. |
| `webhook.ping` | Test manuel de connectivité (`spechatch webhook test <id>`). |

---

## 2. Enregistrer un webhook (`slack`, `discord`, `teams` ou `json`)

Enregistrez les webhooks d'un projet avec `spechatch webhook add` (nécessite le rôle `maintainer+` ou `superuser`) :

```bash
# Microsoft Teams (URL de webhook entrant Power Automate Workflows)
spechatch webhook add "https://prod-xx.westeurope.logic.azure.com/workflows/..." \
  --format teams \
  --events roadmap.upserted,spec.regressed,spec.approved,version.bumped

# Webhook entrant Slack
spechatch webhook add "https://hooks.slack.com/services/T000/B000/XXXX" \
  --format slack \
  --events spec.regressed,spec.recovered,spec.approved,version.bumped

# Webhook Discord
spechatch webhook add "https://discord.com/api/webhooks/123456/abcdef" \
  --format discord \
  --events roadmap.upserted,spec.regressed

# JSON brut avec secret de signature HMAC-SHA256
spechatch webhook add "https://ci.example.com/hooks/spechatch" \
  --format json \
  --secret "my-shared-hmac-secret"
```

### Cartes enrichies intégrées en action

Prêt à l'emploi, `--format teams` génère des Adaptive Cards Microsoft Teams épurées affichant l'identifiant de la spécification, le titre, l'événement, le type, la transition de statut (`draft → done`), la version et l'acteur :

![Adaptive Cards Microsoft Teams envoyées par les webhooks spechatch](/images/teams-webhook-cards.png)

---

## 3. Tester, inspecter les livraisons et gérer les webhooks

Chaque webhook conserve un journal glissant des 50 dernières livraisons avec les codes de statut HTTP, les latences et les messages d'erreur :

```bash
# Lister les webhooks du projet (les secrets ne sont jamais exposés)
spechatch webhook list

# Envoyer un ping synchrone pour vérifier la connectivité
spechatch webhook test whk_01abc...

# Inspecter les livraisons récentes
spechatch webhook deliveries whk_01abc... --limit 20

# Mettre en pause temporairement ou réactiver un webhook
spechatch webhook toggle whk_01abc... --disable
spechatch webhook toggle whk_01abc... --enable

# Supprimer un webhook
spechatch webhook delete whk_01abc...
```

---

## 4. Modèles de charge utile locaux personnalisés (`--template`)

Besoin de mises en page Slack Block Kit personnalisées, de boutons Teams Adaptive Card ou d'un JSON sur mesure pour une automatisation interne ? Passez `--template <file>` à `add` ou `update`.

Variables de modèle disponibles :
- `{{event}}`, `{{project}}`, `{{spec_id}}`, `{{title}}`, `{{kind}}`
- `{{status}}`, `{{previous_status}}`, `{{status_transition}}`
- `{{version}}`, `{{actor}}`, `{{next_action}}`, `{{timestamp}}`

Exemple de modèle JSON personnalisé (`webhook-card.json`) :

```json
{
  "text": "[{{project}}] {{spec_id}} — {{title}} ({{status_transition}} @ v{{version}}) by {{actor}}"
}
```

Appliquez ou supprimez un modèle personnalisé à tout moment :

```bash
# Attacher un modèle personnalisé à un webhook existant
spechatch webhook update whk_01abc... --template webhook-card.json

# Revenir au préréglage de format intégré
spechatch webhook update whk_01abc... --clear-template
```

---

## 6. Synthèses groupées des régressions et rétablissements de tests

Lorsqu'une seule exécution JUnit affecte plusieurs spécifications simultanément, l'Incubator regroupe automatiquement les événements `spec.regressed` ou `spec.recovered` en une seule carte dès que le seuil `SPECHATCH_WEBHOOK_BATCH_THRESHOLD` est atteint (par défaut `3` ; `0` pour désactiver le regroupement).

---

## 7. Webhooks de synthèse de feuille de route (`roadmap.summarized`)

Envoyez des synthèses périodiques ou à la demande adaptées à l'audience (`engineering` ou `stakeholders`) directement vers Teams, Slack, Discord ou JSON — via l'Incubator ou en mode autonome depuis un dépôt Git-only :

```bash
# 1. Diffusion Incubator : envoie aux webhooks abonnés à roadmap.summarized (ou '*')
spechatch roadmap summarize --since 7d --audience stakeholders --notify

# 2. Cible un seul webhook enregistré (contourne la diffusion '*')
spechatch roadmap summarize --since 7d --audience stakeholders --notify --webhook whk_01abc...

# 3. Regroupe la carte en "Shipped Epics" + "Recent Highlights" (par défaut : --mode chronological)
spechatch roadmap summarize --since 7d --audience stakeholders --mode grouped --sort newest --notify

# 4. Envoi autonome Git-only (aucun serveur Incubator requis)
spechatch roadmap summarize --since 7d --audience stakeholders \
  --webhook-url "https://prod-xx.westeurope.logic.azure.com/workflows/..." \
  --webhook-format teams \
  --webhook-secret "my-shared-hmac-secret"
```

- **Fenêtres relatives ou explicites :** Utilisez `--since 7d` (`2w`, `1m`) pour les crons hebdomadaires ou `--from YYYY-MM-DD --to YYYY-MM-DD`.
- **Cartes concises :** Les points forts sont plafonnés à 10 éléments avec un suffixe `+ N more shipped item(s)` pour rester lisibles sur Teams/Slack/Discord.
- **Protection SSRF :** L'Incubator comme `--webhook-url` bloquent les schémas non HTTP(S), les endpoints de métadonnées cloud et les adresses link-local.

---

## 8. Vérifier les signatures HMAC-SHA256 (récepteurs personnalisés)

Lorsqu'un webhook est configuré avec `--secret`, `spechatch` signe le corps brut de la requête JSON et envoie :

- `X-Spechatch-Event` : nom de l'événement (par ex. `spec.regressed`)
- `X-Spechatch-Signature` : `sha256=<hex_digest>`

Vérifiez les signatures en Python :

```python
import hashlib
import hmac


def verify_signature(raw_body: bytes, header_sig: str, secret: str) -> bool:
    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, header_sig)
```
