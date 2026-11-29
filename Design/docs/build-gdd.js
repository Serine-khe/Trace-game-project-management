const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  ShadingType, AlignmentType, HeadingLevel, Header, Footer, PageNumber, PageBreak, LevelFormat,
  VerticalAlign, CharacterSet, TableLayoutType,
} = require("docx");

const S = process.argv[2];
const OUT = process.argv[3];
const IMG = (n) => fs.readFileSync(path.join(S, "img", n));
const FONT = (n) => fs.readFileSync(path.join(S, "fonts", n));

// ---------- tokens (from the game / Figma) ----------
const C = {
  ink: "2B2219", inkSoft: "5A4A38", stamp: "9B2A20", paper: "F1E8D0", paperShade: "D9CAA2",
  manila: "CFAB6B", amber: "E8A84A", amberBright: "FFD08A", termBg: "07130D", termPanel: "0B1B13",
  termGreen: "8CC29A", walnut: "56331F", walnutDark: "180F0D", brass: "B08A4A", burgundy: "6E2430",
};
const F = { title: "Special Elite", body: "Courier Prime", mono: "IBM Plex Mono", hand: "Kalam", crt: "VT323", serif: "Libre Baskerville" };

const CONTENT_W = 9638; // A4 minus 2 cm margins, in DXA
const PX_W = 642; // content width in px at 96 dpi

// ---------- helpers ----------
const run = (text, o = {}) => new TextRun({ text, font: o.font || F.body, size: o.size || 21, bold: o.bold, italics: o.italics, color: o.color || C.ink, characterSpacing: o.spacing });
const P = (children, o = {}) =>
  new Paragraph({
    children: (Array.isArray(children) ? children : [children]).map((c) => (typeof c === "string" ? run(c, o) : c)),
    spacing: { before: o.before ?? 0, after: o.after ?? 120, line: o.line ?? 300 },
    alignment: o.align,
    keepNext: o.keepNext,
    pageBreakBefore: o.pageBreakBefore,
    indent: o.indent,
    border: o.border,
    numbering: o.numbering,
  });
// rich text: **bold** and `code`
const rich = (s, o = {}) => {
  const out = [];
  s.split(/(\*\*[^*]+\*\*|`[^`]+`)/).forEach((part) => {
    if (!part) return;
    if (part.startsWith("**")) out.push(run(part.slice(2, -2), { ...o, bold: true }));
    else if (part.startsWith("`")) out.push(run(part.slice(1, -1), { ...o, font: F.mono, size: (o.size || 21) - 2, color: C.stamp }));
    else out.push(run(part, o));
  });
  return out;
};
const body = (s, o = {}) => P(rich(s, o), o);
const bullet = (s, o = {}) => P(rich(s, o), { ...o, numbering: { reference: "dash", level: 0 }, after: 60 });
const num = (s, ref = "steps") => P(rich(s), { numbering: { reference: ref, level: 0 }, after: 60 });

let fileNo = 0;
const H1 = (title, kicker, nb) => {
  fileNo++;
  return [
    P([run(`FILE ${String(fileNo).padStart(2, "0")}`, { font: F.title, size: 20, color: C.stamp, spacing: 60 }), run(kicker ? `  ·  ${kicker.toUpperCase()}` : "", { font: F.mono, size: 16, color: C.inkSoft })], { after: 0, before: 360, keepNext: true, pageBreakBefore: nb }),
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      children: [new TextRun({ text: title, font: F.title, size: 40, color: C.ink })],
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: C.ink, space: 4 } },
      spacing: { before: 0, after: 200 },
      keepNext: true,
    }),
  ];
};
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text: t, font: F.title, size: 26, color: C.ink })], spacing: { before: 220, after: 100 }, keepNext: true });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });

const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: NB, bottom: NB, left: NB, right: NB, insideHorizontal: NB, insideVertical: NB };
const line = (c = C.inkSoft, sz = 4) => ({ style: BorderStyle.SINGLE, size: sz, color: c });

const cell = (children, o = {}) =>
  new TableCell({
    children: Array.isArray(children) ? children : [children],
    width: { size: o.w, type: WidthType.DXA },
    shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
    margins: { top: o.mt ?? 80, bottom: o.mb ?? 80, left: o.ml ?? 120, right: o.mr ?? 120 },
    verticalAlign: o.va || VerticalAlign.TOP,
    borders: o.borders,
    columnSpan: o.span,
  });

// data table in "index card" style
const table = (cols, rows, o = {}) => {
  const head = new TableRow({
    tableHeader: true,
    children: cols.map(([h, w]) => cell(P(run(h.toUpperCase(), { font: F.mono, size: 15, bold: true, color: C.paper }), { after: 0, line: 240 }), { w, fill: o.headFill || C.ink })),
  });
  const rs = rows.map(
    (r, i) =>
      new TableRow({
        cantSplit: true,
        children: r.map((v, j) =>
          cell(
            (Array.isArray(v) ? v : [v]).map((x) => (x instanceof Paragraph ? x : P(rich(String(x), { size: o.size || 18 }), { after: 0, line: 250 }))),
            { w: cols[j][1], fill: i % 2 ? "E9DDBF" : "F4ECD8" },
          ),
        ),
      }),
  );
  return new Table({
    width: { size: cols.reduce((a, c) => a + c[1], 0), type: WidthType.DXA },
    columnWidths: cols.map((c) => c[1]),
    rows: [head, ...rs],
    borders: { top: line(C.ink, 8), bottom: line(C.ink, 8), left: NB, right: NB, insideHorizontal: line("BFAE86", 2), insideVertical: NB },
  });
};

