import type { CaseRules } from "@/game/rulesSpec";
import { JEWELS } from "./tables";

// LEVEL 3 rules, as data (see src/game/rulesSpec.ts). The twist: the real
// jewels were already sold in Algiers; the safe held copies. The proofs need
// a JOIN (recap) and COUNT / SUM / GROUP BY (the level's new skill).

const necklace = [JEWELS["TF-03"].en, JEWELS["TF-03"].fr];

export const RULES: CaseRules = {
  query: [
    // Who went into the safe room in the evening (JOIN to see the name).
    { clueId: "lyes_safe", row: [{ contains: "Lyes" }, { contains: "20:15" }] },
    { clueId: "lyes_safe", row: [{ contains: "Lyes" }, { contains: "20:37" }] },
    { clueId: "ourida_safe", row: [{ contains: "Ourida" }, { contains: "21:12" }] },
    // Stolen jewels already sold before the theft (JOIN on code).
    { clueId: "sold_before", row: [{ oneOf: necklace }, { contains: "1986-03-18" }] },
    // How many and how much (COUNT, SUM).
    { clueId: "sold_total", row: [{ approx: 108000 }] },
    // Off work on every sale day (GROUP BY person).
    { clueId: "lyes_off", row: [{ person: [2, "Lyes"] }, { approx: 5 }], maxRows: 6 },
  ],

  derived: [
    { clueId: "lyes_lied", requires: [["lyes_says"], ["lyes_off"]] },
    { clueId: "five_names", requires: [["lyes_says"], ["sold_before"]] },
    { clueId: "sold_jewels", requires: [["letter"], ["sold_before"], ["lyes_off"]] },
    { clueId: "ourida_lied", requires: [["ourida_says"], ["ourida_safe"]] },
  ],

  conclusion: {
    culprit: 2,
    window: "w2",
    bonus: ["five_names", "window_inside", "sold_total"],
    required: [
      {
        anyOf: ["lyes_safe"],
        missing: {
          en: "One proof is missing: show that the person was in the safe room in the evening.",
          fr: "Il manque une preuve : montre que la personne était dans la salle du coffre le soir.",
        },
      },
      {
        anyOf: ["lyes_lied", "five_names"],
        missing: {
          en: "One proof is missing: show that the person lied. Was he really at work every day?",
          fr: "Il manque une preuve : montre que la personne a menti. Était-il vraiment au travail tous les jours ?",
        },
      },
      {
        anyOf: ["sold_jewels"],
        missing: {
          en: "One proof is missing: why? Look at the sales in Algiers and read the letter.",
          fr: "Il manque une preuve : pourquoi ? Regarde les ventes à Alger et lis la lettre.",
        },
      },
    ],
    wrong: {
      3: {
        en: "It is not Ourida. She came at 21:12 for two minutes, found the safe already empty and was afraid. That is why she lied about Azazga.",
        fr: "Ce n'est pas Ourida. Elle est venue à 21 h 12 pour deux minutes, a trouvé le coffre déjà vide et a eu peur. C'est pour ça qu'elle a menti sur Azazga.",
      },
      4: { en: "It is not Belkacem. He is never in the safe room list.", fr: "Ce n'est pas Belkacem. Il n'est jamais dans la liste de la salle du coffre." },
      5: {
        en: "It is not Arezki. He has been in hospital since 2 March and cannot walk. Someone signed his name.",
        fr: "Ce n'est pas Arezki. Il est à l'hôpital depuis le 2 mars et ne peut pas marcher. Quelqu'un a signé à sa place.",
      },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: {
      en: "Who went into the safe room after the boss closed it, and who went to Algiers on the sale days?",
      fr: "Qui est entré dans la salle du coffre après le patron, et qui est allé à Alger les jours des ventes ?",
    },
    windowWrong: {
      en: "The time is wrong. When was this person in the safe room?",
      fr: "L'heure n'est pas bonne. Quand est-ce que cette personne était dans la salle du coffre ?",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "Well done! It was Lyes.", fr: "Bravo ! C'était Lyes." },
    },
    solvedFeedback: [
      {
        en: "Lyes was in the safe room from 20:15 to 20:37. He said he works every day, but he was off on all five sale days in Algiers.",
        fr: "Lyes était dans la salle du coffre de 20 h 15 à 20 h 37. Il a dit qu'il travaille tous les jours, mais il était en congé les cinq jours des ventes à Alger.",
      },
      {
        en: "He had sold five real jewels for 108,000 DA and put copies in the safe. The expert was coming on Saturday.",
        fr: "Il avait vendu cinq vrais bijoux pour 108 000 DA et mis des copies dans le coffre. L'expert venait samedi.",
      },
    ],
  },
};
