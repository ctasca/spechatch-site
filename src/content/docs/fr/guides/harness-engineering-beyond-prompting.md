---
title: "Harness Engineering : pourquoi le prompting seul échoue pour les équipes d'agents IA"
description: "Dépassez les prompts fragiles et les fichiers d'instructions surchargés. Découvrez comment le harness engineering déterministe—mémoire cumulative, invalidation sélective et boucles bornées—fiabilise les agents IA à l'échelle d'une équipe."
---

Les premiers flux de travail avec des agents IA reposaient sur le **prompt engineering** : affiner la formulation, coller plus de contexte et empiler des règles toujours plus longues dans `CLAUDE.md`, `.cursorrules` ou `AGENTS.md`. Cela fonctionne pour un prototype individuel, mais s'effondre vite lorsqu'une équipe livre en production semaine après semaine.

La raison est structurelle : **les prompts sont consultatifs, pas exécutoires.** Lorsqu'un modèle compacte son contexte, ouvre une nouvelle session ou modifie plusieurs fichiers, les consignes en prose se dégradent en silence. Les équipes de production passent donc du prompt crafting au **harness engineering** : entourer les agents IA de boucles de rétroaction déterministes natives dans Git qui garantissent mémoire, hygiène des dépendances et bornes de réessai en dehors du modèle.

## 1. Où le prompting seul atteint son plafond

Même avec des modèles de pointe, les flux purement basés sur les prompts échouent de trois façons prévisibles :

- **Amnésie entre sessions et inflation des prompts :** À chaque piège subtil (particularité MySQL, fixture instable, bibliothèque rejetée), l'équipe ajoute un paragraphe aux règles globales. En quelques semaines, le fichier grossit de milliers de tokens hors sujet et finit ignoré.
- **Dérive silencieuse en amont :** Lorsqu'un contrat d'API ou une spécification partagée évolue après merge, les fonctionnalités aval continuent de passer des tests obsolètes jusqu'à la casse en production.
- **Boucles de réparation infinies :** Face à une vérification en échec, un agent autonome peut réécrire 10 fois la même fonction en brûlant tokens et contexte tout en reproduisant exactement la même erreur.

## 2. Prompt Engineering vs. Harness Engineering

| Dimension | Prompt Engineering | Harness Engineering déterministe |
| :--- | :--- | :--- |
| **Mémoire entre sessions** | Fichiers globaux en prose qui grossissent jusqu'à être ignorés | Leçons `LL-*` et décisions `DEC-*` ciblées par fichiers, injectées au bon moment |
| **Récupération sur échec de test** | L'agent devine depuis la stack trace | `error_signature` sur JUnit remonte automatiquement les leçons `LL-*` déjà résolues |
| **Changements de dépendances** | Ré-audit manuel ou dérive silencieuse | Empreintes SHA-256 `upstream_hashes` signalant uniquement les specs `depends_on:` obsolètes |
| **Gestion des tentatives** | Boucles ad-hoc jusqu'à Ctrl+C | `max_attempts` + `stall_threshold` déterministes avec escalade `needs_human` |
| **Passage de relais humain** | Le relecteur fouille les chats et les diffs | `--review-package` en une commande regroupant intention, ACs, diff et état de boucle |

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/live-spec-board.mp4" type="video/mp4" />
</video>

## 3. Primitive 1 : Mémoire cumulative ciblée par fichiers

Un véritable harness d'ingénierie capitalise sur les erreurs **sans** transformer votre prompt système en wiki de 10 pages.

Dans SpecHatch, les équipes séparent les **choix d'architecture** (`DEC-*`) des **leçons opérationnelles** (`LL-*`). Chaque leçon est un petit fichier Markdown versionné dans Git sous `specs/lessons/`, lié à des motifs de chemins et à une regex `error_signature` optionnelle :

```bash
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value"
```

Deux mécanismes s'enclenchent automatiquement :

