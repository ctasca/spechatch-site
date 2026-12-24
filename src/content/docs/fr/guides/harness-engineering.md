---
title: "Harness Engineering (Leçons, Invalidation et Boucles de Réparation)"
description: "Leçons apprises LL-* avec correspondance JUnit error_signature, invalidation sélective en amont sur depends_on:, boucles de réparation bornées, détection de blocage et --review-package."
---
> *"Le prompting lance un agent. Un harness déterministe maintient une équipe d'agents précise, bornée et capable de capitaliser sur des mois."*

Introduit au fil de l'**Epic `E-0010`** (`000132`–`000134`), **`000135`**, **`000136`** et **`000137`** (`v0.121.0`–`v0.125.2`), le niveau **Harness Engineering** de SpecHatch fait évoluer le Développement Piloté par Spécifications (SDD) au-delà des prompts statiques vers un harness déterministe en boucle fermée, avec **zéro appel LLM** :

1. **Mémoire cumulative (`LL-*` Lessons Learned) :** Leçons rétrospectives ciblées par fichiers qui remontent automatiquement dans `spechatch_context`, reconnaissent les échecs JUnit via `error_signature`, se synchronisent avec l'Incubator et le Live Spec Board, et peuvent être promues en décisions `DEC-*` ou règles de dépôt.
2. **Invalidation sélective en amont (`needs_revalidation`) :** Suivi par empreinte SHA-256 sur les arêtes `depends_on:` afin que la révision d'une spécification amont ne signale chirurgicalement que les spécifications aval impactées au lieu de tout ré-auditer.
3. **Boucle de réparation bornée, détection de blocage et Human Review Package :** Plafonds déterministes de tentatives (`max_attempts`), détection d'échecs identiques répétés (`stall_threshold`), escalade `needs_human` et dossier de revue en une commande (`spechatch understand <id> --review-package`).

<pre class="mermaid">
flowchart LR
    CTX["1. Contexte ciblé&lt;br/&gt;spechatch_context&lt;br/&gt;DEC-* actives + LL-* pertinentes"]
    IMPL["2. L'agent implémente&lt;br/&gt;Cadré par specs et règles"]
    VERIFY["3. Vérifie et teste&lt;br/&gt;spechatch verify / test run&lt;br/&gt;JUnit error_signature -&gt; LL-*"]
    LOOP{"4. Boucle de réparation&lt;br/&gt;accepted | repair_needed&lt;br/&gt;blocked | exhausted"}
    REV["5. Révision amont&lt;br/&gt;spechatch revise&lt;br/&gt;depends_on -&gt; needs_revalidation"]
    HUMAN["6. Passage à l'humain&lt;br/&gt;spechatch understand --review-package&lt;br/&gt;spechatch lessons add / revalidate"]

    CTX --&gt; IMPL --&gt; VERIFY --&gt; LOOP
    LOOP -- "repair_needed" --&gt; IMPL
    LOOP -- "blocked / exhausted (needs_human)" --&gt; HUMAN
    LOOP -- "accepted" --&gt; REV
    REV -- "specs aval obsolètes" --&gt; HUMAN
    HUMAN -- "nouvelle LL-* / hash revalidé" --&gt; CTX
</pre>

---

## 1. Pilier 1 — Leçons apprises rétrospectives (`LL-*`) et mémoire cumulative

*Implémenté dans l'Epic `E-0010` : `000132` (cœur local), `000133` (correspondance JUnit `error_signature`), `000134` (synchronisation Incubator et Live Board).*

Les décisions d'architecture (`DEC-*`) capturent *des choix de conception délibérés et les alternatives rejetées*. Les **Leçons Apprises (`LL-*`)** capturent *les pièges opérationnels, modes d'échec récurrents et enseignements de débogage* liés à des chemins précis afin qu'aucune session future ne répète la même erreur.

### 1.1 Fichiers autonomes de leçons (`specs/lessons/LL-*.md`)

Les leçons vivent dans Git sous `paths.lessons_dir` (par défaut : `specs/lessons/`) avec un frontmatter YAML validé par Pydantic :

