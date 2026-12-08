import type { Localizable } from "@/game/i18n";
import type { TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 2 · The Ghost of Dar El Yasmine — case data. Casbah, 16–24 June 1986.
// Same rows as scripts/check_levels.py (L2). New skill: a first JOIN (two
// tables); small extra: LIKE. Door names stay in capitals in both languages.
// ---------------------------------------------------------------------------

/** What the guard heard, per note. The footstep notes are 1, 3 and 5. */
export const HEARD = {
  1: { en: "footsteps on the roof", fr: "des pas sur le toit" },
  2: { en: "a cat on the stairs", fr: "un chat dans l'escalier" },
  3: { en: "footsteps again: eleven steps, a stop, three steps", fr: "encore des pas : onze pas, un arrêt, trois pas" },
  4: { en: "only the wind", fr: "seulement le vent" },
  5: { en: "the same footsteps", fr: "les mêmes pas" },
  6: { en: "a neighbour says: hammer noise", fr: "une voisine dit : bruit de marteau" },
};

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "house_people",
    label: { en: "People of the house", fr: "Les gens de la maison" },
    description: {
      en: "The people who have a key to Dar El Yasmine.",
      fr: "Les personnes qui ont une clé de Dar El Yasmine.",
    },
    columns: [
      { name: "person_id", type: "INTEGER", key: "PK", note: { en: "The number of the person", fr: "Le numéro de la personne" } },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
    ],
    rows: [
      [1, "Mourad S.", { en: "Architect, lives in Médéa", fr: "Architecte, habite à Médéa" }],
      [2, "Farid H.", { en: "Cousin of the owner", fr: "Cousin du propriétaire" }],
      [3, "Nassim B.", { en: "Wants to buy the house", fr: "Veut acheter la maison" }],
      [4, "Tahar L.", { en: "Night guard", fr: "Gardien de nuit" }],
    ],
  },
  {
    name: "key_book",
    label: { en: "Key book", fr: "Cahier des clés" },
    description: {
      en: "One line each time someone takes a key: which door, who, which night, and when the key came back.",
      fr: "Une ligne chaque fois que quelqu'un prend une clé : quelle porte, qui, quelle nuit, et quand la clé est revenue.",
    },
    columns: [
      { name: "line", type: "INTEGER", key: "PK" },
      { name: "door", type: "TEXT", note: "FRONT DOOR, WORK ROOM, ROOF, CELLAR" },
      {
        name: "person_id",
        type: "INTEGER",
        key: "FK",
        references: "house_people.person_id",
        note: { en: "The number of the person: JOIN with house_people to see the name", fr: "Le numéro de la personne : fais un JOIN avec house_people pour voir le nom" },
      },
      { name: "night", type: "TEXT", note: { en: "Day (YYYY-MM-DD)", fr: "Jour (AAAA-MM-JJ)" } },
      { name: "taken_at", type: "TEXT", note: { en: "Time: key taken", fr: "Heure : clé prise" } },
      { name: "given_back", type: "TEXT", note: { en: "Time: key back", fr: "Heure : clé rendue" } },
    ],
    rows: [
      [1, "WORK ROOM", 2, "1986-06-16", "21:00", "07:30"],
      [2, "ROOF", 1, "1986-06-16", "22:40", "23:30"],
      [3, "WORK ROOM", 2, "1986-06-18", "21:10", "07:20"],
      [4, "ROOF", 1, "1986-06-18", "23:05", "23:50"],
      [5, "FRONT DOOR", 3, "1986-06-19", "09:00", "09:40"],
      [6, "WORK ROOM", 2, "1986-06-21", "20:55", "07:10"],
      [7, "ROOF", 1, "1986-06-21", "22:50", "23:35"],
      [8, "CELLAR", 4, "1986-06-22", "20:00", "20:20"],
      [9, "FRONT DOOR", 4, "1986-06-24", "19:00", "07:00"],
      [10, "ROOF", 1, "1986-06-24", "22:25", "00:10"],
    ],
  },
  {
    name: "guard_notes",
    label: { en: "Guard's notes", fr: "Notes du gardien" },
    description: {
      en: "What the night guard heard, night by night.",
      fr: "Ce que le gardien de nuit a entendu, nuit par nuit.",
    },
    columns: [
      { name: "note_id", type: "INTEGER", key: "PK" },
      { name: "night", type: "TEXT", note: { en: "Day (YYYY-MM-DD)", fr: "Jour (AAAA-MM-JJ)" } },
      { name: "time", type: "TEXT" },
      { name: "heard", type: "TEXT", note: { en: "What he heard", fr: "Ce qu'il a entendu" } },
    ],
    rows: [
      [1, "1986-06-16", "23:10", HEARD[1]],
      [2, "1986-06-17", "01:00", HEARD[2]],
      [3, "1986-06-18", "23:20", HEARD[3]],
      [4, "1986-06-20", "22:00", HEARD[4]],
      [5, "1986-06-21", "23:15", HEARD[5]],
      [6, "1986-06-24", "23:30", HEARD[6]],
    ],
  },
];
