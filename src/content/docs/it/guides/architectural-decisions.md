---
title: "Registro delle Decisioni Architetturali"
description: "Mantieni vive le decisioni architetturali tra sessioni AI con file standalone DEC-0001-*.md, wizard interattivo ?keyword, ritiro senza eliminazione, guardrail anti-rot, registro in ROADMAP.md e sync Incubator."
---

> *Le spec dicono agli agenti AI **cosa** costruire. Le decisioni spiegano **perché** — e cosa è stato scartato esplicitamente, evitando che nuove sessioni o sessioni post-compattazione ripropongano vicoli ciechi.*

<video autoplay loop muted playsinline controls style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/architectural-decisions.mp4" type="video/mp4" />
</video>

---

## 1. Perché la Memoria delle Decisioni Architetturali?

La maggior parte degli strumenti SDD traccia solo *cosa* costruire. Due settimane dopo, una nuova sessione AI apre il repository, pensa *"Redis / un'altra astrazione sarebbe più pulita qui"* e riscrive silenziosamente un vincolo progettuale deliberato — mentre tutti i test continuano a passare.

`spechatch decisions` risolve il problema con un **Registro delle Decisioni Architetturali a due livelli**:

1. **Livello 1 — Guida contestuale (MCP `spechatch_context`):** Ogni nuova sessione AI riceve automaticamente solo le decisioni **`active`** (ordinate per file scope), senza inquinare i prompt con storia obsoleta.
2. **Livello 2 — Guardrail deterministici (CLI e Git hook):** `spechatch verify --staged` mostra un avviso non bloccante quando un diff tocca file governati, `verify` e `doctor` segnalano scope obsoleti a 0 file e `spechatch test` verifica formato contatore e integrità dei riferimenti.

---

## 2. Configurazione e Archiviazione (`spechatch.project.yml`)

Le decisioni vivono in Git accanto alle spec senza alcun server richiesto:

```yaml
paths:
  specs_dir: specs
  decisions_dir: specs/decisions     # Predefinito: <paths.specs_dir>/decisions

counters:
  decision:
    counter: decision
    prefix: DEC-
    start: 1
    pad: 4                           # Genera DEC-0001, DEC-0002, ...
    step: 1
```

Per impostazione predefinita, `spechatch decisions add` crea un file Markdown standalone (`specs/decisions/DEC-0001-<slug>.md`) con frontmatter YAML strutturato (`id`, `status`, `choice`, `rejected`, `reason`, `scope`, `specs`, `version`, `created`, `updated`, `authors`, `superseded_by`) e motivazione estesa opzionale. Sono inclusi template localizzati in 5 lingue (`en-US`, `es-ES`, `it-IT`, `fr-FR`, `de-DE`), personalizzabili tramite `.spechatch/templates/decision.md`, e resta 100% supportata la modalità inline `--inline`.

---

## 3. Creazione e Consultazione

```bash
# Wizard interattivo con ricerca ?keyword, Tab-completion e anteprima glob live
spechatch decisions add -i

# Creazione non interattiva collegata a una o più spec
spechatch decisions add \
  --choice "Usa pydantic-settings per tutte le variabili SPECHATCH_*" \
  --rejected "os.getenv() diretto" \
  --reason "Validazione tipizzata centralizzata e isolamento nei test" \
  --scope "src/spechatch/**" \
  --specs 000070,000073

# Ispeziona motivazione completa, spec coinvolte e file corrispondenti allo scope
spechatch decisions show DEC-0001

# Elenca le decisioni attive (filtrabili per --status, --file, --spec, --json)
spechatch decisions list --file src/payments/idempotency.py
```

---

## 4. Ritiro senza Eliminazione (`supersede` e `deprecate`)

In `spechatch`, **ritirare una decisione non la elimina mai**. La cronologia rimane in Git e nella sezione collassata di `ROADMAP.md`, mentre le decisioni ritirate vengono subito escluse dai prompt degli agenti AI.

```bash
spechatch decisions supersede DEC-0001 --by DEC-0002
spechatch decisions deprecate DEC-0003 --reason "Adapter webhook XML rimosso"
```

`spechatch mcp` espone intenzionalmente `active_decisions` in **sola lettura** tramite `spechatch_context` e non offre alcun tool MCP per modificare o ritirare decisioni: il ritiro è sempre una modifica tracciata in Git e approvata da un umano.

---

## 5. Guardrail Anti-Rot, `ROADMAP.md` e Sync Incubator

- **`spechatch verify --staged`:** Avviso non bloccante sui file governati da decisioni attive.
- **Rilevamento scope obsoleti (`verify`, `doctor`):** Avvisa se un glob `scope:` attivo corrisponde a **0 file** nel repository.
- **Validazione rigorosa (`test`, `verify`):** Errori su ID fuori formato (`DEC-001` con `pad: 4`), ID duplicati, `specs:` inesistenti o catene `superseded_by` cicliche.
- **`ROADMAP.md` e `roadmap summarize`:** `spechatch roadmap sync` genera automaticamente la tabella `## Decisioni Architetturali` (+ `<details>` per le decisioni ritirate) in 5 lingue; `roadmap summarize` include le decisioni della finestra selezionata.
- **Incubator opzionale:** Contatori atomici cross-branch su `spec_counters` (`counter_name="decision"`), sync automatico su `decisions`, `sync` e `roadmap sync` (0 nuovi tool MCP) e webhook `decision.created`, `decision.superseded`, `decision.deprecated` solo su transizioni di stato reali.
