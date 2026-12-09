import type { CaseRules } from "@/game/rulesSpec";
import { CLOSED_NOTE } from "./tables";

// LEVEL 5 rules, as data (see src/game/rulesSpec.ts). The killer is Slimane M.,
// the friend on the hint line: not a suspect card, just a row in `people`.
// He removed his own lines from the entry book and added false ones for Mahfoud.

export const RULES: CaseRules = {
  query: [
    // The entry book was changed: line 51 says 20:17 but comes after line 50 (22:40).
    { clueId: "mahfoud_lines", row: [{ approx: 51 }, { contains: "20:17" }] },
    { clueId: "rabah_out", row: [{ approx: 50 }, { contains: "22:40" }] },
    // The holes in the numbers (line_no + 1 NOT IN (SELECT line_no ...)).
    { clueId: "missing_lines", row: [{ approx: 47 }], maxRows: 2 },
    // Hafid's code used after he left (a query inside a query).
    {
      clueId: "op2_used",
      row: [{ contains: "1986-12-13 22:18" }],
      maxRows: 4,
      needs: {
        pred: { equals: "OP2" },
        sql: "code\\s*(=|LIKE|IN)\\s*\\(?[^)]*'OP2",
        hint: { en: "Whose code is this? Add the column code.", fr: "C'est le code de qui ? Ajoute la colonne code." },
      },
    },
    // Someone closed Nassima's computer from computer 3.
    { clueId: "closed_from_3", row: [{ equals: "NK" }, { oneOf: [CLOSED_NOTE.en, CLOSED_NOTE.fr] }] },
    // The two lists disagree (<>).
    { clueId: "photo_adel", row: [{ equals: "Mahfoud R." }, { equals: "Adel M." }] },
    // Who has the number 63 41 18 (= (SELECT home_phone ...)).
    {
      clueId: "slimane_phone",
      row: [{ contains: "Slimane" }],
      needs: {
        pred: { contains: "63 41 18" },
        sql: "home_phone\\s*(=|IN)",
        hint: { en: "Which phone is this? Add the column home_phone.", fr: "C'est quel téléphone ? Ajoute la colonne home_phone." },
      },
    },
  ],

  derived: [
    { clueId: "false_list", requires: [["mahfoud_lines"], ["rabah_out"]] },
    { clueId: "not_mahfoud", requires: [["phone_list"], ["mahfoud_lines"]] },
    { clueId: "slimane_there", requires: [["phone_list"], ["slimane_phone"]] },
    { clueId: "slimane_lied", requires: [["slimane_says"], ["slimane_there"]] },
    { clueId: "slimane_reason", requires: [["photo_adel"], ["slimane_phone"]] },
    { clueId: "slimane_codes", requires: [["op2_used"], ["closed_from_3"]] },
  ],

  conclusion: {
    culprit: 5,
    window: "w2",
    bonus: ["false_list", "not_mahfoud", "missing_lines", "slimane_codes"],
    required: [
      {
        anyOf: ["slimane_there"],
        missing: {
          en: "One proof is missing: show that the person was in the reading room. Look at the phone list on the desk.",
          fr: "Il manque une preuve : montre que la personne était dans la salle de lecture. Regarde la liste du téléphone sur le bureau.",
        },
      },
      {
        anyOf: ["slimane_lied"],
        missing: {
          en: "One proof is missing: show that the person lied about where they were.",
          fr: "Il manque une preuve : montre que la personne a menti sur l'endroit où elle était.",
        },
      },
      {
        anyOf: ["slimane_reason"],
        missing: {
          en: "One proof is missing: why? Compare Nassima's two lists, and find who lives with that person.",
          fr: "Il manque une preuve : pourquoi ? Compare les deux listes de Nassima, et trouve qui habite avec cette personne.",
        },
      },
    ],
    wrong: {
      1: {
        en: "It is not Mahfoud. Nassima phoned her newspaper at 21:36, after his “exit” at 21:05, and his lines were written after 22:40. Someone added them.",
        fr: "Ce n'est pas Mahfoud. Nassima a appelé son journal à 21 h 36, après sa « sortie » à 21 h 05, et ses lignes ont été écrites après 22 h 40. Quelqu'un les a ajoutées.",
      },
      2: {
        en: "It is not Hafid. He left at 18:05. Someone else used his code: someone who keeps the codes.",
        fr: "Ce n'est pas Hafid. Il est parti à 18 h 05. Quelqu'un d'autre a utilisé son code : quelqu'un qui garde les codes.",
      },
      3: {
        en: "It is not Rabah. He left at 22:40, but the code OP2 was used again at 23:41 and 07:52.",
        fr: "Ce n'est pas Rabah. Il est parti à 22 h 40, mais le code OP2 a encore servi à 23 h 41 et à 7 h 52.",
      },
      4: {
        en: "It is not Adel. He worked in Sétif all night; his boss says so. But who shares his home phone?",
        fr: "Ce n'est pas Adel. Il a travaillé à Sétif toute la nuit, son patron le confirme. Mais qui a le même téléphone que lui ?",
      },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: {
      en: "The answer can be anyone in the people table, not only the suspect cards.",
      fr: "La réponse peut être n'importe qui dans la table people, pas seulement les cartes des suspects.",
    },
    windowWrong: {
      en: "The time is wrong. Nassima was alive at 21:41, and her computer was closed at 22:20.",
      fr: "L'heure n'est pas bonne. Nassima était vivante à 21 h 41, et son ordinateur a été fermé à 22 h 20.",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "It was Slimane. Ammi Slimane.", fr: "C'était Slimane. Ammi Slimane." },
    },
    solvedFeedback: [
      {
        en: "Someone in the reading room called 63 41 18 at 23:52: Slimane's home. He said he was asleep there. He keeps the codes, so he could use OP2 and change the entry book.",
        fr: "Quelqu'un dans la salle de lecture a appelé le 63 41 18 à 23 h 52 : la maison de Slimane. Il a dit qu'il y dormait. Il garde les codes : il pouvait utiliser OP2 et changer le registre.",
      },
      {
        en: "The real 1983 page says Adel M., his son. Slimane wrote Mahfoud's name to save him, and Nassima had found the truth.",
        fr: "La vraie page de 1983 dit Adel M., son fils. Slimane a écrit le nom de Mahfoud pour le sauver, et Nassima avait trouvé la vérité.",
      },
    ],
  },
};
