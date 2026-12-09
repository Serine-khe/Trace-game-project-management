import type { Localizable } from "@/game/i18n";
import type { TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 3 · The Jewels of Ath Yenni — case data. Tizi Ouzou, 11 Sept. 1986.
// Same rows as scripts/check_levels.py (L3). New skill: COUNT, SUM, GROUP BY.
// ---------------------------------------------------------------------------

export const JEWELS = {
  "TF-01": { en: "crown", fr: "couronne" },
  "TF-02": { en: "belt", fr: "ceinture" },
  "TF-03": { en: "necklace", fr: "collier" },
  "TF-04": { en: "brooch", fr: "broche" },
  "TF-05": { en: "bracelet", fr: "bracelet" },
  "TF-06": { en: "earrings", fr: "boucles d'oreilles" },
  "TF-07": { en: "fibula", fr: "fibule" },
  "TF-08": { en: "ring", fr: "bague" },
};

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "shop_people",
    label: { en: "Shop people", fr: "Les gens du magasin" },
    description: { en: "The people of the Ath Yenni jewel shop.", fr: "Les personnes de la bijouterie d'Ath Yenni." },
    columns: [
      { name: "person_id", type: "INTEGER", key: "PK", note: { en: "The number of the person", fr: "Le numéro de la personne" } },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
    ],
    rows: [
      [1, "Mokrane S.", { en: "The boss", fr: "Le patron" }],
      [2, "Lyes S.", { en: "Son of the boss", fr: "Fils du patron" }],
      [3, "Ourida H.", { en: "Does the accounts", fr: "Fait les comptes" }],
      [4, "Belkacem B.", { en: "Repairs locks", fr: "Répare les serrures" }],
      [5, "Arezki O.", { en: "Makes jewels", fr: "Fabrique les bijoux" }],
    ],
  },
  {
    name: "safe_room",
    label: { en: "Safe room list", fr: "Liste de la salle du coffre" },
    description: {
      en: "Each time someone opens the safe room door: who, when they went in, when they came out (11 September).",
      fr: "Chaque fois que quelqu'un ouvre la salle du coffre : qui, quand il est entré, quand il est sorti (11 septembre).",
    },
    columns: [
      { name: "entry_id", type: "INTEGER", key: "PK" },
      { name: "person_id", type: "INTEGER", key: "FK", references: "shop_people.person_id", note: { en: "The number of the person", fr: "Le numéro de la personne" } },
      { name: "went_in", type: "TEXT", note: { en: "Time: went in", fr: "Heure : entrée" } },
      { name: "came_out", type: "TEXT", note: { en: "Time: came out", fr: "Heure : sortie" } },
    ],
    rows: [
      [1, 1, "08:30", "08:45"],
      [2, 3, "09:10", "09:30"],
      [3, 2, "12:00", "12:10"],
      [4, 1, "17:55", "18:10"],
      [5, 2, "20:15", "20:37"],
      [6, 3, "21:12", "21:14"],
    ],
  },
  {
    name: "stolen_jewels",
    label: { en: "Stolen jewels", fr: "Bijoux volés" },
    description: { en: "The eight wedding jewels that were in the safe.", fr: "Les huit bijoux de mariage qui étaient dans le coffre." },
    columns: [
      { name: "code", type: "TEXT", key: "PK", note: { en: "The jewel's code", fr: "Le code du bijou" } },
      { name: "name", type: "TEXT" },
      { name: "price", type: "INTEGER", note: "DA" },
    ],
    rows: [
      ["TF-01", JEWELS["TF-01"], 32000],
      ["TF-02", JEWELS["TF-02"], 28000],
      ["TF-03", JEWELS["TF-03"], 22000],
      ["TF-04", JEWELS["TF-04"], 14000],
      ["TF-05", JEWELS["TF-05"], 12000],
      ["TF-06", JEWELS["TF-06"], 9000],
      ["TF-07", JEWELS["TF-07"], 7000],
      ["TF-08", JEWELS["TF-08"], 6000],
    ],
  },
  {
    name: "algiers_sales",
    label: { en: "Sales in Algiers", fr: "Ventes à Alger" },
    description: {
      en: "Jewels from this region sold to a shop in Algiers this year, and who signed for them.",
      fr: "Bijoux de la région vendus à un magasin d'Alger cette année, et qui a signé.",
    },
    columns: [
      { name: "sale_id", type: "INTEGER", key: "PK" },
      { name: "code", type: "TEXT", key: "FK", references: "stolen_jewels.code", note: { en: "The jewel's code", fr: "Le code du bijou" } },
      { name: "sale_date", type: "TEXT", note: { en: "Day (YYYY-MM-DD)", fr: "Jour (AAAA-MM-JJ)" } },
      { name: "signed", type: "TEXT", note: { en: "Name the seller wrote", fr: "Nom écrit par le vendeur" } },
    ],
    rows: [
      [1, "TF-03", "1986-03-18", "Arezki O."],
      [2, "TF-05", "1986-04-15", "Arezki O."],
      [3, "TF-01", "1986-05-20", "Arezki O."],
      [4, "TF-04", "1986-07-01", "Arezki O."],
      [5, "TF-02", "1986-08-12", "Arezki O."],
    ],
  },
  {
    name: "days_off",
    label: { en: "Days off", fr: "Jours de congé" },
    description: { en: "The days each person did not come to work this year.", fr: "Les jours où chaque personne n'est pas venue travailler cette année." },
    columns: [
      { name: "off_id", type: "INTEGER", key: "PK" },
      { name: "person_id", type: "INTEGER", key: "FK", references: "shop_people.person_id", note: { en: "The number of the person", fr: "Le numéro de la personne" } },
      { name: "day", type: "TEXT", note: { en: "Day (YYYY-MM-DD)", fr: "Jour (AAAA-MM-JJ)" } },
    ],
    rows: [
      [1, 2, "1986-03-18"],
      [2, 3, "1986-04-15"],
      [3, 2, "1986-04-15"],
      [4, 2, "1986-05-20"],
      [5, 3, "1986-06-10"],
      [6, 2, "1986-07-01"],
      [7, 1, "1986-07-22"],
      [8, 2, "1986-08-12"],
    ],
  },
];
