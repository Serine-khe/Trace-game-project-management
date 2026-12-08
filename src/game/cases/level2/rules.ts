import type { CaseRules, PredSpec } from "@/game/rulesSpec";
import { HEARD } from "./tables";

// LEVEL 2 rules, as data (see src/game/rulesSpec.ts). key_book holds person
// numbers only, so a key is recognised by the NAME in the same row: the
// player has to JOIN key_book with house_people (the level's new skill).

const MOURAD: PredSpec = { contains: "Mourad" };

const roofDoor = {
  pred: { contains: "ROOF" },
  sql: "door\\s*(=|LIKE|IN)\\s*\\(?[^)]*'[^']*ROOF",
  hint: { en: "Which key is this? Add the column door.", fr: "C'est quelle clé ? Ajoute la colonne door." },
};

/** Footstep notes, in both languages. */
const steps = [HEARD[1], HEARD[3], HEARD[5]].flatMap((h) => [h.en, h.fr]);

export const RULES: CaseRules = {
  query: [
    // The ghost nights: the footstep notes, with their dates. A full dump of
    // guard_notes is too much to take in: filter with LIKE.
    { clueId: "ghost_nights", row: [{ oneOf: steps }, { contains: "1986-06-" }], maxRows: 4 },
    { clueId: "same_steps", row: [{ oneOf: [HEARD[3].en, HEARD[3].fr] }] },
    { clueId: "roof_key", row: [MOURAD, { contains: "1986-06-24" }, { contains: "22:25" }], needs: roofDoor },
    { clueId: "roof_ghost_nights", row: [MOURAD, { contains: "1986-06-21" }, { contains: "22:50" }], needs: roofDoor },
    { clueId: "roof_ghost_nights", row: [MOURAD, { contains: "1986-06-16" }, { contains: "22:40" }], needs: roofDoor },
    { clueId: "farid_slept", row: [{ contains: "Farid" }, { contains: "WORK ROOM" }, { contains: "1986-06-21" }] },
  ],

  derived: [
    { clueId: "mourad_lied", requires: [["mourad_says"], ["roof_key", "roof_ghost_nights"]] },
    { clueId: "tape_ghost", requires: [["same_steps"], ["receipt"], ["mourad_says"]] },
    { clueId: "farid_lied", requires: [["farid_says"], ["farid_slept"]] },
  ],

  conclusion: {
    culprit: 1,
    window: "w4",
    bonus: ["roof_ghost_nights", "ghost_nights"],
    required: [
      {
        anyOf: ["roof_key"],
        missing: {
          en: "One proof is missing: show that the person was there on 24 June. Who had the roof key that night?",
          fr: "Il manque une preuve : montre que la personne était là le 24 juin. Qui avait la clé du toit cette nuit-là ?",
        },
      },
      {
        anyOf: ["mourad_lied"],
        missing: {
          en: "One proof is missing: show that the person lied. Compare what they say with the key book.",
          fr: "Il manque une preuve : montre que la personne a menti. Compare ce qu'elle dit avec le cahier des clés.",
        },
      },
      {
        anyOf: ["tape_ghost"],
        missing: {
          en: "One proof is missing: how did they make the ghost, and why? Read the clue paper and listen to the guard.",
          fr: "Il manque une preuve : comment a-t-elle fait le fantôme, et pourquoi ? Lis le papier indice et écoute le gardien.",
        },
      },
    ],
    wrong: {
      2: {
        en: "It is not Farid. He slept in the work room on the ghost nights, but he was not in the house on 24 June.",
        fr: "Ce n'est pas Farid. Il a dormi dans l'atelier les nuits du fantôme, mais il n'était pas dans la maison le 24 juin.",
      },
      3: {
        en: "It is not Nassim. He came only once, on the morning of 19 June.",
        fr: "Ce n'est pas Nassim. Il est venu une seule fois, le matin du 19 juin.",
      },
      4: {
        en: "It is not Tahar. He heard the steps and told the police. He never took the roof key.",
        fr: "Ce n'est pas Tahar. Il a entendu les pas et a prévenu la police. Il n'a jamais pris la clé du toit.",
      },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: {
      en: "The hole is near the stairs to the roof. Who had the roof key on 24 June?",
      fr: "Le trou est près de l'escalier du toit. Qui avait la clé du toit le 24 juin ?",
    },
    windowWrong: {
      en: "The time is wrong. When did this person have the roof key on 24 June?",
      fr: "L'heure n'est pas bonne. Quand est-ce que cette personne avait la clé du toit le 24 juin ?",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "Well done! It was Mourad.", fr: "Bravo ! C'était Mourad." },
    },
    solvedFeedback: [
      {
        en: "Mourad had the roof key on every ghost night, and on 24 June from 22:25 to 00:10. He said he is never there at night.",
        fr: "Mourad avait la clé du toit chaque nuit du fantôme, et le 24 juin de 22 h 25 à 0 h 10. Il a dit qu'il n'est jamais là la nuit.",
      },
      {
        en: "The ghost was a tape: the same steps every night, played on a tape recorder he bought in Algiers. He scared the workers away to find the gold.",
        fr: "Le fantôme était une cassette : les mêmes pas chaque nuit, joués sur un magnétophone acheté à Alger. Il a fait peur aux ouvriers pour trouver l'or.",
      },
    ],
  },
};
