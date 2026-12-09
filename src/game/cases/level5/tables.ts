import type { Localizable } from "@/game/i18n";
import type { TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 5 · The False List — case data. Police archive, Algiers, night of
// 13–14 December 1986. Same rows as scripts/check_levels.py (L5).
// New skill: subqueries (IN / NOT IN, = (SELECT …)). Small extra: <>.
// Lines 48 (Slimane IN 19:40) and 52 (Slimane OUT) were removed; lines 51
// and 53 (Mahfoud) were written after 22:40.
// ---------------------------------------------------------------------------

export const CLOSED_NOTE = { en: "closed from computer 3", fr: "fermé depuis l'ordinateur 3" };

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "people",
    label: { en: "People", fr: "Personnes" },
    description: { en: "Everyone linked to the case, with their home phone.", fr: "Toutes les personnes liées à l'affaire, avec leur téléphone." },
    columns: [
      { name: "person_id", type: "INTEGER", key: "PK" },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
      { name: "home_phone", type: "TEXT" },
    ],
    rows: [
      [1, "Mahfoud R.", { en: "Was in prison", fr: "A été en prison" }, "54 20 07"],
      [2, "Hafid Z.", { en: "Uses computer 3, code OP2", fr: "Utilise l'ordinateur 3, code OP2" }, "61 33 90"],
      [3, "Rabah F.", { en: "Cleaner", fr: "Agent d'entretien" }, "58 12 44"],
      [4, "Adel M.", { en: "Worked at the Blida mill in 1983", fr: "Travaillait au moulin de Blida en 1983" }, "63 41 18"],
      [5, "Slimane M.", { en: "Types the lists, keeps the codes", fr: "Tape les listes, garde les codes" }, "63 41 18"],
      [6, "Nassima K.", { en: "Journalist", fr: "Journaliste" }, "60 08 25"],
      [7, "Saïd G.", { en: "Night guard", fr: "Gardien de nuit" }, "57 70 31"],
    ],
  },
  {
    name: "entry_book",
    label: { en: "Entry book", fr: "Registre des entrées" },
    description: {
      en: "Every person who comes IN or goes OUT of the archive. Each line has a number, in order.",
      fr: "Chaque personne qui entre (IN) ou sort (OUT) des archives. Chaque ligne a un numéro, dans l'ordre.",
    },
    columns: [
      { name: "line_no", type: "INTEGER", key: "PK", note: { en: "Line number, one after the other", fr: "Numéro de ligne, l'un après l'autre" } },
      { name: "person_id", type: "INTEGER", key: "FK", references: "people.person_id" },
      { name: "direction", type: "TEXT", note: "IN / OUT" },
      { name: "at", type: "TEXT", note: { en: "Date and time (YYYY-MM-DD HH:MM)", fr: "Date et heure (AAAA-MM-JJ HH:MM)" } },
    ],
    rows: [
      [40, 6, "IN", "1986-12-13 08:30"], [41, 2, "IN", "1986-12-13 08:45"],
      [42, 5, "IN", "1986-12-13 09:00"], [43, 3, "IN", "1986-12-13 14:00"],
      [44, 5, "OUT", "1986-12-13 17:30"], [45, 2, "OUT", "1986-12-13 18:05"],
      [46, 7, "IN", "1986-12-13 19:00"], [47, 6, "OUT", "1986-12-13 19:15"],
      [49, 6, "IN", "1986-12-13 19:55"], [50, 3, "OUT", "1986-12-13 22:40"],
      [51, 1, "IN", "1986-12-13 20:17"],
      [53, 1, "OUT", "1986-12-13 21:05"],
      [54, 3, "IN", "1986-12-14 08:00"], [55, 2, "IN", "1986-12-14 08:40"],
    ],
  },
  {
    name: "computer_log",
    label: { en: "Computer log", fr: "Journal des ordinateurs" },
    description: { en: "Who used which archive computer, with which code, and when.", fr: "Qui a utilisé quel ordinateur des archives, avec quel code, et quand." },
    columns: [
      { name: "session_id", type: "INTEGER", key: "PK" },
      { name: "computer", type: "INTEGER" },
      { name: "code", type: "TEXT", note: { en: "Each person's code (NK is Nassima's)", fr: "Le code de chaque personne (NK est celui de Nassima)" } },
      { name: "start_at", type: "TEXT" },
      { name: "end_at", type: "TEXT" },
      { name: "note", type: "TEXT" },
    ],
    rows: [
      [1, 3, "OP2", "1986-12-13 09:10", "1986-12-13 17:55", null],
      [2, 2, "OP4", "1986-12-13 10:00", "1986-12-13 12:00", null],
      [3, 1, "NK", "1986-12-13 20:00", "1986-12-13 22:20", CLOSED_NOTE],
      [4, 3, "OP2", "1986-12-13 22:18", "1986-12-13 22:25", null],
      [5, 3, "OP2", "1986-12-13 23:41", "1986-12-13 23:58", null],
      [6, 3, "OP2", "1986-12-14 07:52", "1986-12-14 07:58", null],
    ],
  },
  {
    name: "nassima_notes",
    label: { en: "Nassima's notes", fr: "Notes de Nassima" },
    description: {
      en: "Nassima compared the 1983 Blida list in our computer (list_name) with a photo of the real page (photo_name).",
      fr: "Nassima a comparé la liste de Blida de 1983 dans notre ordinateur (list_name) avec une photo de la vraie page (photo_name).",
    },
    columns: [
      { name: "note_id", type: "INTEGER", key: "PK" },
      { name: "list_name", type: "TEXT", note: { en: "Name in our computer", fr: "Nom dans notre ordinateur" } },
      { name: "photo_name", type: "TEXT", note: { en: "Name on the photo of the real page", fr: "Nom sur la photo de la vraie page" } },
    ],
    rows: [
      [1, "Karim D.", "Karim D."],
      [2, "Mahfoud R.", "Adel M."],
      [3, "Yacine B.", "Yacine B."],
      [4, "Omar L.", "Omar L."],
    ],
  },
];
