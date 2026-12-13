---
title: "Registre des Décisions d'Architecture"
description: "Gardez vos décisions d'architecture vivantes entre sessions IA avec des fichiers autonomes DEC-0001-*.md, assistant interactif ?keyword, retrait sans suppression, garde-fous anti-obsolescence, registre ROADMAP.md et synchro Incubator."
---

> *Les specs disent aux agents IA **quoi** construire. Les décisions expliquent **pourquoi** — et ce qui a été explicitement écarté, afin qu'une nouvelle session ou une session post-compaction ne repropose jamais une impasse.*

<video autoplay loop muted playsinline controls style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/architectural-decisions.mp4" type="video/mp4" />
</video>

---

## 1. Pourquoi une Mémoire des Décisions d'Architecture ?

La plupart des outils SDD ne suivent que *ce qu'il faut* construire. Deux semaines plus tard, un nouvel agent IA ouvre votre dépôt, se dit *"Redis / une autre abstraction serait plus propre ici"* et défait silencieusement une contrainte délibérée — alors que tous les tests unitaires restent verts.

`spechatch decisions` résout ce problème avec un **Registre des Décisions d'Architecture en deux couches** :

1. **Couche 1 — Guidage contextuel (MCP `spechatch_context`) :** Chaque nouvelle session IA reçoit automatiquement uniquement les décisions **`active`** (priorisées par périmètre de fichiers), sans polluer les prompts avec l'historique obsolète.
2. **Couche 2 — Garde-fous déterministes (CLI & hooks Git) :** `spechatch verify --staged` affiche un avertissement non bloquant lorsqu'un diff touche un fichier gouverné, `verify` & `doctor` signalent les scopes obsolètes à 0 fichier, et `spechatch test` impose le format de compteur strict et l'intégrité référentielle.

---

## 2. Configuration et Stockage (`spechatch.project.yml`)

Les décisions vivent dans Git aux côtés de vos specs, sans aucun serveur requis :

```yaml
paths:
  specs_dir: specs
  decisions_dir: specs/decisions     # Par défaut : <paths.specs_dir>/decisions

counters:
  decision:
    counter: decision
    prefix: DEC-
    start: 1
    pad: 4                           # Génère DEC-0001, DEC-0002, ...
    step: 1
```

Par défaut, `spechatch decisions add` crée un fichier Markdown autonome (`specs/decisions/DEC-0001-<slug>.md`) avec frontmatter YAML structuré et justification détaillée optionnelle. Des modèles localisés en 5 langues (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`) sont inclus, surchargeables via `.spechatch/templates/decision.md`, tout en conservant 100 % de compatibilité avec le mode `--inline`.

---

## 3. Création et Consultation

```bash
# Assistant interactif avec recherche ?keyword, complétion Tab et aperçu glob en direct
spechatch decisions add -i

# Création non interactive liée à une ou plusieurs specs
spechatch decisions add \
  --choice "Utiliser pydantic-settings pour toutes les variables SPECHATCH_*" \
  --rejected "os.getenv() direct" \
  --reason "Validation typée centralisée et isolation des tests" \
  --scope "src/spechatch/**" \
  --specs 000070,000073

# Inspecter la justification complète, les specs impactées et les fichiers correspondants
spechatch decisions show DEC-0001

# Lister les décisions actives (filtrables par --status, --file, --spec, --json)
spechatch decisions list --file src/payments/idempotency.py
```

---

## 4. Retrait sans Suppression (`supersede` & `deprecate`)

Dans `spechatch`, **retirer une décision ne la supprime jamais**. La piste d'audit reste intacte dans Git et dans la section repliée de `ROADMAP.md`, tandis que les décisions retirées sont immédiatement exclues des prompts d'agents IA.

```bash
spechatch decisions supersede DEC-0001 --by DEC-0002
spechatch decisions deprecate DEC-0003 --reason "Adaptateur webhook XML supprimé"
```

`spechatch mcp` expose volontairement `active_decisions` en **lecture seule** via `spechatch_context` et ne fournit aucun outil MCP de mutation : le retrait passe toujours par Git et une revue humaine.

---

## 5. Garde-fous Anti-Obsolescence, `ROADMAP.md` & Synchro Incubator

- **`spechatch verify --staged` :** Rappel non bloquant lorsqu'un commit touche un fichier gouverné par une décision active.
- **Détection de scopes obsolètes (`verify`, `doctor`) :** Avertit lorsqu'un glob `scope:` actif ne correspond à **0 fichier** dans le dépôt.
- **Validation stricte (`test`, `verify`) :** Erreurs sur IDs mal formatés (`DEC-001` avec `pad: 4`), doublons, `specs:` inconnues ou cycles `superseded_by`.
- **`ROADMAP.md` & `roadmap summarize` :** `spechatch roadmap sync` génère automatiquement le tableau `## Décisions d'Architecture` (+ `<details>` pour les décisions retirées) en 5 langues ; `roadmap summarize` inclut les décisions de la période filtrée.
- **Incubator optionnel :** Compteurs atomiques inter-branches sur `spec_counters` (`counter_name="decision"`), synchronisation automatique via `decisions`, `sync` et `roadmap sync` (0 nouvel outil MCP) et webhooks `decision.created`, `decision.superseded`, `decision.deprecated` uniquement sur transitions d'état réelles.
