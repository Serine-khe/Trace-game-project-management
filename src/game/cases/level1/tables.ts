import type { Localizable } from "@/game/i18n";
import type { TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 1 · The Match Money — case data. Oran, Friday 11 April 1986.
// Same rows as scripts/check_levels.py (L1), where every solving query is tested.
// ---------------------------------------------------------------------------

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "club_staff",
    label: { en: "Club staff", fr: "Le personnel du club" },
    description: {
      en: "The people who work for Nadi El Bahia.",
      fr: "Les personnes qui travaillent pour le Nadi El Bahia.",
    },
    columns: [
      { name: "staff_id", type: "INTEGER", key: "PK", note: { en: "The number of the person", fr: "Le numéro de la personne" } },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
    ],
    rows: [
      [1, "Miloud A.", { en: "Counts the money", fr: "Compte l'argent" }],
      [2, "Abdelkader Z.", { en: "Works in the club office", fr: "Travaille au bureau du club" }],
      [3, "Kheira M.", { en: "Sells tickets", fr: "Vend les tickets" }],
      [4, "Houari B.", { en: "Washes the team clothes", fr: "Lave les tenues de l'équipe" }],
    ],
  },
  {
    name: "office_visits",
    label: { en: "Office visits", fr: "Visites du bureau" },
    description: {
      en: "The guard writes one line for each visit to the club office: when the person went in, and when they came out.",
      fr: "Le gardien écrit une ligne pour chaque visite au bureau du club : quand la personne est entrée, et quand elle est sortie.",
    },
    columns: [
      { name: "visit_id", type: "INTEGER", key: "PK" },
      {
        name: "staff_id",
        type: "INTEGER",
        key: "FK",
        references: "club_staff.staff_id",
        note: { en: "The number of the person", fr: "Le numéro de la personne" },
      },
      { name: "went_in", type: "TEXT", note: { en: "Time: went in", fr: "Heure : entrée" } },
      { name: "came_out", type: "TEXT", note: { en: "Time: came out", fr: "Heure : sortie" } },
    ],
    rows: [
      [1, 3, "11:40", "11:55"],
      [2, 2, "12:30", "13:10"],
      [3, 4, "13:15", "13:20"],
      [4, 1, "14:30", "15:50"],
      [5, 4, "16:05", "16:08"],
      [6, 3, "16:20", "16:24"],
      [7, 2, "16:29", "16:36"],
      [8, 1, "16:50", "16:55"],
    ],
  },
  {
    name: "loans",
    label: { en: "Loans", fr: "Dettes" },
    description: {
      en: "Money the staff borrowed, and the day they must pay it back.",
      fr: "L'argent que le personnel a emprunté, et le jour où il faut le rendre.",
    },
    columns: [
      { name: "loan_id", type: "INTEGER", key: "PK" },
      {
        name: "staff_id",
        type: "INTEGER",
        key: "FK",
        references: "club_staff.staff_id",
        note: { en: "The number of the person", fr: "Le numéro de la personne" },
      },
      { name: "lender", type: "TEXT", note: { en: "Who gave the money", fr: "Qui a donné l'argent" } },
      { name: "amount", type: "INTEGER", note: "DA" },
      { name: "pay_back_on", type: "TEXT", note: { en: "Day to pay back (YYYY-MM-DD)", fr: "Jour pour rendre (AAAA-MM-JJ)" } },
    ],
    rows: [
      [1, 1, "Bank BEA", 8000, "1987-01-01"],
      [2, 2, { en: "Shop Benali", fr: "Magasin Benali" }, 3500, "1986-05-15"],
      [3, 2, "Hadj Brahim", 40000, "1986-04-11"],
      [4, 3, { en: "The club", fr: "Le club" }, 5000, "1986-09-30"],
      [5, 4, { en: "His brother", fr: "Son frère" }, 2000, "1986-06-01"],
    ],
  },
];
