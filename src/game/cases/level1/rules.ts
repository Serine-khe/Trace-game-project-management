import { approx, contains, type DerivedRule, type QueryRule } from "@/game/clueEngine";
import type { LText } from "@/game/i18n";
import type { ConclusionResult, ConclusionSubmission } from "@/game/types";

// LEVEL 1 rules. A visit is recognised when the person and the time are in
// the same row. Names are written in every table (no JOIN yet), so rows are
// matched by name: an id column could equal a person's number by chance.

const ABDELKADER = contains("Abdelkader");
const KHEIRA = contains("Kheira");
const HOUARI = contains("Houari");

export const QUERY_RULES: QueryRule[] = [
  { clueId: "houari_visit", row: [HOUARI, contains("16:05")] },
  { clueId: "kheira_visit", row: [KHEIRA, contains("16:20")] },
  { clueId: "abdelkader_visit", row: [ABDELKADER, contains("16:29")] },
  { clueId: "abdelkader_visit", row: [ABDELKADER, contains("16:36")] },
  { clueId: "abdelkader_loan", row: [ABDELKADER, approx(40000)] },
];

export const DERIVED_RULES: DerivedRule[] = [
  { clueId: "abdelkader_lied", requires: [["abdelkader_says"], ["abdelkader_visit"], ["penalty_paper"]] },
  { clueId: "header", requires: [["abdelkader_says"], ["penalty_paper"]] },
];

const CULPRIT = 2;
const WINDOW = "w3";
const BONUS = ["header", "kheira_saw_box"];

const REQUIRED: { anyOf: string[]; missing: LText }[] = [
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
];

const WRONG: Record<number, LText> = {
  3: {
    en: "It is not Kheira. The guard saw her leave with empty hands.",
    fr: "Ce n'est pas Kheira. Le gardien l'a vue sortir les mains vides.",
  },
  4: {
    en: "It is not Houari. He left at 16:08, and Kheira still saw the box at 16:20.",
    fr: "Ce n'est pas Houari. Il est sorti à 16 h 08, et Kheira a encore vu la boîte à 16 h 20.",
  },
};

export function evaluateConclusion(sub: ConclusionSubmission, discovered: Set<string>): ConclusionResult {
  const cited = new Set(sub.evidenceIds.filter((id) => discovered.has(id)));

  if (sub.suspectId !== CULPRIT) {
    return {
      verdict: "wrong_suspect",
      headline: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      feedback: [
        WRONG[sub.suspectId] ?? { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
        {
          en: "Who went into the office after Kheira saw the box?",
          fr: "Qui est entré au bureau après que Kheira a vu la boîte ?",
        },
      ],
    };
  }

  const feedback: LText[] = [];
  if (sub.windowId !== WINDOW) {
    feedback.push({
      en: "The time is wrong. When was this person in the office?",
      fr: "L'heure n'est pas bonne. Quand est-ce que cette personne était au bureau ?",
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
    headline: { en: "Well done! It was Abdelkader.", fr: "Bravo ! C'était Abdelkader." },
    feedback: [
      {
        en: "He was in the office from 16:29 to 16:36. He said he watched the goal, but he was not there. And he owed 40,000 DA.",
        fr: "Il était au bureau de 16 h 29 à 16 h 36. Il a dit qu'il a vu le but, mais il n'était pas là. Et il devait 40 000 DA.",
      },
    ],
  };
}