```yaml
---
id: LL-0001
title: Keep spechatch.project.yml in sync when adding ProjectConfig fields
status: active                       # active | retired | promoted
severity: high                       # low | medium | high | critical
scope:
  - src/spechatch/config.py
  - spechatch.project.yml
error_signature: "ValidationError.*ProjectConfig"
source_spec: '000136'
tags:
  - config
  - dogfooding
promoted_to: null                    # ID DEC-* ou chemin de règle après promotion
created: '2026-12-24 09:10'
updated: '2026-12-24 09:10'
---

## What Happened
Adding new fields to `VerifyConfig` without updating `spechatch.project.yml` left defaults implicit.

## Prevention / Rule of Thumb
Whenever a spec introduces new `ProjectConfig` keys, explicitly declare them in `spechatch.project.yml` and update `docs/project-config-reference.md`.
```

### 1.2 Flux CLI (`spechatch lessons`)

```bash
# Enregistrer une nouvelle leçon rétrospective (synchronisée avec Incubator si auto_sync=true)
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value" \
  --source-spec 000134 \
  --tags mysql,migrations

# Lister les leçons actives (filtrables par scope, sévérité, tag ou statut)
spechatch lessons list
spechatch lessons list --scope "src/spechatch/incubator/**" --severity high --json

# Retirer une leçon lorsque le piège sous-jacent est définitivement résolu
spechatch lessons retire LL-0001

# Promouvoir une leçon éprouvée en décision DEC-* ou règle permanente
spechatch lessons promote LL-0001 --to DEC-0002
```

### 1.3 Correspondance automatique JUnit `error_signature` (`000133`)

Lorsque `spechatch test run` ou l'outil MCP `spechatch_test_run` exécute vos tests et analyse les échecs JUnit XML, SpecHatch compare automatiquement le message et la stack trace (`JUnitCase.details`) avec l'`error_signature` de chaque leçon active (regex ou sous-chaîne) :

- Les leçons correspondantes sont renvoyées directement dans **`matched_lessons`** dans la sortie JSON CLI et les réponses MCP.
- Les agents reçoivent immédiatement le correctif déjà documenté sans répéter de boucles de débogage infructueuses.

### 1.4 Injection de contexte, Incubator et Live Spec Board (`000134`)

- **MCP `spechatch_context` :** Renvoie automatiquement `active_lessons` classées par pertinence de fichiers (`focus_paths`), aux côtés des décisions `DEC-*` actives.
- **Serveur Incubator :** Stocke les leçons dans la table `spechatch_lessons` (migration Alembic `0014_lessons_ledger.py`, compatible MySQL/MariaDB/PostgreSQL/SQLite) avec les endpoints RBAC (`developer+`) `GET/PUT/POST /api/spechatch/v1/projects/{slug}/lessons`, retry sur `IntegrityError` et événements SSE post-commit `lesson.created` / `lesson.updated`.
- **Live Spec Board :** Onglet dédié **Lessons** avec pastilles de sévérité (`critical`, `high`, `medium`, `low`), recherche, chips de portée et mises à jour SSE en temps réel.
- **`specs/ROADMAP.md` :** Inclut automatiquement un tableau `## Lessons Learned` synchronisé par `spechatch roadmap sync`.

---

## 2. Pilier 2 — Invalidation sélective en amont (`needs_revalidation`)

*Implémenté dans la Spec `000135` (`v0.124.0`).*

Dans un dépôt réel, les spécifications dépendent d'autres spécifications via `depends_on:`. Lorsqu'une spécification amont évolue après merge (`spechatch revise` ou édition directe), les spécifications aval vérifiées sur l'ancien contrat peuvent dériver silencieusement — tandis que tout revérifier est lent et bruyant.

SpecHatch résout ce problème de manière déterministe via une **invalidation amont par empreinte de contenu** :

### 2.1 Fonctionnement de `upstream_hashes`

Le frontmatter de chaque spécification peut mémoriser les empreintes SHA-256 de ses prérequis amont :

```yaml
depends_on:
  - '000132'
  - '000134'
upstream_hashes:
  '000132': sha256:9f86d081884c7d65...
  '000134': sha256:4b227777d4dd1fc6...
```