// boxed callout: paper note (manila) or terminal (dark green)
const callout = (paras, kind = "note", label) => {
  const term = kind === "term";
  const kids = [];
  if (label) kids.push(P(run(label.toUpperCase(), { font: term ? F.crt : F.title, size: term ? 24 : 18, color: term ? C.amber : C.stamp, spacing: 20 }), { after: 60 }));
  paras.forEach((p) => kids.push(typeof p === "string" ? P(term ? run(p, { font: F.mono, size: 17, color: C.termGreen }) : rich(p, { size: 19 }), { after: 50, line: term ? 260 : 280 }) : p));
  return new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: [CONTENT_W],
    rows: [new TableRow({ cantSplit: true, children: [cell(kids, { w: CONTENT_W, fill: term ? C.termBg : "E6CF9E", mt: 140, mb: 120, ml: 220, mr: 220, borders: term ? { top: line(C.amber, 6), bottom: line(C.amber, 6), left: line(C.amber, 6), right: line(C.amber, 6) } : { top: NB, bottom: NB, right: NB, left: { style: BorderStyle.SINGLE, size: 24, color: C.stamp } } })] })],
  });
};
const spacer = (after = 120) => P("", { after, line: 200 });

const img = (name, wPx, hPx) => new ImageRun({ type: "jpg", data: IMG(name), transformation: { width: wPx, height: hPx } });
const caption = (s) => P(run(s, { font: F.mono, size: 15, color: C.inkSoft }), { after: 160, line: 230 });
const figure = (name, cap, w = PX_W, ratio = 9 / 16) => [P(img(name, w, Math.round(w * ratio)), { after: 60, align: AlignmentType.CENTER, keepNext: true }), caption(cap)];

// two screenshots side by side
const pair = (a, b) => {
  const w = Math.floor(CONTENT_W / 2);
  const px = 312;
  const c = ([n, cap]) => cell([P(img(n, px, Math.round((px * 9) / 16)), { after: 40 }), caption(cap)], { w, ml: 40, mr: 40, mt: 40, mb: 0 });
  return new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [w, CONTENT_W - w], borders: noBorders, rows: [new TableRow({ cantSplit: true, children: [c(a), b ? c(b) : cell(P(""), { w: CONTENT_W - w })] })] });
};

// colour swatch table
const palette = (title, items) => {
  const cols = [["", 900], ["Name", 2300], ["Hex", 1300], ["Where it is used", CONTENT_W - 4500]];
  const rows = items.map(([n, hex, use], i) =>
    new TableRow({
      cantSplit: true,
      children: [
        cell(P(""), { w: 900, fill: hex, borders: { top: line("FFFFFF", 6), bottom: line("FFFFFF", 6), left: NB, right: NB } }),
        cell(P(run(n, { size: 18, bold: true }), { after: 0 }), { w: 2300, va: VerticalAlign.CENTER, fill: "F4ECD8" }),
        cell(P(run("#" + hex, { font: F.mono, size: 16 }), { after: 0 }), { w: 1300, va: VerticalAlign.CENTER, fill: "F4ECD8" }),
        cell(P(run(use, { size: 17 }), { after: 0, line: 240 }), { w: CONTENT_W - 4500, va: VerticalAlign.CENTER, fill: "F4ECD8" }),
      ],
    }),
  );
  return [
    H2(title),
    new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: cols.map((c) => c[1]), borders: { top: line(C.ink, 8), bottom: line(C.ink, 8), left: NB, right: NB, insideHorizontal: line("FFFFFF", 6), insideVertical: NB }, rows }),
  ];
};

