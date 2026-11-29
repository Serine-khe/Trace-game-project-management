import type { Localizable } from "@/game/i18n";
import type { TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 0 · The Baklawa Tray — single source of truth for the case data.
// The same rows feed the SQL database and the People cards.
// ---------------------------------------------------------------------------

/** What each person says, by person_id. */
export const SAYS = {
  1: {
    en: "I locked the door at 17:00. I put gold flowers on the baklawa. I was alone, so nobody saw them.",
    fr: "J'ai fermé la porte à 17 h. J'ai mis des fleurs dorées sur la baklawa. J'étais seule, donc personne ne les a vues.",
  },
  2: { en: "I only took the key to the flour room.", fr: "J'ai seulement pris la clé de la farine." },
  3: {
    en: "I did not touch the cold room key. I never saw that baklawa with the gold flowers.",
    fr: "Je n'ai pas touché la clé de la chambre froide. Je n'ai jamais vu cette baklawa aux fleurs dorées.",
  },
  4: { en: "I went to the flour room two times.", fr: "Je suis allé deux fois chercher de la farine." },
};

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "people",
    label: { en: "People", fr: "Personnes" },
    description: { en: "The people who work in the shop.", fr: "Les personnes qui travaillent dans la pâtisserie." },
    columns: [
      { name: "person_id", type: "INTEGER", key: "PK", note: { en: "The number of the person", fr: "Le numéro de la personne" } },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
      { name: "says", type: "TEXT", note: { en: "What the person says", fr: "Ce que la personne dit" } },
    ],
    rows: [
      [1, "Zohra K.", { en: "Owner", fr: "Patronne" }, SAYS[1]],
      [2, "Nadia B.", { en: "Helper", fr: "Aide" }, SAYS[2]],
      [3, "Samir R.", { en: "Delivery boy", fr: "Livreur" }, SAYS[3]],
      [4, "Omar T.", { en: "Baker", fr: "Boulanger" }, SAYS[4]],
    ],
  },
  {
    name: "key_log",
    label: { en: "Key list", fr: "Liste des clés" },
    description: {
      en: "Every person who takes a key writes it here. Saturday 8 March 1986.",
      fr: "Chaque personne qui prend une clé l'écrit ici. Samedi 8 mars 1986.",
    },
    columns: [
      { name: "id", type: "INTEGER", key: "PK" },
      { name: "key_name", type: "TEXT", note: "COLD ROOM, FLOUR ROOM" },
      {
        name: "person_id",
        type: "INTEGER",
        key: "FK",
        references: "people.person_id",
        note: { en: "The number of the person", fr: "Le numéro de la personne" },
      },
      { name: "taken_at", type: "TEXT", note: { en: "Time: key taken", fr: "Heure : clé prise" } },
      { name: "back_at", type: "TEXT", note: { en: "Time: key back", fr: "Heure : clé rendue" } },
    ],
    rows: [
      [1, "FLOUR ROOM", 4, "14:10", "14:25"],
      [2, "COLD ROOM", 1, "16:55", "17:02"],
      [3, "FLOUR ROOM", 2, "17:20", "17:31"],
      [4, "COLD ROOM", 3, "18:40", "18:52"],
      [5, "FLOUR ROOM", 4, "19:05", "19:15"],
      [6, "COLD ROOM", 1, "20:00", "20:03"],
    ],
  },
];
