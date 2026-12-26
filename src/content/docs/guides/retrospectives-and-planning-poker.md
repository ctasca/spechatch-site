---
title: "Retrospectives & AI Planning Poker Guide"
description: "Close the Spec-Driven Development loop with Human-AI Fibonacci Planning Poker (spechatch estimate), Live Board point pills, and evidence-based retrospectives (spechatch retro)."
---

Most AI coding workflows stop the moment a PR merges. SpecHatch closes the full engineering feedback loop with two complementary, 100% offline-first capabilities:

1. **Before implementation — Human-AI Agile Planning Poker (`spechatch estimate` + `/spechatch-planning-poker`):** Surfaces hidden architectural constraints, blast radius, and scope risks using strict Fibonacci complexity cards (`1, 2, 3, 5, 8, 13, 21, ?`).
2. **After delivery — Evidence-Based Retrospectives (`spechatch retro` + `/spechatch-retro`):** Measures objective delivery velocity, correlates estimated points against actual friction (repair-loop stalls, post-merge revisions, defect rates), and turns defects into durable `LL-*` lessons and `DEC-*` decisions.

---

## 1. Why Human-AI Planning Poker Works in SDD

In AI-assisted development, hour-based estimates ("2 hours", "1.5 days") are noisy and meaningless. What actually predicts risk and rework is **complexity, ambiguity, blast radius, and verification surface**.

Classic Agile Planning Poker solves this through **anti-anchoring blind reveal**:

1. **Calibrate against shipped reality:** The agent runs `spechatch estimate calibrate --json` to pull recently shipped specs as reference anchors (e.g., what a `1`, `3`, and `8` actually looked like in your repo).
2. **Analyze quietly:** The agent reads `specification.md`, `plan.md`, `tasks.md`, counts BDD `AC-*` items, and checks active `DEC-*` decisions and `LL-*` lessons — forming its own card *without* revealing it first.
3. **Human picks first:** You choose your Fibonacci card (`1, 2, 3, 5, 8, 13, 21`, or `?` if the spec still needs `spechatch clarify`).

![Interactive Human-AI Planning Poker round 1 card selection](/images/planning-poker-round.png)

4. **Reveal & debate divergences:** The real value happens when the two cards differ. If you play `3` and the agent plays `5` or `8`, it might have spotted a `DEC-*` concurrency requirement, an `LL-*` gotcha, or a strict schema budget you hadn't factored in. If consensus lands at **`13` or `21`**, SpecHatch automatically warns you to **split the spec** into smaller atomic specs before writing code.

![Planning Poker reveal comparing Human vs. Agent cards with grounded DEC-* and LL-* rationale](/images/planning-poker-reveal.png)

### Why Splitting `>= 13` Specs Saves Real Tokens

In agentic coding, token usage scales **super-linearly** with complexity: every extra module read into context gets re-sent on every subsequent turn, and larger specs trigger more lint/typecheck/test retry loops. Splitting a `13`-point spec into two or three `3`/`5`-point atomic specs (run in clean or compacted sessions) almost always uses **significantly fewer total tokens** — and produces fewer regressions — than pushing one giant spec through a bloated context window. Playing `?` and running `spechatch clarify` first prevents burning exploration tokens on ambiguous requirements.

---

## 2. Persisting Estimates with `spechatch estimate`

Enable the optional `methodology` skill once:

```bash
spechatch skills add spechatch-planning-poker
```

Persist estimates deterministically from the CLI (zero hand-editing YAML):

```bash
# Assign a strict Fibonacci card (1, 2, 3, 5, 8, 13, 21) and sync ROADMAP.md
spechatch estimate NTH-0005 5

# Or annotate tasks in tasks.md like `- [ ] **T1 — Schema** [2]` and roll them up
spechatch estimate 000145 --from-tasks

# List shipped calibration anchors grouped by Fibonacci card
spechatch estimate calibrate --json

# Clear an estimate
spechatch estimate clear NTH-0005
```

### Automatic Visibility in `ROADMAP.md` & Live Spec Board

- **`specs/ROADMAP.md`:** Automatically adds a localized `Points` column (only when at least one spec has an estimate) and rolls up child spec points onto parent Epics.
- **Live Spec Board (`--local` & Incubator):** Displays a compact indigo `5 pts` pill on estimated cards, shows `Estimate` in the slide-over drawer, and sums child points on Epic cards — broadcasting updates live over SSE.

![Live Spec Board displaying the 5 pts Fibonacci pill on NTH-0005](/images/live-board-points-pill.png)

---

## 3. Closing the Loop with `spechatch retro`

Traditional retrospectives rely on vague memory. `spechatch retro` computes a deterministic, offline-first retrospective directly from your Git SDD artifacts:

```bash
# Last 14 days as Markdown
spechatch retro --since 14d

# Scoped to a single Epic as structured JSON
spechatch retro --epic E-0011 --format json

# Custom date window written to a file
spechatch retro --from 2026-12-01 --to 2026-12-31 -o reports/retro.md
```

### What `spechatch retro` Measures

1. **Delivery & Defect Mix:** Shipped specs, epics, bugfixes, hotfixes, and objective defect ratio (`(bugfixes + hotfixes) / shipped`).
2. **Velocity & Fibonacci Calibration:** Total Fibonacci points delivered plus a per-point-tier calibration table comparing estimated size against **average repair-loop attempts**, **stall rate**, and **post-merge `Change Delta` revision rate**. If your `8`-point specs stall twice as often as your `3`-point specs, you have hard data to split smaller.
3. **Friction Hotspots:** Flags repair-loop stalls (`blocked`/`exhausted`), post-merge `Change Delta` revisions, currently blocked specs, and stale upstream dependencies (`needs_revalidation`).
4. **Institutional Memory Gaps:** Lists `DEC-*` decisions and `LL-*` lessons captured in the window — and explicitly calls out `defects_without_lessons` (shipped `BUG-*` or `HF-*` items that haven't been turned into a reusable `LL-*` lesson yet).

---

## 4. Putting Both Skills Together (`/spechatch-planning-poker` + `/spechatch-retro`)

1. **Plan:** Run `/spechatch-planning-poker` on upcoming specs or epics to calibrate complexity, catch hidden `DEC-*`/`LL-*` constraints early, and split oversized `>= 13` specs.
2. **Deliver:** Implement via `/spechatch-driven-development` and watch point progress and test health live on `spechatch board`.
3. **Reflect & Compound:** At the end of a sprint, release, or epic, run `/spechatch-retro`. Review velocity calibration and friction hotspots, then convert any unaddressed defects into scoped `LL-*` lessons (`spechatch lessons add`) so the very next Planning Poker session starts smarter than the last.

See also: [Bundled AI Skills & Rule Packs Guide](/guides/bundled-skills-and-rules/) · [Architectural Decisions](/guides/architectural-decisions/)
