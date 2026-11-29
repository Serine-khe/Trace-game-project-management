# TRACE: Case 52-014, *The Missing Ledger*

A playable frontend prototype for **TRACE**, a noir investigation game. You solve a case by reading evidence and querying relational records in SQL.

You sit at a 1952 detective's desk, read the case file, switch on the records terminal, explore its files, write SQL against the case database, collect evidence in your notebook, and file a report with the District Attorney.

## Run it

```bash
npm install      # also copies the sql.js WebAssembly engine into public/vendor/sqljs
npm run dev      # http://localhost:3000
```

Other scripts: `npm run build`, `npm start` and `npm run typecheck`.

> **Windows "Controlled folder access" note:** if Windows Security's ransomware protection is on, it blocks `node.exe` from writing inside `Documents`, so `npm install` hangs and `next dev` can't create `.next`. Either allow `node.exe` under *Windows Security → Ransomware protection → Allow an app through Controlled folder access*, or move the project to a folder outside `Documents` (for example `C:\dev\trace`).
>
> **OneDrive note:** `npm install` inside a OneDrive-synced folder can be very slow, or can stall while OneDrive locks files. If that happens, pause OneDrive syncing or mark `node_modules` as "Always keep on this device".

## Play flow

Desk → case file → CRT computer → desktop apps → SQL terminal → evidence → notebook → report to the DA

| Desk object | What it does |
|---|---|
| Case file (manila folder) | The official briefing: case number, summary, evidence on hand, persons of interest, objective |
| Memo / patrol report / phone slip | Loose documents. Reading them can add evidence |
| Photographs (3) | Larger view with caption. Turn them over for handwritten notes |
| CRT monitor / keyboard | Zooms in and powers on the records computer |
| Notebook | Discovered evidence, a suspect board, your written theory, and **File report** |
| Telephone | Sgt. Brennan gives progressive hints, one at a time |
| Lamp / coffee | Atmosphere: toggles the lighting, or gives a line of narration |

Computer desktop apps: **Case Records** (table catalogue), **Persons of Interest** (profiles), **Witness Statements**, **Locations & Access Logs** (floor plans and register values), **SQL Terminal**, and **Evidence**. Windows can be moved, resized, minimized, maximized and closed. Esc closes the front window, and the taskbar switches between windows.

Progress (evidence, notes, query history, open windows, editor draft) is stored in `sessionStorage`, so moving between the desk and the computer, or reloading the page, keeps your progress.

## The case (spoilers)

<details>
<summary>Solution and design of the mystery</summary>

* The ledger was locked in Cabinet 4 at about 8:10 p.m. Only Whitmore, Marlowe and Hale hold keys.
* **Victor Hale** (107) says he left at 7:30 p.m. and never came back. The register shows him leaving through the lobby at 19:31, then **re-entering through the alley service door at 21:41**, in the **Records Room 21:49–22:03**, and out by 22:09.
* The watchman heard a drawer slam on his 10 p.m. round, while Doyle was in the break room. The custodian found the drawer already open at 22:31.
* Motive: Hale authorized all **6 payments to "Ocean Crest Supply" ($18,400)**, none with an invoice. Marlowe had flagged them for Monday's review.
* Red herrings: Doyle lied about when he went home (22:18, not 21:30) because he was listening to the ballgame. The custodian entered the room after the theft.

A report is accepted only when it names Hale, picks the 9:49–10:03 p.m. window, and cites **opportunity** (Records Room entry), **contradiction** (statement vs. register) and **motive** (Ocean Crest payments). Extra supporting evidence raises the rating from *Adequate* to *Solid* to *Airtight*.
</details>

### Clue recognition

Evidence is never awarded just for opening windows. Query results are checked against row-level rules in `src/game/cases/case014/rules.ts`. A fact is only recognized when its defining values appear **together in the same returned row**, for example Hale's id *and* the 21:49 timestamp. Register and journal facts also require a **focused** result (25 rows or fewer for the register), so `SELECT * FROM access_logs` reports "too much noise" instead of handing out the answer. Some clues are **derived**: for example, Hale's statement plus his Records Room entry gives "Hale's statement contradicts the register". Reading statements and documents adds the testimony itself.

