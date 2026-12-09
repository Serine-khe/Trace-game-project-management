import type { Localizable } from "@/game/i18n";
import type { CaseBadge, TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// LEVEL 6 · The Rhumel File — case data. Banque du Rhumel (a made-up bank),
// Constantine, Tuesday 23 December 1986. Same rows as scripts/check_levels.py (L6).
// New skill: permissions and time windows (granted_at < at < revoked_at).
// The final exam: it uses every earlier skill. Tables open by badge.
// ---------------------------------------------------------------------------

export const BADGES: CaseBadge[] = [
  { id: "TRAINEE", tables: ["employees", "leave_requests", "terminals"] },
  { id: "INSPECTOR", tables: ["employees", "leave_requests", "terminals", "access_log", "permissions"], unlockedBy: ["bouzid_away"] },
  { id: "DIRECTOR", tables: ["employees", "leave_requests", "terminals", "access_log", "permissions", "loan_files"], unlockedBy: ["rachid_granted"] },
];

export const TABLES: Localizable<TableDef>[] = [
  {
    name: "employees",
    label: { en: "Employees", fr: "Employés" },
    description: { en: "The bank's staff, with the user name each one types on the computer.", fr: "Le personnel de la banque, avec le nom d'utilisateur que chacun tape sur l'ordinateur." },
    columns: [
      { name: "emp_id", type: "INTEGER", key: "PK" },
      { name: "name", type: "TEXT" },
      { name: "job", type: "TEXT" },
      { name: "user_name", type: "TEXT", note: { en: "Empty: this person has no computer account", fr: "Vide : cette personne n'a pas de compte sur l'ordinateur" } },
    ],
    rows: [
      [1, "Bouzid T.", { en: "Counter clerk", fr: "Guichetier" }, "BOUZID"],
      [2, "Rachid K.", { en: "Deputy manager", fr: "Directeur adjoint" }, "RACHID"],
      [3, "Yasmina A.", { en: "Computer room chief", fr: "Cheffe de la salle informatique" }, "YASMINA"],
      [4, "Hocine L.", { en: "Night guard", fr: "Gardien de nuit" }, null],
      [5, "Naïma B.", { en: "Manager's secretary", fr: "Secrétaire du directeur" }, "NAIMA"],
    ],
  },
  {
    name: "leave_requests",
    label: { en: "Leave requests", fr: "Demandes de congé" },
    description: { en: "Days off: who, from which day to which day, and where they went.", fr: "Les congés : qui, de quel jour à quel jour, et où la personne est allée." },
    columns: [
      { name: "leave_id", type: "INTEGER", key: "PK" },
      { name: "emp_id", type: "INTEGER", key: "FK", references: "employees.emp_id" },
      { name: "first_day", type: "TEXT", note: { en: "YYYY-MM-DD", fr: "AAAA-MM-JJ" } },
      { name: "last_day", type: "TEXT", note: { en: "YYYY-MM-DD", fr: "AAAA-MM-JJ" } },
      { name: "place", type: "TEXT" },
    ],
    rows: [
      [1, 4, "1986-11-10", "1986-11-14", "Batna"],
      [2, 5, "1986-12-01", "1986-12-03", "Constantine"],
      [3, 1, "1986-12-20", "1986-12-27", "Biskra"],
      [4, 3, "1987-01-05", "1987-01-09", "Annaba"],
    ],
  },
  {
    name: "terminals",
    label: { en: "Terminals", fr: "Terminaux" },
    description: { en: "The bank's computer screens, and the room each one is in.", fr: "Les écrans d'ordinateur de la banque, et la pièce de chacun." },
    columns: [
      { name: "terminal", type: "TEXT", key: "PK" },
      { name: "room", type: "TEXT" },
    ],
    rows: [
      ["T1", "COUNTER"],
      ["T2", "COUNTER"],
      ["T3", "COMPUTER ROOM"],
      ["T4", "DEPUTY MANAGER OFFICE"],
      ["T5", "MANAGER OFFICE"],
    ],
  },
  {
    name: "access_log",
    label: { en: "Access log", fr: "Journal des accès" },
    description: { en: "Every LOGIN, READ and LOGOUT on the bank's computer. READ gives the file_id of the loan file.", fr: "Chaque LOGIN, READ et LOGOUT sur l'ordinateur de la banque. READ donne le file_id du dossier de prêt." },
    columns: [
      { name: "log_id", type: "INTEGER", key: "PK" },
      { name: "user_name", type: "TEXT" },
      { name: "terminal", type: "TEXT", key: "FK", references: "terminals.terminal" },
      { name: "action", type: "TEXT", note: "LOGIN / READ / LOGOUT" },
      { name: "file_id", type: "INTEGER", note: { en: "Only for READ", fr: "Seulement pour READ" } },
      { name: "at", type: "TEXT", note: { en: "Date and time (YYYY-MM-DD HH:MM)", fr: "Date et heure (AAAA-MM-JJ HH:MM)" } },
    ],
    rows: [
      [1, "NAIMA", "T5", "LOGIN", null, "1986-12-23 08:30"],
      [2, "YASMINA", "T3", "LOGIN", null, "1986-12-23 08:40"],
      [3, "RACHID", "T4", "LOGIN", null, "1986-12-23 09:00"],
      [4, "RACHID", "T4", "READ", 3, "1986-12-23 11:20"],
      [5, "NAIMA", "T5", "LOGOUT", null, "1986-12-23 17:00"],
      [6, "YASMINA", "T3", "LOGOUT", null, "1986-12-23 19:30"],
      [7, "RACHID", "T4", "LOGOUT", null, "1986-12-23 20:00"],
      [8, "BOUZID", "T4", "LOGIN", null, "1986-12-23 23:05"],
      [9, "BOUZID", "T4", "READ", 1, "1986-12-23 23:10"],
      [10, "BOUZID", "T4", "LOGOUT", null, "1986-12-23 23:20"],
    ],
  },
  {
    name: "permissions",
    label: { en: "Permissions", fr: "Permissions" },
    description: {
      en: "Who can read what, who gave the right, when it started (granted_at) and when it was taken back (revoked_at, empty if still open).",
      fr: "Qui peut lire quoi, qui a donné le droit, quand il a commencé (granted_at) et quand il a été repris (revoked_at, vide s'il est encore ouvert).",
    },
    columns: [
      { name: "perm_id", type: "INTEGER", key: "PK" },
      { name: "user_name", type: "TEXT" },
      { name: "can_read", type: "TEXT" },
      { name: "granted_by", type: "TEXT" },
      { name: "granted_at", type: "TEXT" },
      { name: "revoked_at", type: "TEXT" },
    ],
    rows: [
      [1, "BOUZID", "accounts", "YASMINA", "1985-03-01 09:00", null],
      [2, "RACHID", "loan_files", "YASMINA", "1984-06-10 10:00", null],
      [3, "NAIMA", "letters", "YASMINA", "1985-09-15 09:00", null],
      [4, "YASMINA", "everything", "MANAGER", "1983-01-02 08:00", null],
      [5, "BOUZID", "loan_files", "RACHID", "1986-12-23 22:58", "1986-12-23 23:40"],
    ],
  },
  {
    name: "loan_files",
    label: { en: "Loan files", fr: "Dossiers de prêt" },
    description: { en: "The bank's loan files. Some are SECRET. The guarantor promises to pay if the client cannot.", fr: "Les dossiers de prêt de la banque. Certains sont SECRET. Le garant promet de payer si le client ne peut pas." },
    columns: [
      { name: "file_id", type: "INTEGER", key: "PK" },
      { name: "client", type: "TEXT" },
      { name: "amount", type: "INTEGER", note: "DA" },
      { name: "status", type: "TEXT", note: "OPEN / WAITING / SECRET" },
      { name: "guarantor", type: "TEXT" },
    ],
    rows: [
      [1, "Hadj Benali, building company", 9500000, "SECRET", "none"],
      [2, "Bouchama bakery", 120000, "OPEN", "none"],
      [3, "Kaci Transport", 4200000, "WAITING", "Rachid K."],
      [4, "Ferhat textile", 800000, "OPEN", "none"],
    ],
  },
];