Lorsque `compute_upstream_invalidation()` s'exécute (parcours protégé contre les cycles sur le graphe `depends_on:`) :
- Il calcule l'empreinte de chaque spécification amont et la compare à `upstream_hashes`.
- Tout écart marque la spécification aval **`needs_revalidation`** (`stale`) avec la liste exacte des IDs amont modifiés.
- Piloté par deux paramètres `verify:` dans `spechatch.project.yml` :
  - `verify.invalidation_depth` : `direct` (par défaut — dépendants directs uniquement) ou `transitive` (propagation sur toute la chaîne).
  - `verify.block_stale_done` : `false` (par défaut — avertissement non bloquant) ou `true` (fait échouer `spechatch verify` si une spec `done` a des changements amont non revalidés).

### 2.2 Revalider les spécifications aval (`spechatch revalidate`)

Après avoir vérifié ou mis à jour une spécification aval signalée, ré-enregistrez ses empreintes :

```bash
# Revalider une seule spécification aval
spechatch revalidate 000136

# Revalider toutes les spécifications stale du dépôt
spechatch revalidate --all

# Prévisualiser sans modifier les fichiers
spechatch revalidate --all --dry-run --json
```

### 2.3 Visibilité dans la CLI, MCP, Roadmap et Live Board

| Surface | Ce qui est affiché |
| :--- | :--- |
| **`spechatch verify`** | Émet des constats `[upstream_stale]` nommant les IDs exacts des specs amont modifiées. |
| **`spechatch_context`** | Expose `stale_specs` pour que les agents sachent qu'une dépendance a bougé avant de coder. |
| **`specs/ROADMAP.md`** | Signale les lignes affectées comme stale dans le tableau généré. |
| **Incubator et Live Board** | `spechatch revise` publie un événement SSE post-commit `spec.needs_revalidation` ; les cartes affichent le chip **`stale`** et des arêtes surlignées dans le graphe. |

---

## 3. Pilier 3 — Boucle de réparation bornée, détection de blocage et Human Review Package

*Implémenté dans la Spec `000136` (`v0.125.0`).*

Les agents autonomes tombent souvent dans des boucles de correction coûteuses et improductives — relançant 10+ fois la même vérification en échec avec des retouches mineures qui produisent exactement la même erreur.

SpecHatch introduit une **machine à états locale et déterministe** (`src/spechatch/repair_loop.py`) ainsi qu'un **Human Review Package en une commande** pour des passages de relais propres.

### 3.1 États de la boucle et escalade

Chaque évaluation de `spechatch verify --spec <id>` ou `spechatch_verify(spec_id=...)` enregistre la tentative dans `.spechatch/runs/<spec_id>.json` (ignoré par Git) et calcule un statut déterministe :

| Statut | Signification | `needs_human` |
| :--- | :--- | :--- |
| **`accepted`** | Vérification réussie avec 0 constat bloquant. Le compteur est réinitialisé. | `false` |
| **`repair_needed`** | Des constats nouveaux ou différents subsistent et le compteur reste sous `max_attempts`. L'agent peut réessayer. | `false` |
| **`blocked`** | **Blocage détecté :** la même signature triée de constats s'est répétée `stall_threshold` fois de suite. | `true` |
| **`exhausted`** | Le plafond `max_attempts` est atteint sans réussir la vérification. | `true` |

Lorsque `needs_human: true` est levé :
- `spechatch_verify` et `spechatch_context` exposent `repair_loop` afin que l'agent **cesse de boucler** et escalade vers un humain.
- Le Live Spec Board affiche le badge **`needs_human`** sur la carte concernée.

### 3.2 Limites globales et par spécification

Configurez les valeurs par défaut du dépôt dans `spechatch.project.yml` :

```yaml
verify:
  max_attempts: 5        # Tentatives échouées consécutives avant 'exhausted'
  stall_threshold: 2     # Signatures identiques consécutives avant 'blocked'
```

Surchargez les limites pour une spécification particulière dans son frontmatter :

```yaml
limits:
  max_attempts: 3
  stall_threshold: 2
```

### 3.3 Human Review Package en une commande (`spechatch understand --review-package`)

