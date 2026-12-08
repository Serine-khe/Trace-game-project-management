import type { CaseRules, PredSpec } from "@/game/rulesSpec";
import { SAYS } from "./tables";

// LEVEL 0 rules, as data (see src/game/rulesSpec.ts). Statements are matched
// against the case data in both languages, never against one language's
// wording. SELECT * is welcome.

const SAMIR: PredSpec = { person: [3, "Samir"] };

const coldRoom = {
  pred: { contains: "COLD ROOM" },
  sql: "key_name\\s*(=|LIKE|IN)\\s*\\(?[^)]*'[^']*COLD",
  hint: {
    en: "Which key is this? Add the column key_name.",
    fr: "C'est quelle clé ? Ajoute la colonne key_name.",
  },
};

export const RULES: CaseRules = {
  query: [
    { clueId: "samir_key", row: [SAMIR, { contains: "18:40" }], needs: coldRoom },
    { clueId: "samir_key", row: [SAMIR, { contains: "18:52" }], needs: coldRoom },
    { clueId: "samir_says", row: [{ oneOf: [SAYS[3].en, SAYS[3].fr] }] },
    { clueId: "zohra_flowers", row: [{ oneOf: [SAYS[1].en, SAYS[1].fr] }] },
  ],

  derived: [
    { clueId: "samir_lied", requires: [["samir_says"], ["samir_key"]] },
    { clueId: "flowers", requires: [["samir_says"], ["zohra_flowers"]] },
  ],

  conclusion: {
    culprit: 3,
    window: "w3",
    bonus: ["cafe_paper", "flowers"],
    required: [
      {
        anyOf: ["samir_key"],
        missing: {
          en: "One proof is missing: show that the person was there. Look at the key list.",
          fr: "Il manque une preuve : montre que la personne était là. Regarde la liste des clés.",
        },
      },
      {
        anyOf: ["samir_lied", "flowers"],
        missing: {
          en: "One proof is missing: show that the person lied. Read what the suspects say.",
          fr: "Il manque une preuve : montre que la personne a menti. Lis ce que disent les suspects.",
        },
      },
    ],
    wrong: {
      2: { en: "It is not Nadia. She only took the flour room key.", fr: "Ce n'est pas Nadia. Elle a seulement pris la clé de la farine." },
      4: { en: "It is not Omar. He only took the flour room key.", fr: "Ce n'est pas Omar. Il a seulement pris la clé de la farine." },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: { en: "Look at the key list again. You can do it.", fr: "Regarde encore la liste des clés. Tu peux le faire." },
    windowWrong: {
      en: "The time is wrong. When did this person have the key?",
      fr: "L'heure n'est pas bonne. Quand est-ce que cette personne avait la clé ?",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "Well done! It was Samir.", fr: "Bravo ! C'était Samir." },
    },
    solvedFeedback: [
      {
        en: "Samir took the key at 18:40. He said he did not touch it. That was a lie.",
        fr: "Samir a pris la clé à 18 h 40. Il a dit qu'il ne l'a pas touchée. C'était un mensonge.",
      },
    ],
  },
};