// ---------- cover ----------
const members = (process.env.TRACE_MEMBERS || "").split(";").map((s) => s.trim()).filter(Boolean);
const memberRows = (members.length ? members : ["", "", "", ""]).map((m) =>
  new TableRow({ children: [cell(P(run(m || " ", { font: F.hand, size: 26, color: "223352" }), { after: 0 }), { w: 5200, borders: { top: NB, left: NB, right: NB, bottom: line("8FA0A0", 4) }, mt: 60, mb: 30 })] }),
);
const cover = [
  P([run("OFFICE OF RECORDS · ALGIERS", { font: F.mono, size: 18, color: C.inkSoft, spacing: 40 })], { align: AlignmentType.CENTER, after: 200, before: 200 }),
  P(run("TRACE", { font: F.title, size: 140, color: C.ink, spacing: 200 }), { align: AlignmentType.CENTER, after: 0, line: 240 }),
  P(run("GAME DESIGN DOCUMENT", { font: F.title, size: 30, color: C.stamp, spacing: 80 }), { align: AlignmentType.CENTER, after: 80 }),
  P(run("A detective game you solve by writing SQL.", { font: F.body, size: 22, italics: true, color: C.inkSoft }), { align: AlignmentType.CENTER, after: 300 }),
  P(img("02-desk.jpg", PX_W, Math.round((PX_W * 9) / 16)), { align: AlignmentType.CENTER, after: 300 }),
  new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: [5600, CONTENT_W - 5600],
    borders: noBorders,
    rows: [
      new TableRow({
        children: [
          cell(
            [
              P(run("GROUP MEMBERS", { font: F.title, size: 20, color: C.stamp, spacing: 40 }), { after: 80 }),
              new Table({ width: { size: 5200, type: WidthType.DXA }, columnWidths: [5200], borders: noBorders, rows: memberRows }),
            ],
            { w: 5600, fill: "F4ECD8", mt: 200, mb: 200, ml: 200, borders: { top: line(C.stamp, 18), bottom: NB, left: NB, right: NB } },
          ),
          cell(
            [
              P(run("CASE FILES 86-00 TO 86-05", { font: F.mono, size: 16, color: C.inkSoft }), { after: 60 }),
              P(run("Version 1.0 · November 2026", { font: F.mono, size: 16, color: C.inkSoft }), { after: 60 }),
              P(run("English and French", { font: F.mono, size: 16, color: C.inkSoft }), { after: 220 }),
              P(run("  CONFIDENTIAL  ", { font: F.title, size: 26, color: C.stamp, spacing: 60 }), {
                border: { top: line(C.stamp, 18), bottom: line(C.stamp, 18), left: line(C.stamp, 18), right: line(C.stamp, 18) },
                align: AlignmentType.CENTER,
                after: 0,
              }),
            ],
            { w: CONTENT_W - 5600, mt: 220, ml: 300, va: VerticalAlign.TOP },
          ),
        ],
      }),
    ],
  }),
];

// ---------- content ----------
const doc = [];
const add = (...xs) => xs.flat().forEach((x) => doc.push(x));

// Contents + at a glance
add(
  P(run("CONTENTS", { font: F.title, size: 30, color: C.ink }), { after: 120, border: { bottom: line(C.ink, 12) } }),
  ...[
    ["01", "The game in one page"],
    ["02", "Setting, story and characters"],
    ["03", "How you play"],
    ["04", "The six cases"],
    ["05", "Learning SQL step by step"],
    ["06", "Art direction and inspiration"],
    ["07", "Colour palettes"],
    ["08", "Typography"],
    ["09", "Screens of the game"],
    ["10", "Interface, sound and language rules"],
    ["11", "Technology"],
    ["12", "Status and next steps"],
  ].map(([n, t]) => P([run(`FILE ${n}   `, { font: F.title, size: 20, color: C.stamp }), run(t, { size: 22 })], { after: 70 })),
  spacer(200),
  H2("At a glance"),
  table(
    [["Item", 2500], ["Answer", CONTENT_W - 2500]],
    [
      ["Genre", "Detective puzzle game. You solve each case by questioning a real database with SQL."],
      ["Players", "Algerian students who are starting SQL. No experience needed."],
      ["Setting", "Algeria, 1986. One desk in the Office of Records, Algiers."],
      ["Platform", "Web browser. Next.js frontend and a Django microservices backend."],
      ["Languages", "English by default, French with one button. Same database in both."],
      ["Length", "Six cases: a tutorial and five levels of rising difficulty."],
      ["Look", "Dark anime-style desk, warm lamp light, and a working 1990s-style computer."],
      ["Built so far", "The tutorial (Level 0) is playable from start to finish in both languages."],
    ],
  ),
  pageBreak(),
);

// 01 concept
add(
  H1("The game in one page", "concept"),
  body("**TRACE** puts the player at a detective's desk. Every case is a small crime: a stolen cake tray, missing ticket money, and later a murder. The clues are on the desk, but the proof is in a database. The player turns on an old computer, writes SQL queries, and finds the one fact that does not fit."),
  body("The game teaches SQL without feeling like a lesson. The player does not learn `SELECT` to pass an exercise; they learn it because a suspect lied about a key. Each level adds one new SQL skill and uses every skill seen before."),
  H2("Design pillars"),
  table(
    [["Pillar", 2400], ["What it means in the game", CONTENT_W - 2400]],
    [
      ["A real investigation", "Every case has suspects, lies, wrong tracks and a twist. The answer must be proved, not guessed."],
      ["Real SQL", "Queries run on a real SQLite database in the browser. What the player types is what runs."],
      ["Always solvable", "Every proof is one query away. The phone gives three hints per proof, so nobody stays stuck."],
      ["Simple words", "The player fights the mystery, never the language. Short sentences, everyday words, in English and French."],
      ["A place you want to sit in", "A warm, quiet desk at night: lamp light, cold coffee, a cat, a humming screen."],
    ],
  ),
  H2("The core loop"),
  body("The loop is the same in every case:"),
  num("**Read** the case file, the photo and the clue paper on the desk."),
  num("**Meet** the suspects in the People app and read what each one says."),
  num("**Ask** the database in the Terminal. Matching rows become clues in the notebook."),
  num("**Build** the case on the suspect board: they were there, they lied, their reason."),
  num("**Answer**: choose the person, the time and the proofs. A wrong answer says what is missing."),
  pageBreak(),
);

