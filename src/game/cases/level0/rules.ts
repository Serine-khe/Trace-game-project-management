import { contains, oneOf, person, type DerivedRule, type QueryRule } from "@/game/clueEngine";
import type { LText } from "@/game/i18n";
import type { ConclusionResult, ConclusionSubmission } from "@/game/types";
import { SAYS } from "./tables";

// LEVEL 0 rules. Statements are matched against the case data in both
// languages, never against one language's wording. SELECT * is welcome.

const SAMIR = person(3, "Samir");

const coldRoom = {
  pred: contains("COLD ROOM"),
  sql: /key_name\s*(=|LIKE|IN)\s*\(?[^)]*'[^']*COLD/i,
  hint: {
    en: "Which key is this? Add the column key_name.",
    fr: "C'est quelle clé ? Ajoute la colonne key_name.",
  },
};

export const QUERY_RULES: QueryRule[] = [
  { clueId: "samir_key", row: [SAMIR, contains("18:40")], needs: coldRoom },
  { clueId: "samir_key", row: [SAMIR, contains("18:52")], needs: coldRoom },
  { clueId: "samir_says", row: [oneOf(SAYS[3].en, SAYS[3].fr)] },
  { clueId: "zohra_flowers", row: [oneOf(SAYS[1].en, SAYS[1].fr)] },
];

export const DERIVED_RULES: DerivedRule[] = [
  { clueId: "samir_lied", requires: [["samir_says"], ["samir_key"]] },
  { clueId: "flowers", requires: [["samir_says"], ["zohra_flowers"]] },
];

const CULPRIT = 3;
const WINDOW = "w3";
const BONUS = ["cafe_paper", "flowers"];

const REQUIRED: { anyOf: string[]; missing: LText }[] = [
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
];

const WRONG: Record<number, LText> = {
  2: {
    en: "It is not Nadia. She only took the flour room key.",
    fr: "Ce n'est pas Nadia. Elle a seulement pris la clé de la farine.",
  },
  4: {
    en: "It is not Omar. He only took the flour room key.",
    fr: "Ce n'est pas Omar. Il a seulement pris la clé de la farine.",
  },
};

export function evaluateConclusion(sub: ConclusionSubmission, discovered: Set<string>): ConclusionResult {
  // Players may only use clues they have found.
  const cited = new Set(sub.evidenceIds.filter((id) => discovered.has(id)));

  if (sub.suspectId !== CULPRIT) {
    return {
      verdict: "wrong_suspect",
      headline: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      feedback: [
        WRONG[sub.suspectId] ?? { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
        { en: "Look at the key list again. You can do it.", fr: "Regarde encore la liste des clés. Tu peux le faire." },
      ],
    };
  }

  const feedback: LText[] = [];
  if (sub.windowId !== WINDOW) {
    feedback.push({
      en: "The time is wrong. When did this person have the key?",
      fr: "L'heure n'est pas bonne. Quand est-ce que cette personne avait la clé ?",
    });
  }
  for (const r of REQUIRED) if (!r.anyOf.some((id) => cited.has(id))) feedback.push(r.missing);

  if (feedback.length) {
    return {
      verdict: "insufficient",
      headline: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      feedback,
    };
  }

  // 2 stars, +1 for a bonus clue, -1 if a hint gave a full query.
  const required = new Set<string>();
  for (const r of REQUIRED) required.add(r.anyOf.find((id) => cited.has(id))!);
  const bonus = BONUS.some((id) => cited.has(id) && !required.has(id));
  const stars = Math.min(3, Math.max(1, 2 + (bonus ? 1 : 0) - (sub.usedFullHint ? 1 : 0))) as 1 | 2 | 3;

  return {
    verdict: "solved",
    stars,
    headline: { en: "Well done! It was Samir.", fr: "Bravo ! C'était Samir." },
    feedback: [
      {
        en: "Samir took the key at 18:40. He said he did not touch it. That was a lie.",
        fr: "Samir a pris la clé à 18 h 40. Il a dit qu'il ne l'a pas touchée. C'était un mensonge.",
      },
    ],
  };
}
