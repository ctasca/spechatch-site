---
title: "Sécurité des agents IA et défense contre le Prompt Injection"
description: "Architecture de défense en profondeur pour les agents de codage IA : analyse pré-installation et statique du prompt injection, compilateur de politiques Sandbox multi-IDE, SARIF 2.1.0, approbations humaines uniquement et limites connues."
---
---

## 1. Présentation du projet

**SpecHatch** (`spechatch`) est une CLI open-source Git-first pour le Spec-Driven Development (SDD) ainsi qu'un serveur natif Model Context Protocol (MCP) à 11 outils conçu pour les équipes développant avec des agents de codage IA (Cursor, Claude Code, Codex, GitHub Copilot, Antigravity, Windsurf, Cline, Roo et Continue).

**Le problème adressé :** les agents de codage IA modernes ingèrent automatiquement les instructions du dépôt (`.cursor/rules/`, `.claude/`, `.agents/`, `CLAUDE.md`, `AGENTS.md`, `specs/`), installent des packs communautaires de skills et règles, exécutent des commandes terminal et modifient le code. Cela crée deux risques étroitement liés :

1. **Prompt Injection indirect et empoisonnement de la chaîne d'approvisionnement (OWASP LLM01) :** des instructions malveillantes ou dissimulées dans des packs tiers, des diffs de PR, des spécifications Markdown ou des fichiers de règles (y compris des caractères Unicode invisibles bidirectionnels/de largeur nulle ou des charges `curl | sh`) peuvent détourner un agent pour exfiltrer des secrets ou exécuter des commandes non autorisées.
2. **Exécution non contrainte d'outils et dérive silencieuse :** sans sandboxes IDE à moindre privilège, points d'entrée canoniques pour les commandes et jalons d'approbation strictement humains, un agent compromis ou en dérive peut contourner les vérifications, altérer les garde-fous du dépôt ou s'auto-approuver.

---

## 2. Approche du défi et emplacement des garde-fous

Plutôt que de reposer uniquement sur des classificateurs LLM probabilistes à l'exécution, SpecHatch applique une **défense en profondeur déterministe et sans LLM** sur quatre couches distinctes du cycle de vie du codage assisté par IA :

<pre class="mermaid">
flowchart LR
    A["Dépôt / Pack non fiable&lt;br/&gt;(règles, skills, specs, PR)"] --&gt; B["Couche 1 : Analyse statique &amp; pré-install&lt;br/&gt;spechatch security audit&lt;br/&gt;spechatch agents market"]
    B --&gt; C["Couche 2 : Compilateur Sandbox IDE&lt;br/&gt;spechatch sandbox compile&lt;br/&gt;(chemins, réseau, env, cmd)"]
    C --&gt; D["Couche 3 : Porte pré-commit &amp; CI&lt;br/&gt;spechatch verify --staged&lt;br/&gt;spechatch security scan (SARIF)"]
    D --&gt; E["Couche 4 : Approbation humaine&lt;br/&gt;actor_type=human + RBAC&lt;br/&gt;auth_audit_events immuable"]
</pre>

### Couche 1 — Séparer les instructions du contenu non fiable (Analyse pré-installation et statique)
- **Où elle agit :** avant l'installation de packs tiers (`spechatch agents market`) et en continu sur les fichiers locaux et en CI (`spechatch security audit --category ai-rules`).
- **Ce qu'elle détecte :**
  - Caractères Unicode cachés (substitutions bidirectionnelles, espaces/ligatures de largeur nulle, caractères tag) dissimulés dans `.agents/`, `.cursor/`, `.claude/`, `CLAUDE.md`, `AGENTS.md` et `specs/`.
  - Motifs d'exécution shell non sécurisés (`curl ... | sh`, `wget ... | bash`, pipes destructeurs) intégrés dans des règles ou skills d'agents.
  - Identifiants exposés (`shk_*`, clés AWS, en-têtes de clés privées, URL de webhooks, URI de bases non locales avec mot de passe) dans `spechatch.project.yml`, les specs et les fichiers de l'espace de travail (`--category secrets`), ainsi que les GitHub Actions non épinglées par SHA et les permissions CI `write-all` (`--category ci`).
  - La suppression en ligne des faux positifs est explicite et traçable (`<!-- spechatch-security-ignore -->`).

