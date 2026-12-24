---
title: "Harness Engineering: perché il solo prompting fallisce nei team con agenti AI"
description: "Supera prompt fragili e file di istruzioni gonfi. Scopri come l'harness engineering deterministico—memoria cumulativa, invalidazione selettiva e repair loop limitati—rende affidabili gli agenti AI su scala di team."
---

I primi flussi di lavoro con agenti AI ruotavano attorno al **prompt engineering**: rifinire le frasi, incollare più contesto e aggiungere liste sempre più lunghe in `CLAUDE.md`, `.cursorrules` o `AGENTS.md`. Funziona per un singolo sviluppatore su un prototipo, ma si rompe rapidamente quando un team spedisce codice con agenti AI settimana dopo settimana.

Il motivo è strutturale: **i prompt sono consigli, non vincoli eseguibili.** Quando un modello compatta il contesto, apre una nuova sessione o modifica una codebase multi-file, le istruzioni testuali degradano silenziosamente. I team di produzione stanno passando dal prompt crafting all'**harness engineering**: avvolgere gli agenti AI in cicli di feedback deterministici nativi su Git che garantiscono memoria, igiene delle dipendenze e limiti ai tentativi fuori dal modello.

## 1. Dove il solo prompting raggiunge il limite

Anche con i modelli più avanzati, i flussi basati solo sui prompt falliscono in tre modi prevedibili:

- **Amnesia tra sessioni e inflazione dei prompt:** Ogni volta che un agente incappa in un bug sottile (una particolarità di MySQL, una fixture instabile, una libreria scartata), il team aggiunge un altro paragrafo alle regole globali. In poche settimane il file supera migliaia di token, è irrilevante per il file corrente e viene ignorato.
- **Deriva silenziosa upstream:** Quando un contratto API o una specifica condivisa cambia dopo il merge, le feature downstream costruite sul vecchio contratto continuano a passare test obsoleti—finché qualcosa si rompe in produzione.
- **Cicli di correzione infiniti:** Quando una verifica fallisce, un agente autonomo può riscrivere la stessa funzione 10 volte, bruciando token e contesto mentre produce sempre la stessa identica firma di errore.

## 2. Prompt Engineering vs. Harness Engineering

| Dimensione | Prompt Engineering | Harness Engineering deterministico |
| :--- | :--- | :--- |
| **Memoria tra sessioni** | File globali in prosa che crescono finché vengono ignorati | Lezioni `LL-*` e decisioni `DEC-*` scoped ai file, iniettate solo quando servono |
| **Recupero da test falliti** | L'agente tira a indovinare dallo stack trace | `error_signature` su JUnit richiama automaticamente le lezioni `LL-*` risolutive |
| **Modifiche alle dipendenze** | Re-audit manuale o deriva silenziosa | `upstream_hashes` SHA-256 segnalano chirurgicamente solo le spec `depends_on:` obsolete |
| **Gestione dei tentativi** | Loop ad-hoc finché l'utente preme Ctrl+C | `max_attempts` + `stall_threshold` deterministici con escalation `needs_human` |
| **Passaggio all'umano** | Il revisore scava tra chat log e diff | `--review-package` in un comando con intento, AC, diff e stato del loop |

<video controls loop muted playsinline preload="metadata" style="width: 100%; border-radius: 10px; margin: 1rem 0;">
  <source src="/clips/live-spec-board.mp4" type="video/mp4" />
</video>

## 3. Primitiva 1: Memoria cumulativa scoped ai file

Un vero harness ingegneristico impara dagli errori **senza** trasformare il system prompt in un manuale da 10 pagine.

In SpecHatch i team separano le **scelte architetturali** (`DEC-*`) dalle **lezioni operative** (`LL-*`). Ogni lezione è un file Markdown tracciato in Git sotto `specs/lessons/` associato a glob di percorsi e a una regex `error_signature` opzionale:

```bash
spechatch lessons add \
  --title "Avoid server_default on MySQL TEXT columns in Alembic migrations" \
  --severity high \
  --scope "src/spechatch/incubator/migrations/**" \
  --error-signature "BLOB, TEXT, GEOMETRY or JSON column.*can't have a default value"
```

