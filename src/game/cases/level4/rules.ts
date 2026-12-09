import type { CaseRules } from "@/game/rulesSpec";

// LEVEL 4 rules, as data (see src/game/rulesSpec.ts). Twist: the wife invented
// the 21:52 call. The phone list has no such call, the office was dark from
// 21:20, and the only car before that came from her villa.

export const RULES: CaseRules = {
  query: [
    // The last call from the office (filter, or ORDER BY ... DESC LIMIT 1).
    { clueId: "call_2040", row: [{ equals: "HOUSE" }, { contains: "20:40" }], maxRows: 4 },
    // Who came to the port: port_gate JOIN taxi_calls (on car) JOIN contacts (on address).
    { clueId: "leila_port", row: [{ contains: "Leïla" }, { contains: "20:58" }] },
    { clueId: "leila_port", row: [{ equals: "VILLA HADDAD" }, { contains: "20:58" }] },
    { clueId: "kamel_port", row: [{ contains: "Kamel" }, { contains: "21:54" }] },
    { clueId: "kamel_port", row: [{ equals: "HOTEL ROOM 214" }, { contains: "21:54" }] },
    // Payments with no receipt (IS NULL), and to whom (GROUP BY account).
    { clueId: "no_receipt", row: [{ equals: "ACC-77" }, { nullIn: "receipt" }], maxRows: 8 },
    { clueId: "receipt_total", row: [{ equals: "ACC-77" }, { approx: 312000 }] },
    {
      clueId: "leila_account",
      row: [{ contains: "Leïla" }],
      needs: {
        pred: { equals: "ACC-77" },
        sql: "account\\s*(=|LIKE|IN)\\s*\\(?[^)]*'ACC-77",
        hint: { en: "Whose account is this? Add the column account.", fr: "À qui est ce compte ? Ajoute la colonne account." },
      },
    },
  ],

  derived: [
    { clueId: "leila_lied", requires: [["leila_says"], ["call_2040"]] },
    { clueId: "leila_money", requires: [["no_receipt", "receipt_total"], ["leila_account"]] },
    { clueId: "kamel_knew", requires: [["kamel_says"], ["kamel_port"]] },
  ],

  conclusion: {
    culprit: 3,
    window: "w1",
    bonus: ["no_light", "receipt_total"],
    required: [
      {
        anyOf: ["leila_port"],
        missing: {
          en: "One proof is missing: show that the person was at the port office. Who came by taxi?",
          fr: "Il manque une preuve : montre que la personne était au bureau du port. Qui est venu en taxi ?",
        },
      },
      {
        anyOf: ["leila_lied"],
        missing: {
          en: "One proof is missing: show that the person lied. Is the call they talk about in the phone list?",
          fr: "Il manque une preuve : montre que la personne a menti. L'appel dont elle parle est-il dans la liste du téléphone ?",
        },
      },
      {
        anyOf: ["leila_money"],
        missing: {
          en: "One proof is missing: why? Look at the payments with no receipt, and whose account got the money.",
          fr: "Il manque une preuve : pourquoi ? Regarde les paiements sans reçu, et quel compte a reçu l'argent.",
        },
      },
    ],
    wrong: {
      1: {
        en: "It is not Kamel. He came at 21:54 and found his brother already dead. That is why he knew the time. The office was dark from 21:20.",
        fr: "Ce n'est pas Kamel. Il est venu à 21 h 54 et a trouvé son frère déjà mort. C'est pour ça qu'il connaissait l'heure. Le bureau était éteint dès 21 h 20.",
      },
      2: { en: "It is not Samia. She lied to protect Kamel, but she never left the hotel.", fr: "Ce n'est pas Samia. Elle a menti pour protéger Kamel, mais elle n'a jamais quitté l'hôtel." },
      4: {
        en: "It is not Toufik. He shouted at the door at 21:20, but the light was already off and nobody opened.",
        fr: "Ce n'est pas Toufik. Il a crié devant la porte à 21 h 20, mais la lumière était déjà éteinte et personne n'a ouvert.",
      },
    },
    wrongDefault: { en: "Your proofs do not show this.", fr: "Tes preuves ne montrent pas ça." },
    wrongNudge: {
      en: "At 21:20, the office was already dark. Who came before that?",
      fr: "À 21 h 20, le bureau était déjà éteint. Qui est venu avant ?",
    },
    windowWrong: {
      en: "The time is wrong. The office was dark at 21:20. When was this person there?",
      fr: "L'heure n'est pas bonne. Le bureau était éteint à 21 h 20. Quand est-ce que cette personne était là ?",
    },
    headlines: {
      wrong: { en: "This is not the right person.", fr: "Ce n'est pas la bonne personne." },
      insufficient: { en: "Right person! But something is missing.", fr: "Bonne personne ! Mais il manque quelque chose." },
      solved: { en: "Well done! It was Leïla.", fr: "Bravo ! C'était Leïla." },
    },
    solvedFeedback: [
      {
        en: "Leïla's taxi was at the port from 20:58 to 21:14. There was no call at 21:52: the last call from the office was at 20:40, to the house.",
        fr: "Le taxi de Leïla était au port de 20 h 58 à 21 h 14. Il n'y a pas eu d'appel à 21 h 52 : le dernier appel du bureau était à 20 h 40, vers la maison.",
      },
      {
        en: "Five payments with no receipt, 312,000 DA, went to her account ACC-77. Abdelhamid had understood.",
        fr: "Cinq paiements sans reçu, 312 000 DA, sont allés sur son compte ACC-77. Abdelhamid avait compris.",
      },
    ],
  },
};