1. **Injection ciblée :** Lorsqu'un agent appelle `spechatch_context`, il ne reçoit que les leçons `LL-*` et décisions `DEC-*` actives pertinentes pour les fichiers qu'il modifie.
2. **Rappel automatique sur échec :** Lorsque `spechatch test run` analyse les échecs JUnit XML, toute stack trace correspondant à `error_signature` remonte la leçon exacte dans `matched_lessons`.

## 4. Primitive 2 : Invalidation sélective en amont

Dans un dépôt où les spécifications dépendent les unes des autres via `depends_on:`, tout revérifier après chaque révision est trop lent, tandis qu'ignorer les spécifications aval garantit la dérive.

SpecHatch enregistre des empreintes SHA-256 (`upstream_hashes`) sur chaque arête `depends_on:`. Lorsqu'une spécification amont est révisée (`spechatch revise`), SpecHatch calcule de manière déterministe quelles spécifications aval deviennent obsolètes (`needs_revalidation`)—dépendants directs (`invalidation_depth: direct`) ou chaîne complète (`transitive`) :

```bash
# Inspecter les specs aval stale dans verify, ROADMAP.md et le Live Board
spechatch verify

# Ré-enregistrer les empreintes amont après confirmation de compatibilité
spechatch revalidate 000136
```

## 5. Primitive 3 : Boucles de réparation bornées et Human Review Package

Les agents autonomes doivent réessayer les corrections *productives* et s'arrêter immédiatement lorsqu'ils tournent en rond.

SpecHatch tient un journal local (ignoré par Git) dans `.spechatch/runs/<spec_id>.json` qui classe chaque `spechatch verify --spec <id>` selon quatre statuts déterministes :

- **`accepted`** : 0 constat bloquant ; le compteur est réinitialisé.
- **`repair_needed`** : Les constats évoluent et le compteur reste sous `max_attempts`.
- **`blocked`** (`needs_human: true`) : La même signature triée de constats s'est répétée `stall_threshold` fois consécutives.
- **`exhausted`** (`needs_human: true`) : Le plafond `max_attempts` est atteint.

Lorsque `needs_human: true` se déclenche—ou à un point de validation humain—une seule commande génère un dossier de revue complet :

```bash
spechatch understand 000136 --review-package
```

Le relecteur obtient en un seul endroit l'avancement des Critères d'Acceptation BDD, les tests liés, l'état de la boucle de réparation, la santé des dépendances amont, le contexte `DEC-*`/`LL-*` actif et le résumé du diff Git.

## 6. Questions fréquentes

### Le harness engineering remplace-t-il le prompt engineering ?
Non : des spécifications claires et des critères d'acceptation précis restent indispensables. Le harness engineering remplace les *rappels fragiles en prose* par des contrôles déterministes (hooks Git, validation de schémas, empreintes de contenu, attribution JUnit et bornes de tentatives).

### Le harness de SpecHatch nécessite-t-il des appels LLM supplémentaires ou un cloud propriétaire ?
Non. La correspondance des leçons, l'invalidation par empreintes amont, la détection de blocage et la génération du dossier de revue sont 100 % déterministes en Python/CLI, avec **zéro appel LLM**, et fonctionnent entièrement hors ligne dans Git.

### Comment cela fonctionne-t-il entre Cursor, Claude Code, Codex et Copilot ?
SpecHatch compile vos règles et skills vers 9 IDE (`spechatch agents compile`) et expose le même harness déterministe via son serveur MCP natif à 11 outils (`spechatch mcp`).

## Étapes suivantes

- Lire le guide technique complet : **[Harness Engineering dans SpecHatch](/fr/guides/harness-engineering/)**.
- Combiner avec **[Éviter la dérive des agents IA dans Git](/fr/guides/prevent-ai-coding-agent-drift/)** et **[Ingénierie de Cycle de Vie Guidée par la Vérité (TDLE)](/fr/guides/truth-driven-lifecycle-engineering/)**.
- Mettre en place le **[Registre de Décisions d'Architecture (`DEC-*`)](/fr/guides/architectural-decisions/)** aux côtés des leçons `LL-*`.
