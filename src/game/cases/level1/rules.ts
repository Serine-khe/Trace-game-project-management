import type { CaseRules, PredSpec } from "@/game/rulesSpec";

// LEVEL 1 rules, as data (see src/game/rulesSpec.ts). A visit is recognised
// when the person and the time are in the same row. Names are written in every
// table (no JOIN yet), so rows are matched by name: an id column could equal a
// person's number by chance.

const ABDELKADER: PredSpec = { contains: "Abdelkader" };
const KHEIRA: PredSpec = { contains: "Kheira" };
const HOUARI: PredSpec = { contains: "Houari" };

export const RULES: CaseRules = {
  query: [
    { clueId: "houari_visit", row: [HOUARI, { contains: "16:05" }] },
    { clueId: "kheira_visit", row: [KHEIRA, { contains: "16:20" }] },
    { clueId: "abdelkader_visit", row: [ABDELKADER, { contains: "16:29" }] },
    { clueId: "abdelkader_visit", row: [ABDELKADER, { contains: "16:36" }] },
    { clueId: "abdelkader_loan", row: [ABDELKADER, { approx: 40000 }] },
  ],

  derived: [
    { clueId: "abdelkader_lied", requires: [["abdelkader_says"], ["abdelkader_visit"], ["penalty_paper"]] },
    { clueId: "header", requires: [["abdelkader_says"], ["penalty_paper"]] },
  ],

  conclusion: {
    culprit: 2,
    window: "w3",
    bonus: ["header", "kheira_saw_box"],
    required: [
      {
        anyOf: ["abdelkader_visit"],
        missing: {
          en: "One proof is missing: show that the person was there. Look at the office visits.",
          fr: "Il manque une preuve : montre que la personne était là. Regarde les visites du bureau.",
        },
      },
      {
        anyOf: ["abdelkader_lied", "header"],
        missing: {
          en: "One proof is missing: show that the person lied. Compare what they say with the newspaper.",
          fr: "Il manque une preuve : montre que la personne a menti. Compare ce qu'elle dit avec le journal.",
        },
      },
      {
        anyOf: ["abdelkader_loan"],
        missing: {
          en: "One proof is missing: why did the person do it? Look at the loans.",
          fr: "Il manque une preuve : pourquoi la personne l'a fait ? Regarde les dettes.",
        },
      },
    ],
    wrong: {
      3: { en: "It is not Kheira. The guard saw her leave with empty hands.", fr: "Ce n'est pas Kheira. Le gardien l'a vue sortir les mains vides." },
      4: {
        en: "It is not Houari. He left at 16:08, and Kheira still saw the box at 16:20.",
        fr: "Ce n'est pas Houari. Il est sorti à 16 h 08, et Kheira a encore vu la boîte à 16 h 20.",
      },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: {
      en: "Who went into the office after Kheira saw the box?",
      fr: "Qui est entré au bureau après que Kheira a vu la boîte ?",
    },
    windowWrong: {
      en: "The time is wrong. When was this person in the office?",
      fr: "L'heure n'est pas bonne. Quand est-ce que cette personne était au bureau ?",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "Well done! It was Abdelkader.", fr: "Bravo ! C'était Abdelkader." },
    },
    solvedFeedback: [
      {
        en: "He was in the office from 16:29 to 16:36. He said he watched the goal, but he was not there. And he owed 40,000 DA.",
        fr: "Il était au bureau de 16 h 29 à 16 h 36. Il a dit qu'il a vu le but, mais il n'était pas là. Et il devait 40 000 DA.",
      },
    ],
  },
};
