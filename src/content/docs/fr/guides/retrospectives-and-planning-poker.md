---
title: "Guide Rétrospectives et Planning Poker IA"
description: "Bouclez le cycle SDD avec le Planning Poker Fibonacci Humain-IA (spechatch estimate), les badges Live Board et les rétrospectives factuelles (spechatch retro)."
---

SpecHatch boucle le cycle d'apprentissage du Spec-Driven Development grâce à deux outils complémentaires, 100 % offline-first :

1. **Avant de coder — Planning Poker Humain-IA (`spechatch estimate` + `/spechatch-planning-poker`) :** Révèle les contraintes cachées (`DEC-*`, `LL-*`) et les risques de périmètre via des cartes Fibonacci strictes (`1, 2, 3, 5, 8, 13, 21, ?`).
2. **Après livraison — Rétrospectives Factuelles (`spechatch retro` + `/spechatch-retro`) :** Mesure la vélocité réelle, calibre les estimations face aux frictions (boucles de réparation, révisions post-merge, défauts) et transforme les incidents en leçons `LL-*`.

## 1. Planning Poker Humain-IA sans biais d'ancrage

1. L'agent charge des repères livrés via `spechatch estimate calibrate --json`.
2. Il analyse en silence `specification.md`, `plan.md`, `tasks.md`, `AC-*`, `DEC-*` et `LL-*` et choisit sa carte face cachée.
3. Il vous demande votre carte Fibonacci en premier, puis révèle la sienne avec justification ; à **`>= 13`**, SpecHatch recommande de découper la spec.

![Sélection de carte lors du tour 1 de Planning Poker Humain-IA](/images/planning-poker-round.png)

![Révélation des cartes Humain vs Agent avec justification DEC-* et LL-*](/images/planning-poker-reveal.png)

### Pourquoi découper les specs `>= 13` économise de vrais tokens

En développement agentique, la consommation de tokens croît de façon **super-linéaire** avec la complexité : chaque fichier lu reste renvoyé à chaque tour et les grosses specs multiplient les boucles de correction. Découper une spec de `13` points en deux ou trois specs atomiques de `3`/`5` points (exécutées dans des sessions propres) consomme presque toujours **beaucoup moins de tokens au total** — avec moins de régressions — qu'une seule session surchargée. Jouer `?` et lancer `spechatch clarify` évite aussi de brûler des tokens sur des besoins ambigus.

## 2. Enregistrer les estimations avec `spechatch estimate`

```bash
spechatch skills add spechatch-planning-poker
spechatch estimate NTH-0005 5
spechatch estimate 000145 --from-tasks
spechatch estimate calibrate --json
```

Les estimations apparaissent dans la colonne `Points` de `specs/ROADMAP.md` (avec agrégation sur les Épopées) et sous forme de badge `5 pts` sur la **Live Spec Board**.

![Badge 5 pts sur la carte NTH-0005 dans la Live Spec Board](/images/live-board-points-pill.png)

## 3. Boucler la boucle avec `spechatch retro`

```bash
spechatch retro --since 14d
spechatch retro --epic E-0011 --format json
```

`spechatch retro` synthétise livraisons et taux de défauts, **vélocité et calibration Fibonacci** (tentatives de réparation, blocages et révisions `Change Delta` par palier de points), points de friction et `defects_without_lessons` pour capturer des leçons `LL-*` durables.

Voir aussi : [Guide des Skills et Rule Packs intégrés](/fr/guides/bundled-skills-and-rules/) · [Décisions d'Architecture](/fr/guides/architectural-decisions/)