Da quel momento accadono automaticamente due cose:

1. **Iniezione mirata:** Quando un agente chiama `spechatch_context`, riceve solo le lezioni `LL-*` e le decisioni `DEC-*` attive pertinenti ai file su cui sta lavorando.
2. **Richiamo automatico sui fallimenti:** Quando `spechatch test run` analizza i fallimenti JUnit XML, qualsiasi stack trace corrispondente a `error_signature` restituisce la lezione esatta in `matched_lessons`.

## 4. Primitiva 2: Invalidazione selettiva upstream

Nei repository con molte specifiche collegate da `depends_on:`, riverificare tutto il repository dopo ogni revisione è troppo lento, mentre ignorare le specifiche downstream garantisce deriva.

SpecHatch registra impronte SHA-256 (`upstream_hashes`) su ogni arco `depends_on:`. Quando una specifica upstream viene revisionata (`spechatch revise`), SpecHatch calcola in modo deterministico quali specifiche downstream sono ora stale (`needs_revalidation`)—solo i dipendenti diretti (`invalidation_depth: direct`) o l'intera catena (`transitive`):

```bash
# Verifica le specifiche downstream stale su CLI, ROADMAP.md e Live Board
spechatch verify

# Aggiorna gli hash upstream dopo aver confermato la compatibilità downstream
spechatch revalidate 000136
```

## 5. Primitiva 3: Repair loop limitati e Human Review Package

Gli agenti autonomi devono riprovare correzioni *produttive* e fermarsi subito quando sono bloccati.

SpecHatch mantiene un registro locale (in `.gitignore`) in `.spechatch/runs/<spec_id>.json` che classifica ogni esecuzione di `spechatch verify --spec <id>` in quattro stati deterministici:

- **`accepted`**: 0 finding bloccanti; il contatore si azzera.
- **`repair_needed`**: I finding sono cambiati e i tentativi restano sotto `max_attempts`.
- **`blocked`** (`needs_human: true`): La stessa identica firma di finding si è ripetuta per `stall_threshold` volte consecutive.
- **`exhausted`** (`needs_human: true`): Raggiunto il limite `max_attempts`.

Quando scatta `needs_human: true`—o a un checkpoint di approvazione umana—un solo comando genera un riepilogo completo pronto per la review:

```bash
spechatch understand 000136 --review-package
```

Il revisore ottiene in un unico punto l'avanzamento dei Criteri di Accettazione BDD, i test collegati, lo stato del repair loop, lo stato delle dipendenze upstream, il contesto `DEC-*`/`LL-*` attivo e il riepilogo del diff Git.

## 6. Domande frequenti

### L'harness engineering sostituisce il prompt engineering?
No: specifiche chiare e criteri di accettazione ben scritti restano fondamentali. L'harness engineering sostituisce i *promemoria fragili in prosa* con controlli deterministici (hook Git, validazione schema, hash di contenuto, attribuzione JUnit e limiti ai tentativi).

### L'harness di SpecHatch richiede chiamate LLM aggiuntive o servizi cloud?
No. Il matching delle lezioni, l'invalidazione tramite hash upstream, il rilevamento degli stalli e la generazione del review package sono logica Python/CLI deterministica al 100% con **zero chiamate LLM** e funzionano completamente offline in Git.

### Come funziona tra Cursor, Claude Code, Codex e Copilot?
SpecHatch compila regole e skill per 9 IDE (`spechatch agents compile`) ed espone lo stesso harness deterministico tramite il server MCP nativo a 11 tool (`spechatch mcp`).

## Prossimi passi

- Leggi la guida tecnica completa: **[Harness Engineering in SpecHatch](/it/guides/harness-engineering/)**.
- Abbinalo a **[Previeni la deriva degli agenti AI in Git](/it/guides/prevent-ai-coding-agent-drift/)** e **[Truth-Driven Lifecycle Engineering (TDLE)](/it/guides/truth-driven-lifecycle-engineering/)**.
- Configura il **[Registro delle Decisioni Architetturali (`DEC-*`)](/it/guides/architectural-decisions/)** accanto alle lezioni `LL-*`.