Lorsqu'un agent atteint un point de validation humain (`approved`, `done`) ou escalade avec `needs_human: true`, générez un dossier de revue complet en une seule commande :

```bash
# Afficher le dossier de revue Markdown sur stdout
spechatch understand 000136 --review-package

# Émettre un JSON structuré (pour commentaires PR, CI ou tableaux de bord)
spechatch understand 000136 --review-package --json

# Écrire le dossier dans un fichier
spechatch understand 000136 --review-package -o review-000136.md
```

Le dossier regroupe :
1. L'intention de la spécification, le statut, la version cible et l'avancement des Critères d'Acceptation BDD (`validés / totaux`).
2. Les tests liés et le dernier état de vérification / boucle de réparation (`status`, `attempts`, `needs_human`, derniers constats).
3. L'état des dépendances amont (`upstream_hashes` / `needs_revalidation`).
4. Les décisions d'architecture `DEC-*` actives et les leçons `LL-*` pertinentes.
5. La branche Git courante et le résumé du diff.

---

## 4. Configuration complète dans `spechatch.project.yml`

Les trois piliers se configurent de manière déclarative dans `spechatch.project.yml` (avec des valeurs par défaut sûres) :

```yaml
paths:
  specs_dir: specs
  decisions_dir: specs/decisions
  lessons_dir: specs/lessons         # Pilier 1 : répertoire des leçons LL-*

counters:
  lesson:
    counter: lesson
    prefix: LL-
    start: 1
    pad: 4                           # Produit LL-0001, LL-0002, ...
    step: 1

verify:
  live_spec_drift: false
  strict_scope: false
  lint_tests: true
  invalidation_depth: direct         # Pilier 2 : direct | transitive
  block_stale_done: false            # Pilier 2 : true bloque verify sur les specs 'done' stale
  max_attempts: 5                    # Pilier 3 : plafond de tentatives de la boucle
  stall_threshold: 2                 # Pilier 3 : seuil de blocage sur constats identiques
```

---

## 5. Concurrence multi-développeurs et dogfooding (`000137`, `DEC-0001`, `LL-0001`)

Les trois piliers de Harness Engineering sont utilisés au quotidien dans le dépôt `spechatch` et testés sous charge concurrente multi-développeurs :

- **`DEC-0001`** ([`specs/decisions/DEC-0001-...md`](https://github.com/ctasca/spechatch/blob/main/specs/decisions/DEC-0001-require-multi-developer-concurrency-simulation-c.md)) impose que chaque fonctionnalité Incubator, MCP et Live Board soit couverte dans `tests/test_concurrent_mcp_incubator_simulation.py` sur **SQLite, PostgreSQL, MySQL et MariaDB** en CI — vérifiant les upserts concurrents de `LL-*`, `matched_lessons` JUnit, `revise` → SSE `spec.needs_revalidation` et l'escalade `repair_loop`.
- **`LL-0001`** ([`specs/lessons/LL-0001-...md`](https://github.com/ctasca/spechatch/blob/main/specs/lessons/LL-0001-keep-spechatch-project-yml-in-sync-when-adding-p.md)) garantit que `spechatch.project.yml` reste toujours synchronisé dès que de nouveaux champs sont ajoutés à `ProjectConfig`.

---

## Guides associés

- **[Décisions d'Architecture](/fr/guides/architectural-decisions/)** — Décisions `DEC-*`, alternatives rejetées et garde-fous anti-obsolescence
- **[Ingénierie de Cycle de Vie Guidée par la Vérité (TDLE)](/fr/guides/truth-driven-lifecycle-engineering/)** — Linting statique anti-fake-green et Release Truth Bundles SHA-256 (`spechatch attest`)
- **[Agents IA et MCP natif](/fr/guides/ai-agents-and-mcp/)** — `spechatch_context`, `spechatch_verify`, `spechatch_test_run` et skills intégrées (`spechatch-lessons`, `spechatch-decisions`)
- **[Référence complète de la CLI](/fr/guides/cli-reference/)** — Tous les drapeaux de `spechatch lessons`, `spechatch revalidate` et `spechatch understand --review-package`