// 02 setting
add(
  H1("Setting, story and characters", "world"),
  body("All cases take place in **Algeria in 1986**. The weekend is Thursday and Friday, as it was then. Money is in dinars (DA). Places are real cities, from Blida and Oran to the Casbah of Algiers, Tizi Ouzou and Annaba. People, shops, clubs and companies are invented."),
  body("Names are a first name and one letter, such as **Samir R.**, so they stay easy to read and remember. Times are always written in 24-hour format: 18:40."),
  H2("Characters in every case"),
  table(
    [["Character", 2300], ["Role", CONTENT_W - 2300]],
    [
      ["The player", "A young detective at the Office of Records in Algiers."],
      ["Nadir B.", "Your boss. He signs every case file."],
      ["Ammi Slimane", "The old archivist who types the lists into the computer. He gives hints on the phone and calls the player \"my child\"."],
      ["Minu", "The office cat, sitting on the desk. Click her and she meows and says a line. She is based on a real cat."],
    ],
  ),
  H2("The long story"),
  body("The six cases are separate, but they hide one larger story. In each of the first levels, Ammi Slimane leaves a small sign: his bronze fennec statue on the clue paper, a remark about his son, a phone number. In Level 5 a journalist is killed inside the archive, and the friendly voice on the phone turns out to be the killer. A careful player can see it coming; the rule is that a twist must make the player say \"I should have seen it\", never \"that's impossible\"."),
  callout(["Some plots borrow the idea of a trick from the TV series **The Mentalist** (for example a fake ghost used to search a house). People, places, crimes and solutions are all new."], "note", "Inspiration"),
  pageBreak(),
);

// 03 gameplay
add(
  H1("How you play", "mechanics"),
  body("The player moves between two places: the **desk**, where the story lives, and the **computer**, where the data lives. Three tabs at the bottom of the screen are always visible: Case file, Notebook and Terminal."),
  H2("On the desk"),
  table(
    [["Object", 2300], ["What it does", CONTENT_W - 2300]],
    [
      ["Case file", "The story, the place, the suspects and the mission. Opening it is step 1 of the tutorial."],
      ["Photo", "One per case. It can be enlarged and turned over; the back has a short note."],
      ["Clue paper", "One per case (two in Levels 4 and 5), for example a café receipt."],
      ["Computer", "Click the monitor or the keyboard to turn it on."],
      ["Notebook", "Clues found so far, the suspect board and the answer form."],
      ["Telephone", "Call Ammi Slimane for a hint."],
      ["Lamp", "Turns the light on and off. With the lamp off, the screen glow lights the desk."],
      ["Coffee and Minu", "Small moments of life. They give a line of text and a sound, never a clue."],
    ],
  ),
  H2("On the computer"),
  body("The computer has three apps only. Earlier versions had six; we cut them so each case has fewer things to read."),
  table(
    [["App", 2000], ["What it does", CONTENT_W - 2000]],
    [
      ["People", "One card per person: name, job, a portrait and what they say. The player can mark each one: I don't know, guilty, not guilty."],
      ["Terminal", "The SQL editor with the list of tables, a help card of SQL words and the player's past queries. Results show in a table; rows that prove something are marked."],
      ["Clues", "The same clues as the notebook, grouped by proof type."],
    ],
  ),
  H2("Clues, the board and the answer"),
  body("When a query returns a row that matters, the game logs a **clue** and shows a small note: \"New clue\". The notebook's **suspect board** gives each suspect three boxes: they were there, they lied, their reason. The tutorial uses only the first two. The player places clues in the boxes. When one suspect's boxes are full, the player is ready to answer."),
  body("The **answer** asks three things: who did it, when, and which clue proves each box. A wrong answer is sent back with a note saying which proof is missing, and the player can try again without limit."),
  H2("Hints and stars"),
  bullet("The phone gives **three hints per proof**: where to look, then which table and column, then the full query."),
  bullet("A solved case earns **two stars**. One more correct clue gives a **bonus star**. Using a full-query hint costs one star (never below one)."),
  H2("Rules that keep every case fair"),
  num("Every proof is on a card, on the clue paper, in the photo, or one query away, using only skills seen so far.", "rules"),
  num("`SELECT *` is always welcome. Tables are small: two to five tables, none over 22 rows.", "rules"),
  num("From Level 2, an innocent person may lie because they are afraid. The data always clears them.", "rules"),
  num("Every twist has at least two early signs.", "rules"),
  num("The guilty person always says one wrong thing, so a careful player can suspect them early but still needs proof.", "rules"),
  
);

