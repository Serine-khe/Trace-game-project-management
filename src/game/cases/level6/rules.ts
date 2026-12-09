import type { CaseRules } from "@/game/rulesSpec";

// LEVEL 6 rules, as data (see src/game/rulesSpec.ts). The culprit is Rachid K.:
// with Bouzid on leave, he gave Bouzid's account the right to read loan files
// for 40 minutes (22:58–23:40), read the Benali file from his own office, and
// took the right back. bouzid_away opens the INSPECTOR badge, rachid_granted
// the DIRECTOR badge (see BADGES in ./tables).

export const RULES: CaseRules = {
  query: [
    // TRAINEE: Bouzid was on leave in Biskra (JOIN + BETWEEN on dates).
    {
      clueId: "bouzid_away",
      row: [{ equals: "Biskra" }],
      maxRows: 4,
      needs: {
        pred: { equals: "Bouzid T." },
        sql: "emp_id\\s*=\\s*1\\b",
        hint: { en: "Whose leave is this? JOIN employees to see the name.", fr: "C'est le congé de qui ? Fais un JOIN avec employees pour voir le nom." },
      },
    },
    // INSPECTOR: the new right for BOUZID was given by RACHID at 22:58.
    { clueId: "rachid_granted", row: [{ equals: "RACHID" }, { contains: "1986-12-23 22:58" }], maxRows: 5 },
    // INSPECTOR: the 23:10 read came from terminal T4, the deputy manager's office.
    {
      clueId: "read_from_t4",
      row: [{ contains: "1986-12-23 23:10" }],
      maxRows: 10,
      needs: {
        pred: { equals: "DEPUTY MANAGER OFFICE" },
        hint: { en: "From which room? JOIN terminals to see the room of each terminal.", fr: "Depuis quelle pièce ? Fais un JOIN avec terminals pour voir la pièce de chaque terminal." },
      },
    },
    // DIRECTOR: Rachid is the guarantor of Kaci Transport, the rival.
    {
      clueId: "rachid_guarantor",
      row: [{ equals: "Kaci Transport" }],
      maxRows: 4,
      needs: {
        pred: { equals: "Rachid K." },
        sql: "guarantor\\s*(=|LIKE)\\s*'[^']*Rachid",
        hint: { en: "Who is the guarantor of this loan? Add the column guarantor.", fr: "Qui est le garant de ce prêt ? Ajoute la colonne guarantor." },
      },
    },
    // DIRECTOR: the file read at 23:10 is Benali's (a query inside a query, or a JOIN).
    {
      clueId: "benali_read",
      row: [{ contains: "Hadj Benali" }],
      maxRows: 2,
      needs: {
        pred: { contains: "23:10" },
        sql: "access_log|file_id\\s*(=|IN)\\s*\\(?\\s*1\\b",
        hint: { en: "Which file was read at 23:10? Take its file_id from access_log.", fr: "Quel dossier a été lu à 23 h 10 ? Prends son file_id dans access_log." },
      },
    },
  ],

  derived: [
    { clueId: "not_bouzid", requires: [["bouzid_away"], ["read_from_t4"]] },
    { clueId: "rachid_there", requires: [["rachid_granted"], ["read_from_t4"]] },
    { clueId: "rachid_lied", requires: [["rachid_says"], ["rachid_there"]] },
    { clueId: "rachid_reason", requires: [["rachid_guarantor"], ["kaci_letter"]] },
    { clueId: "rachid_slip", requires: [["rachid_says"], ["benali_read"]] },
  ],

  conclusion: {
    culprit: 2,
    window: "w2",
    bonus: ["not_bouzid", "rachid_slip", "benali_read"],
    required: [
      {
        anyOf: ["rachid_there"],
        missing: {
          en: "One proof is missing: show who opened the door for Bouzid's account, and from which room the file was read.",
          fr: "Il manque une preuve : montre qui a ouvert la porte au compte de Bouzid, et depuis quelle pièce le dossier a été lu.",
        },
      },
      {
        anyOf: ["rachid_lied"],
        missing: {
          en: "One proof is missing: show that the person lied about the evening. Read their words again.",
          fr: "Il manque une preuve : montre que la personne a menti sur la soirée. Relis ce qu'elle a dit.",
        },
      },
      {
        anyOf: ["rachid_reason"],
        missing: {
          en: "One proof is missing: why? Read the letter on the desk, and look at the loan files.",
          fr: "Il manque une preuve : pourquoi ? Lis la lettre sur le bureau, et regarde les dossiers de prêt.",
        },
      },
    ],
    wrong: {
      1: {
        en: "It is not Bouzid. He was on leave in Biskra from 20 to 27 December. Someone else used his account.",
        fr: "Ce n'est pas Bouzid. Il était en congé à Biskra du 20 au 27 décembre. Quelqu'un d'autre a utilisé son compte.",
      },
      3: {
        en: "It is not Yasmina. She left at 19:30, and the new right was given by RACHID, not by her.",
        fr: "Ce n'est pas Yasmina. Elle est partie à 19 h 30, et le nouveau droit a été donné par RACHID, pas par elle.",
      },
      4: {
        en: "It is not Hocine. He has no user name: he cannot use the bank's computer.",
        fr: "Ce n'est pas Hocine. Il n'a pas de nom d'utilisateur : il ne peut pas utiliser l'ordinateur de la banque.",
      },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: {
      en: "Look at who gave the new right, and from which room the file was read.",
      fr: "Regarde qui a donné le nouveau droit, et depuis quelle pièce le dossier a été lu.",
    },
    windowWrong: {
      en: "The time is wrong. Bouzid's account could read the loan files only between granted_at and revoked_at.",
      fr: "L'heure n'est pas bonne. Le compte de Bouzid pouvait lire les dossiers seulement entre granted_at et revoked_at.",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "It was Rachid. The Rhumel file is closed.", fr: "C'était Rachid. Le dossier du Rhumel est fermé." },
    },
    solvedFeedback: [
      {
        en: "At 22:58, RACHID gave Bouzid's account the right to read loan files. At 23:10, the Benali file was read from T4, his own office. At 23:40, he took the right back.",
        fr: "À 22 h 58, RACHID a donné au compte de Bouzid le droit de lire les dossiers. À 23 h 10, le dossier Benali a été lu depuis T4, son propre bureau. À 23 h 40, il a repris le droit.",
      },
      {
        en: "He said he went home at 20:00. He is the guarantor of Kaci Transport, and the next week Kaci knew Benali's numbers.",
        fr: "Il a dit qu'il était rentré à 20 h. Il est le garant de Kaci Transport, et la semaine suivante Kaci connaissait les chiffres de Benali.",
      },
    ],
  },
};