## Architecture

```
src/
  app/                      Next.js App Router entry, fonts, global styles (desk, paper, CRT)
  game/
    types.ts                Domain types (tables, clues, documents, conclusion payloads)
    clueEngine.ts           Generic row-level clue detection + derived clues
    GameContext.tsx         Session state (reducer + sessionStorage), discoveries, windows
    cases/case014/
      tables.ts             The relational dataset: persons, access_logs, witness_statements, transactions
      index.ts              Briefing, documents, photos, people, locations, clue texts, hints
      rules.ts              Clue rules + conclusion evaluation  (server-side in production)
  lib/
    api/
      types.ts              InvestigationAPI contract used by all UI
      mockAdapter.ts        MOCK: in-browser SQLite (sql.js) + local rules
      httpAdapter.ts        Django REST adapter (enable with NEXT_PUBLIC_TRACE_API_URL)
      validate.ts           Read-only validation (stand-in for SQLGlot)
      sqlite.ts             sql.js loader and database seeding
    sfx.ts                  Synthesized Web Audio effects (no audio files)
  components/
    desk/                   DetectiveDesk, DeskObject, DeskArt (SVG), CaseFileModal, DocumentViewer, PhotoViewer, PhoneDialog
    computer/               CRTMonitor, ComputerDesktop, DesktopIcon, ApplicationWindow, apps/*
    sql/                    SQLTerminal, SqlEditor (CodeMirror 6), QueryResults
    notebook/               EvidenceNotebook, CaseConclusion
    ui/                     Overlay, Toasts
```

### Query engine: mock today, Django tomorrow

The UI talks only to `InvestigationAPI` (`src/lib/api/types.ts`). There is **no real backend connected**. By default the game uses `MockInvestigationAPI`, which:

1. builds an in-memory **SQLite** database in the browser (sql.js / WebAssembly) from `tables.ts`, set to `PRAGMA query_only`;
2. accepts a single `SELECT` / `WITH` statement (`validate.ts`, standing in for SQLGlot);
3. runs the real SQL (JOINs, GROUP BY, aggregates, subqueries all work) and applies the case's clue rules to the result.

To switch to the backend, set `NEXT_PUBLIC_TRACE_API_URL=http://localhost:8000/api`. `HttpInvestigationAPI` then calls:

| Method | Endpoint | Body → Response |
|---|---|---|
| GET | `/cases/{id}/schema/` | → `TableSchema[]` |
| POST | `/cases/{id}/query/` | `{sql}` → `QueryResponse` (`ok`, `columns`, `rows`, `discoveries`, `highlightRows`, `noisy` …) |
| POST | `/cases/{id}/derive/` | `{discovered}` → `{clues}` |
| POST | `/cases/{id}/conclusion/` | `{submission, discovered}` → `ConclusionResult` |

In production, `rules.ts` (and the solution) belongs on the server. The mock imports it client-side for convenience only.

## Credits

- Cat meow (Minu): "Petit miaulement d'un chat" (ID 0494), La Sonothèque, https://lasonotheque.org
- Cat meows (Kate, Simba): generated with ElevenLabs sound effects.
- Phone ringing: "Phone Ringing" by Dragon Studio (Pixabay, ID 382734), Pixabay Content License.
- Music: "Horror Background Music" by Mondamusic (Pixabay, ID 589201), Pixabay Content License. The game loops its first minute (`public/sfx/music-theme.mp3`).
- Ammi Slimane's voice: "Male Talking Gibberish Sound Effect" (source to be added). Portrait of Ammi Slimane: generated with Gemini.
- Desk and computer art: TRACE Figma design. Evidence photos (`public/art/evidence/`): generated prints from `Design/generated/evidence/`, cut out of their white background.