// 04 cases
add(
  H1("The six cases", "levels"),
  body("The cases go from a stolen cake tray to a murder inside the police archive. Each one adds one SQL skill."),
  table(
    [["Lvl", 600], ["Case", 2300], ["Place", 1350], ["What happened", 2200], ["New SQL skill", 1700], ["Tables", 700], ["Suspects", CONTENT_W - 8850]],
    [
      ["0", "The Baklawa Tray", "Blida", "A wedding cake tray is taken", "`SELECT`, `WHERE =`", "2", "3"],
      ["1", "The Match Money", "Oran", "The ticket money is stolen", "`AND`, `BETWEEN`, `ORDER BY`", "3", "3"],
      ["2", "The Ghost of Dar El Yasmine", "Casbah, Algiers", "A ghost, and a hole in a wall", "`JOIN`", "3", "4"],
      ["3", "The Jewels of Ath Yenni", "Tizi Ouzou", "Wedding jewels leave a safe", "`COUNT`, `SUM`, `GROUP BY`", "5", "4"],
      ["4", "Table 9", "Annaba", "A man is pushed down the stairs", "Two `JOIN`s, `IS NULL`", "5", "4"],
      ["5", "The False List", "Algiers", "A journalist is killed", "A query inside a query", "4", "4 + 1 hidden"],
    ],
    { size: 16 },
  ),
  spacer(),
  callout(["The lines below give each solution. Skip them if you want to play first."], "note", "Spoilers"),
  spacer(80),
  table(
    [["Lvl", 600], ["The trick", 4300], ["Answer", CONTENT_W - 4900]],
    [
      ["0", "Samir says he never saw the tray \"with the gold flowers\". Nobody told him about the flowers.", "Samir R. took the cold-room key 18:40-18:52."],
      ["1", "Abdelkader describes a headed goal; the paper says it was a penalty. He was not in his seat.", "Abdelkader Z., in the office 16:29-16:36, with a 40,000 DA debt."],
      ["2", "The ghost's footsteps are always the same: a tape recorder, bought by a man from Médéa.", "Mourad S., the architect, with the roof key on every ghost night."],
      ["3", "Five of the eight stolen jewels were already sold months earlier; the safe held copies.", "Lyes S., the owner's son, off work on all five sale days."],
      ["4", "The victim's last phone call at 21:52 never happened. Everyone is checking the wrong time.", "Leïla H., his wife, who moved company money to her account."],
      ["5", "The door list was changed, and the killer is not a suspect at all.", "Slimane M., \"Ammi Slimane\", the friend on the phone."],
    ],
    { size: 17 },
  ),
  H2("Level 0 in detail: the tutorial"),
  body("**Pâtisserie Nedjma, Blida, Saturday 8 March 1986.** At 17:00 Zohra put the wedding baklawa in the cold room and locked the door. At 20:00 it was gone. There is one key, and everyone who takes it writes it in the key list. Two tables: `people` (4 rows) and `key_log` (6 rows)."),
  body("Six guided steps show the player what to do next: open the case file, turn on the computer, run `SELECT * FROM people;`, filter the key list with `WHERE`, read the suspects in People, then answer in the notebook."),
  callout(["SELECT * FROM key_log WHERE key_name = 'COLD ROOM';", "", "-> Zohra 16:55-17:02 · Samir 18:40-18:52 · Zohra 20:00-20:03", "   Samir said he did not touch the key. He lied."], "term", "The query that solves it"),
  
);

// 05 SQL
add(
  pageBreak(),
  H1("Learning SQL step by step", "pedagogy"),
  body("Each level teaches **one new idea** and reuses the old ones. The player always sees a working example first, from a tutorial step or a hint, and then writes a variation. Table and column names stay short and plain: `people`, `door_log`, `key_log`, `name`, `time`, `place`."),
  table(
    [["Level", 900], ["Skill", 2600], ["Question the player asks", CONTENT_W - 3500]],
    [
      ["0", "SELECT, WHERE =", "Who took the cold-room key?"],
      ["1", "AND, BETWEEN, ORDER BY", "Who went into the office during the match, in time order?"],
      ["2", "JOIN", "Which name goes with key 7, and which door does key 7 open?"],
      ["3", "COUNT, SUM, GROUP BY", "How many stolen jewels were already sold, and who was off work on those days?"],
      ["4", "Two JOINs, IS NULL", "Which taxi came back in time, and which payments have no receipt?"],
      ["5", "Subquery", "Who else shares this home phone number?"],
    ],
  ),
  H2("The SQL help card"),
  body("A card beside the Terminal explains each SQL word in one or two everyday words, in both languages."),
  table(
    [["SQL word", 2200], ["Means (EN)", 3700], ["Veut dire (FR)", CONTENT_W - 5900]],
    [
      ["`SELECT`", "Show", "Affiche"],
      ["`FROM`", "From this table", "Dans cette table"],
      ["`WHERE`", "Only if", "Seulement si"],
      ["`AND` / `BETWEEN`", "And also / between two values", "Et aussi / entre deux valeurs"],
      ["`ORDER BY`", "Sort by", "Trie par"],
      ["`JOIN … ON`", "Link two tables", "Relie deux tables"],
      ["`GROUP BY`, `COUNT`, `SUM`", "Put in groups, count, add", "Fais des groupes, compte, additionne"],
      ["`IS NULL`", "Is empty", "Est vide"],
    ],
    { size: 17 },
  ),
  H2("Safe by design"),
  bullet("The database is **read-only**. Commands that change data, such as `DELETE`, are refused with a friendly message."),
  bullet("One query at a time. Errors come with a short hint, for example \"Check the column names in the TABLES list\"."),
  bullet("Clues are recognised from the **rows** a query returns, not from the exact SQL text, so any correct query works."),
  pageBreak(),
);