### Couche 2 — Autorisation des appels d'outils et confinement du rayon d'impact (IDE Sandbox Policy Compiler)
- **Où elle agit :** à la frontière d'exécution de l'IDE via des politiques déclaratives définies dans `spechatch.project.yml` (`sandbox:`) et compilées avec `spechatch sandbox compile` vers les formats natifs de chaque IDE (`claude-code`, `cursor`, `codex`, `jetbrains`, `vscode`).
- **Ce qu'elle impose :**
  - `writable_paths` : restreint les répertoires qu'un agent peut modifier.
  - `network.mode: allowlist` + `allowed_domains` : bloque les exfiltrations sortantes arbitraires.
  - `deny_env_vars` : empêche les variables d'environnement sensibles (ex. `AWS_SECRET_ACCESS_KEY`) d'atteindre les sous-processus de l'agent.
  - `allowed_executables` et `commands.forbid_raw` : limite l'exécution aux seuls points d'entrée canoniques déclarés (ex. `make test`, `uv run pytest`).
  - `fail_if_unavailable: true` : échoue de façon fermée si le bac à sable ne peut pas être appliqué.
  - **Réduction de la surface MCP :** `spechatch mcp --profile core` réduit les outils MCP exposés aux 5 outils essentiels du cycle de vie (contre 11 en `full`), avec garde-fous en lecture seule sur les outils d'orientation (`spechatch_context`, `spechatch_doctor`, `spechatch_verify`).

### Couche 3 — Vérification pré-commit et CI avec décisions de sécurité visibles
- **Où elle agit :** localement via les hooks pré-commit Git (`spechatch verify --staged`) et dans les pipelines CI/CD (`spechatch security audit` / `spechatch security scan`).
- **Ce qu'elle rend visible :**
  - Chaque constat comporte un code de règle déterministe, une sévérité (`critical`, `high`, `medium`, `low`), le chemin exact du fichier, le numéro de ligne et une recommandation de remédiation.
  - Prend en charge les sorties lisibles par machine **JSON** et **SARIF 2.1.0** (`--sarif -o security.sarif`) pour les alertes natives GitHub Code Scanning.
  - `spechatch security scan --include-audit` fusionne l'audit intégré Couche 1 avec les scanners externes Couche 2 (`ruff`, `pip-audit`, `bandit`, `gitleaks`, etc.) sous une politique unifiée `--fail-on`.
  - `spechatch verify --staged` bloque les dérives non approuvées entre spécifications et code, les violations de décisions d'architecture (`DEC-*`) et les liens vers des tests inexistants.

