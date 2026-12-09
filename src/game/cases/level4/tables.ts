import type { Localizable } from "@/game/i18n";
import type { TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 4 · Table 9 — case data. Port of Annaba, Tuesday 4 November 1986.
// Same rows as scripts/check_levels.py (L4). New skill: IS NULL. Small extras:
// LIMIT, joins on text columns (car, address). Codes stay in capitals.
// ---------------------------------------------------------------------------

const payments: [number, string, number, string, string | null][] = [
  [1, "ACC-90", 45000, "Abdelhamid H.", "R-201"], [2, "ACC-77", 80000, "Kamel H.", null],
  [3, "ACC-91", 12000, "Abdelhamid H.", "R-202"], [4, "ACC-90", 30000, "Kamel H.", "R-203"],
  [5, "ACC-77", 52000, "Kamel H.", null], [6, "ACC-92", 8000, "Abdelhamid H.", "R-204"],
  [7, "ACC-91", 15000, "Kamel H.", "R-205"], [8, "ACC-50", 6000, "Abdelhamid H.", null],
  [9, "ACC-77", 70000, "Kamel H.", null], [10, "ACC-93", 22000, "Abdelhamid H.", "R-206"],
  [11, "ACC-90", 40000, "Abdelhamid H.", "R-207"], [12, "ACC-92", 9500, "Kamel H.", "R-208"],
  [13, "ACC-77", 48000, "Kamel H.", null], [14, "ACC-93", 18000, "Abdelhamid H.", "R-209"],
  [15, "ACC-91", 11000, "Kamel H.", "R-210"], [16, "ACC-90", 52000, "Abdelhamid H.", "R-211"],
  [17, "ACC-77", 62000, "Kamel H.", null], [18, "ACC-92", 7000, "Abdelhamid H.", "R-212"],
  [19, "ACC-93", 26000, "Kamel H.", "R-213"], [20, "ACC-90", 35000, "Abdelhamid H.", "R-214"],
];

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "contacts",
    label: { en: "Contacts", fr: "Contacts" },
    description: { en: "The people around Abdelhamid H., with their address and bank account.", fr: "Les personnes autour d'Abdelhamid H., avec leur adresse et leur compte bancaire." },
    columns: [
      { name: "person_id", type: "INTEGER", key: "PK" },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
      { name: "address", type: "TEXT", note: { en: "Where taxis are called from", fr: "D'où on appelle les taxis" } },
      { name: "account", type: "TEXT", note: { en: "Bank account", fr: "Compte bancaire" } },
    ],
    rows: [
      [1, "Kamel H.", { en: "His brother", fr: "Son frère" }, "HOTEL ROOM 214", "ACC-12"],
      [2, "Samia G.", { en: "Secretary", fr: "Secrétaire" }, "HOTEL ROOM 215", "ACC-31"],
      [3, "Leïla H.", { en: "His wife, does the accounts", fr: "Sa femme, fait les comptes" }, "VILLA HADDAD", "ACC-77"],
      [4, "Toufik S.", { en: "Lost his job at the port", fr: "A perdu son travail au port" }, "RUE GAMBETTA", "ACC-50"],
    ],
  },
  {
    name: "port_gate",
    label: { en: "Port gate", fr: "Porte du port" },
    description: { en: "Cars that came through the port gate in the evening.", fr: "Les voitures passées par la porte du port le soir." },
    columns: [
      { name: "gate_id", type: "INTEGER", key: "PK" },
      { name: "car", type: "TEXT" },
      { name: "time_in", type: "TEXT" },
      { name: "time_out", type: "TEXT" },
    ],
    rows: [
      [1, "TRUCK 08", "19:30", "19:45"],
      [2, "TAXI 17", "20:58", "21:14"],
      [3, "TAXI 41", "21:54", "22:13"],
    ],
  },
  {
    name: "taxi_calls",
    label: { en: "Taxi calls", fr: "Appels de taxi" },
    description: { en: "Where each taxi was called from that evening.", fr: "D'où chaque taxi a été appelé ce soir-là." },
    columns: [
      { name: "car", type: "TEXT", key: "PK" },
      { name: "called_from", type: "TEXT", note: { en: "An address, as in contacts", fr: "Une adresse, comme dans contacts" } },
      { name: "driver", type: "TEXT" },
    ],
    rows: [
      ["TAXI 17", "VILLA HADDAD", "Ali"],
      ["TAXI 41", "HOTEL ROOM 214", "Mustapha"],
    ],
  },
  {
    name: "office_phone",
    label: { en: "Office phone", fr: "Téléphone du bureau" },
    description: { en: "Every call to or from the office phone on 4 November.", fr: "Tous les appels vers ou depuis le téléphone du bureau le 4 novembre." },
    columns: [
      { name: "call_id", type: "INTEGER", key: "PK" },
      { name: "from_phone", type: "TEXT", note: "OFFICE, BANK, PORT, HOUSE, HOTEL" },
      { name: "to_phone", type: "TEXT" },
      { name: "time", type: "TEXT" },
      { name: "answered", type: "TEXT", note: "YES / NO" },
    ],
    rows: [
      [1, "OFFICE", "BANK", "14:10", "YES"],
      [2, "OFFICE", "BANK", "15:20", "YES"],
      [3, "BANK", "OFFICE", "16:05", "YES"],
      [4, "OFFICE", "PORT", "17:30", "YES"],
      [5, "OFFICE", "HOUSE", "20:40", "YES"],
      [6, "HOUSE", "OFFICE", "22:16", "NO"],
      [7, "HOTEL", "OFFICE", "22:48", "NO"],
    ],
  },
  {
    name: "company_payments",
    label: { en: "Company payments", fr: "Paiements de la société" },
    description: { en: "Payments made by Transit El Marsa, who signed them, and the receipt number.", fr: "Les paiements de Transit El Marsa, qui les a signés, et le numéro de reçu." },
    columns: [
      { name: "pay_id", type: "INTEGER", key: "PK" },
      { name: "account", type: "TEXT", note: { en: "The account that got the money", fr: "Le compte qui a reçu l'argent" } },
      { name: "amount", type: "INTEGER", note: "DA" },
      { name: "signed_by", type: "TEXT" },
      { name: "receipt", type: "TEXT", note: { en: "NULL: no receipt", fr: "NULL : pas de reçu" } },
    ],
    rows: payments,
  },
];