// 06 art direction
add(
  H1("Art direction and inspiration", "look"),
  body("TRACE uses a **hybrid** style. The physical world (desk, objects, photos) is painted like a dark anime background: inked outlines, soft painted light, worn textures. The computer is not painted at all: it is a **real, working interface** styled like a 1990s operating system. The contrast makes the screen feel like a separate, cold world on a warm desk."),
  ...figure("reference.jpg", "Approved mood reference for the desk. Its painted text and interface were not reused; the game draws all text live."),
  H2("Style keywords"),
  table(
    [["Desk", Math.floor(CONTENT_W / 2)], ["Computer", CONTENT_W - Math.floor(CONTENT_W / 2)]],
    [
      ["Dark walnut, worn leather mat, brass", "Dusty teal desktop with a dithered pattern"],
      ["One warm amber lamp, deep shadows", "Warm-grey bevelled windows, burgundy title bars"],
      ["Inked lines, painted light, film grain", "Pixel icons, a taskbar and a clock set in 1986"],
      ["Paper: cream, stamps, handwriting", "Terminal: deep green, amber and soft green text"],
    ],
  ),
  H2("Inspiration"),
  bullet("**Noir films and detective desks**: one lamp, papers everywhere, a phone that rings at night."),
  bullet("**Anime environment painting**: calm, detailed backgrounds where objects tell a story."),
  bullet("**Early 1990s desktops**: bevelled buttons, blocky icons, a green terminal."),
  bullet("**Algeria in the 1980s**: pastry shops, football clubs, old Casbah houses, jewellers in Kabylie."),
  ...figure("assets.jpg", "Desk objects, generated as illustrations and cut out so each one is a separate, clickable layer.", PX_W, 0.4),
  
);

// 07 palettes
add(
  H1("Colour palettes", "colour"),
  body("All colours come from one set of named tokens, used in the game's CSS and in the Figma design file. Four palettes share one rule: warm on the desk, cool on the screen."),
  ...palette("Desk and lamp", [
    ["Walnut light", "9A5429", "Lit wood near the lamp"],
    ["Walnut", "56331F", "Main desk wood"],
    ["Walnut dark", "180F0D", "Shadows, page edges"],
    ["Leather", "3A2519", "Desk mat, notebook cover"],
    ["Brass", "B08A4A", "Lamp, notebook corners, outlines on dark"],
    ["Lamplight", "EEAF4A", "Lamp glow, active tabs, hover light"],
  ]),
  ...palette("Paper and ink", [
    ["Paper", "ECE2C6", "Case file, documents, notebook pages"],
    ["Manila", "CFAB6B", "The case folder"],
    ["Ink", "2B2219", "All text on paper"],
    ["Soft ink", "5A4A38", "Labels and small notes"],
    ["Pen blue", "223352", "Handwriting"],
    ["Stamp red", "9B2A20", "Stamps, \"secret\", new-clue marks"],
  ]),
  ...palette("Computer desktop", [
    ["Dusty teal", "4A6461", "Desktop wallpaper"],
    ["Window grey", "5B544C", "Window frames and buttons"],
    ["Bevel light", "8A8072", "Raised edges"],
    ["Burgundy", "6E2430", "Active title bar, main buttons"],
    ["Well beige", "BFB498", "Lists and cards inside windows"],
  ]),
  ...palette("Terminal", [
    ["Terminal black-green", "07130D", "Terminal background"],
    ["Panel green", "0B1B13", "Side panels"],
    ["Soft green", "8CC29A", "Normal text and results"],
    ["Amber", "E8A84A", "SQL keywords, headings, evidence rows"],
    ["Error coral", "F08A6C", "Rejected queries"],
  ]),
  
);

// 08 typography
const sample = (font, name, use, text, size) =>
  new TableRow({
    cantSplit: true,
    children: [
      cell([P(run(name, { font: F.mono, size: 16, bold: true }), { after: 20 }), P(run(use, { font: F.mono, size: 15, color: C.inkSoft }), { after: 0, line: 230 })], { w: 3000, fill: "F4ECD8" }),
      cell(P(run(text, { font, size, color: font === F.crt ? C.amber : font === F.mono ? C.termGreen : C.ink }), { after: 0, line: 280 }), { w: CONTENT_W - 3000, fill: font === F.crt || font === F.mono ? C.termBg : "F4ECD8", va: VerticalAlign.CENTER }),
    ],
  });
add(
  H1("Typography", "type"),
  body("Six free Google fonts, each with one job, embedded here so the file looks the same anywhere. Game text is always live, never painted into images, so it can be translated and read aloud."),
  new Table({
    width: { size: CONTENT_W, type: WidthType.DXA },
    columnWidths: [3000, CONTENT_W - 3000],
    borders: { top: line(C.ink, 8), bottom: line(C.ink, 8), left: NB, right: NB, insideHorizontal: line("BFAE86", 2), insideVertical: NB },
    rows: [
      sample(F.title, "Special Elite", "Titles, stamps, tabs, labels", "The Baklawa Tray", 30),
      sample(F.body, "Courier Prime", "Typed documents and case files", "At 17:00, Zohra put it in the cold room.", 22),
      sample(F.hand, "Kalam", "Handwriting: notebook, signatures", "Samir lied about the key.", 28),
      sample(F.crt, "VT323", "Computer titles and the boot screen", "TRACE/OS  ·  WELCOME, DETECTIVE.", 28),
      sample(F.mono, "IBM Plex Mono", "SQL, tables and computer text", "SELECT * FROM key_log;", 20),
      sample(F.serif, "Libre Baskerville", "The newspaper at the end of a case", "Shipping Executive Held", 26),
    ],
  }),
  
);