### Couche 4 — Jalons d'approbation humaine et piste d'audit immuable (Incubator optionnel pour équipes)
- **Où elle agit :** aux jalons de promotion du cycle de vie (`approved`, `done`) sur le serveur Incubator (`SPECHATCH_AUTH_ENABLED=true` par défaut).
- **Ce qu'elle impose :**
  - Les clés API portent un `actor_type` typé (`human`, `agent`, `ci`). Les transitions exigeant une validation humaine (`spechatch approve`) sont **strictement refusées** pour les clés `agent` et `ci` (`403 Forbidden`) et liées cryptographiquement à `content_hash` et `constitution_hash`.
  - Toute opération privilégiée (création/révocation d'utilisateurs et clés, changement de rôle, approbations) est consignée dans la table immuable `auth_audit_events` (`spechatch incubator audit`).

---

## 3. Éléments de preuve

### Vérification locale reproductible
Installez et exécutez les garde-fous de sécurité directement sur n'importe quel dépôt (y compris SpecHatch lui-même) :

```bash
pip install "spechatch[mcp]"

# Couche 1 : Audit statique SDD, secrets, prompt injection dans les règles IA et workflows CI
spechatch security audit
spechatch security audit --category ai-rules --fail-on medium --json

# Couche 1 + Couche 2 : Export SARIF 2.1.0 unifié pour GitHub Code Scanning
spechatch security scan --include-audit --sarif -o security.sarif

# Couche 2 : Compiler les politiques sandbox canoniques pour les IDE IA (aperçu dry-run)
spechatch sandbox compile --dry-run

# Couche 3 : Contrôle pré-commit de dérive des specs et décisions d'architecture
spechatch verify --staged
```

### Suites de tests automatisées et spécifications publiées
Le dépôt SpecHatch inclut **454 tests automatisés** (`make check` : `ruff`, `mypy --strict`, `pytest`), dont des suites dédiées à la sécurité et leurs spécifications :

| Domaine | Suite de tests automatisée | Spec / Documentation |
| :--- | :--- | :--- |
| **Audit statique et règles IA Couche 1 (Unicode caché, secrets, SARIF)** | [`tests/test_security_audit.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_security_audit.py) | [`specs/000087-*`](https://github.com/ctasca/spechatch/tree/main/specs) |
| **Orchestration scanners externes Couche 2 et fusion SARIF** | [`tests/test_security_scan.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_security_scan.py) | [`Référence spechatch.project.yml`](/fr/guides/project-config-reference/) |
| **Compilateur de politiques Sandbox multi-IDE** | [`tests/test_sandbox_compiler.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_sandbox_compiler.py) | [`specs/000096-*`](https://github.com/ctasca/spechatch/tree/main/specs) |
| **Scanner pré-installation prompt injection du Marketplace** | [`tests/test_agents_market.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_agents_market.py) | [`Agents IA et MCP natif`](/fr/guides/ai-agents-and-mcp/) |
| **Auth sécurisée par défaut, RBAC et approbations humaines** | [`tests/test_incubator_security_and_settings.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_incubator_security_and_settings.py) | [`Configuration du Serveur Incubator`](/fr/guides/incubator-setup/) |
| **Isolation des secrets et stockage `0600`** | [`tests/test_secrets.py`](https://github.com/ctasca/spechatch/blob/main/tests/test_secrets.py) | [`SECURITY.md`](https://github.com/ctasca/spechatch/blob/main/SECURITY.md) |

- **Démo produit de 90 secondes (MP4) :** [spechatch.dev/clips/spechatch-demo-captioned.mp4](https://spechatch.dev/clips/spechatch-demo-captioned.mp4)
- **Preuve de dogfooding en direct :** les 160+ spécifications, décisions d'architecture et liens de tests ayant bâti SpecHatch sont accessibles dans [`specs/ROADMAP.md`](https://github.com/ctasca/spechatch/blob/main/specs/ROADMAP.md).

---

## 4. Limites connues et axes d'amélioration

Toute défense de sécurité doit énoncer clairement ses limites :

1. **Couche gouvernance et IDE, pas pare-feu LLM à l'exécution :** SpecHatch n'intervient pas dans le flux de tokens du LLM lors de l'inférence pour classifier des pages web, e-mails ou sorties arbitraires d'outils MCP tiers. Il est conçu pour **compléter** les pare-feu d'exécution en durcissant le dépôt, la chaîne d'approvisionnement des règles, le sandbox IDE et les frontières d'approbation.
2. **Analyse statique heuristique / par motifs :** l'analyse des règles IA de Couche 1 repose sur des règles déterministes (détection Unicode bidi/largeur nulle, pipes shell, regex de secrets). Rapide, explicable et elle-même insensible au prompt injection, elle peut néanmoins présenter des **faux négatifs** face à de l'ingénierie sociale inédite en langage naturel ou des charges sémantiques fortement obfusquées.
3. **Dépendance à l'application par l'IDE :** `spechatch sandbox compile` génère des fichiers de politique à moindre privilège précis pour chaque IDE pris en charge, mais l'application réelle dépend du respect de cette configuration par l'IDE/agent et de l'absence d'options de contournement au lancement.
4. **Modèle de confiance en mode local :** en mode Git purement local (sans le serveur Incubator optionnel), un développeur ou un processus local disposant d'un accès shell illimité peut contourner les hooks Git (`--no-verify`). Imposer `spechatch verify` et `spechatch security audit` sur des branches CI protégées et utiliser le serveur Incubator authentifié comble cet écart pour les équipes.
5. **Améliorations prévues :** étendre les contrôles de politique à l'exécution sur les appels MCP, ajouter une inspection sémantique/AST des scripts de skills et élargir les cibles du compilateur Sandbox à mesure que de nouveaux IDE standardisent des schémas déclaratifs.