// 09 screens
add(
  H1("Screens of the game", "screens", true),
  body("All screenshots below were taken from the playable tutorial at 1600 × 900."),
  pair(["01-intro.jpg", "Title screen, English."], ["01-intro-fr.jpg", "The same screen in French."]),
  ...figure("02-desk.jpg", "The desk. Every object is a separate clickable picture; a guide line shows the next tutorial step."),
  pair(["03-desk-lamp-off.jpg", "Lamp off: the room goes dark and the screen glows."], ["08-minu.jpg", "Minu says a line when clicked."]),
  pair(["04-casefile.jpg", "The case file opens over a blurred desk."], ["05-photo.jpg", "The photo, enlarged. It can be turned over."]),
  pair(["06-cluepaper.jpg", "The clue paper: a café receipt."], ["07-phone.jpg", "The phone: Ammi Slimane gives hints."]),
  pair(["09-boot.jpg", "The computer starts up."], ["10-os-desktop.jpg", "The desktop: People, Terminal, Clues."]),
  pair(["11-terminal-ready.jpg", "The Terminal, ready for a first query."], ["12-terminal-people.jpg", "Results: rows that prove something are marked."]),
  pair(["13-terminal-found.jpg", "The key-list query finds Samir's lie."], ["14-people.jpg", "People: portrait, what they say, your mark."]),
  pair(["15-clues.jpg", "Clues, grouped by proof type."], ["16-notebook.jpg", "Notebook: clues on the left, suspect board on the right."]),
  pair(["17-answer.jpg", "The answer: who, when and the proofs."], ["18-solved.jpg", "Case solved: stars and the ending."]),
  pair(["20-desk-solved.jpg", "After the case: the counter and the screen say SOLVED."], null),
  pageBreak(),
);

// 10 interface
add(
  H1("Interface, sound and language rules", "experience"),
  H2("How things react"),
  table(
    [["Moment", 2600], ["Behaviour", CONTENT_W - 2600]],
    [
      ["Hovering a desk object", "It lifts slightly, gets a warm rim of light and shows a paper label with its name."],
      ["Unread item", "A small amber dot sits on its corner until it is opened."],
      ["Opening a paper", "The desk stays behind it, blurred and darkened. Esc or \"Back to the desk\" closes it."],
      ["Going to the computer", "The view pushes in to the screen and fades; the computer boots. Any key skips the boot text."],
      ["Leaving the computer", "The picture collapses to a line, like an old screen, and the desk returns."],
      ["New clue", "A note slides in at the top right and the counter goes up."],
      ["Wrong answer", "The report comes back with a red stamp and says which proof is missing."],
    ],
  ),
  H2("Sound"),
  body("Sounds are made in the browser (paper, clicks, typing, the phone ring, the screen turning on and off), so the game has almost no audio files. Minu's meow is a real recording, credited in the project README. Sound can be turned off at any time."),
  H2("Language rules"),
  body("The players are Algerian students, so every line the player reads follows the same rules in English and French:"),
  bullet("Short sentences, under 15 words, one idea each. Everyday words only."),
  bullet("One thing has one name everywhere: a door list is always \"door list\" (liste des entrées)."),
  bullet("French uses simple tenses: présent, passé composé, imparfait."),
  bullet("Names, companies and codes inside the data are never translated, so a query works in both languages."),
  H2("Accessibility"),
  bullet("Every desk object is a real button with a name, reachable with the keyboard; focus is clearly shown."),
  bullet("Text has strong contrast on paper and on the dark screens."),
  bullet("No timer: the player can think as long as they need."),
  pageBreak(),
);

// 11 tech
add(
  H1("Technology", "build"),
  table(
    [["Part", 2600], ["Choice", CONTENT_W - 2600]],
    [
      ["Framework", "Next.js 15 (App Router) with React 19 and TypeScript"],
      ["Styling", "Tailwind CSS 4 plus hand-written CSS for the desk, papers and computer"],
      ["SQL engine", "SQLite compiled to WebAssembly (sql.js), running inside the browser, read-only"],
      ["SQL editor", "CodeMirror 6 with SQL colours, autocomplete from the case tables, Ctrl+Enter to run"],
      ["Game state", "One React context and reducer, saved in the browser session"],
      ["Cases", "Each case is a data file: story, people, tables, clue rules, hints and tutorial steps"],
      ["Languages", "Every text is an English/French pair, chosen when the page shows it"],
      ["Design", "Figma file with tokens, components and 49 screens and state boards"],
      ["Backend", "Django microservices behind one gateway, run together with Docker Compose"],
      ["Databases", "PostgreSQL for application data; one read-only SQLite file per case"],
    ],
  ),
  H2("Microservices"),
  body("The backend is split into three Django services, as planned in the project presentation. Each service owns its own data, and the frontend only talks to the gateway."),
  table(
    [["Service", 2600], ["Responsibility", CONTENT_W - 2600]],
    [
      ["Gateway", "Single entry point at /api. Routes each request to the right service."],
      ["Case Service", "Django REST Framework. Stories, suspects, documents, hints and table lists. Never the answers."],
      ["Investigation Service", "Django REST Framework. Player progress, clues found, the suspect board, answers and stars. Holds the clue and answer rules."],
      ["SQL Query Service", "Django with SQLGlot. Parses each query, allows only reading, checks which tables it may use, then runs it on the case's SQLite file."],
    ],
  ),
  H2("How a query becomes a clue"),
  num("The SQL Query Service parses the query with SQLGlot: one statement, read-only, only allowed tables.", "tech"),
  num("It runs on the case's read-only SQLite copy. Today's prototype does the same in the browser with sql.js.", "tech"),
  num("The case's clue rules look at the returned rows (for example \"Samir and the cold-room key, 18:40\").", "tech"),
  num("Matching rows are marked in the result, the clue is logged, and the notebook updates.", "tech"),
  num("Some clues are deduced from others, for example \"he lied\" once both his words and the key list are found.", "tech"),
  callout(["The answer is checked against the case rules: who, when, and one clue per proof box. With the microservices, these rules live in the Investigation Service, so players cannot read the solution in the browser."], "note", "Fair play"),
  
);

// 12 status
add(
  H1("Status and next steps", "production"),
  table(
    [["Area", 2600], ["Status", 1700], ["Notes", CONTENT_W - 4300]],
    [
      ["Level 0, The Baklawa Tray", "Playable", "Solved from start to finish in English and French"],
      ["Levels 1 to 5", "Written", "Stories, suspects, key queries and twists are written; full tables still to enter"],
      ["Desk art", "In the game", "Painted objects cut out from generated illustrations; Minu added"],
      ["Computer interface", "In the game", "1990s desktop, three apps, green terminal"],
      ["Figma design", "Approved", "Full visual design with components and states"],
      ["Evidence photos", "To do", "One photo per level, to be generated so it matches the case text exactly"],
      ["Django microservices", "In development", "Gateway, Case, Investigation and SQL Query services, Docker Compose"],
    ],
  ),
  H2("Next steps"),
  num("Finish the three Django services and connect the frontend through the gateway.", "next"),
  num("Enter the tables and clue rules for Level 1, then play-test it with students.", "next"),
  num("Generate the photo for each level and check every detail against its story.", "next"),
  num("Build Levels 2 to 5 in order, play-testing each one before the next.", "next"),
  num("Test on smaller laptops and slower computers.", "next"),
  num("Add a short end screen that links the six cases together.", "next"),
  H2("Credits"),
  body("Game design, story, SQL cases, art direction and development: the group members named on the cover. Fonts: Special Elite, Courier Prime, Kalam, VT323, IBM Plex Mono and Libre Baskerville (SIL Open Font License). Minu's meow: La Sonothèque. Desk illustrations generated with AI image tools from the group's own prompts and art direction, then cut out and edited."),
  P(run("— End of file —", { font: F.hand, size: 28, color: "223352" }), { align: AlignmentType.CENTER }),
);

// ---------- assemble ----------
const header = new Header({
  children: [
    P([run("TRACE  ·  GAME DESIGN DOCUMENT", { font: F.mono, size: 15, color: C.inkSoft, spacing: 30 })], {
      after: 0,
      border: { bottom: line("BFAE86", 4) },
    }),
  ],
});
const footer = new Footer({
  children: [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "PAGE ", font: F.title, size: 16, color: C.stamp }), new TextRun({ children: [PageNumber.CURRENT], font: F.title, size: 16, color: C.stamp })],
    }),
  ],
});

const numbering = {
  config: [
    { reference: "dash", levels: [{ level: 0, format: LevelFormat.BULLET, text: "—", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 300 } }, run: { color: C.stamp } } }] },
    ...["steps", "rules", "tech", "next"].map((r) => ({
      reference: r,
      levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 320 } }, run: { font: F.title, color: C.stamp } } }],
    })),
  ],
};

const page = { size: { width: 11906, height: 16838 }, margin: { top: 1134, right: 1134, bottom: 1134, left: 1134, header: 560, footer: 560 } };
const d = new Document({
  creator: "TRACE group",
  title: "TRACE · Game Design Document",
  description: "Game design document for TRACE, a detective game solved with SQL.",
  background: { color: C.paper },
  fonts: [
    { name: F.title, data: FONT("SpecialElite-Regular.ttf"), characterSet: CharacterSet.ANSI },
    { name: F.body, data: FONT("CourierPrime-Regular.ttf"), characterSet: CharacterSet.ANSI },
    { name: F.hand, data: FONT("Kalam-Regular.ttf"), characterSet: CharacterSet.ANSI },
    { name: F.crt, data: FONT("VT323-Regular.ttf"), characterSet: CharacterSet.ANSI },
    { name: F.mono, data: FONT("IBMPlexMono-Regular.ttf"), characterSet: CharacterSet.ANSI },
    { name: F.serif, data: FONT("LibreBaskerville-Regular.ttf"), characterSet: CharacterSet.ANSI },
  ],
  numbering,
  styles: {
    default: { document: { run: { font: F.body, size: 21, color: C.ink } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: F.title, size: 40, color: C.ink }, paragraph: { spacing: { before: 0, after: 200 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: F.title, size: 26, color: C.ink }, paragraph: { spacing: { before: 220, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  sections: [
    { properties: { page }, children: cover },
    { properties: { page }, headers: { default: header }, footers: { default: footer }, children: doc },
  ],
});
Packer.toBuffer(d).then((b) => {
  fs.writeFileSync(OUT, b);
  console.log("written", OUT, b.length);
});
