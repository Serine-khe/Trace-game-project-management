import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { TABLES } from "./tables";

// LEVEL 3 · The Jewels of Ath Yenni / Les bijoux d'Ath Yenni.
// New skill: COUNT, SUM, GROUP BY. Recap: JOIN.
// Twist: the safe held copies; the son had already sold the real jewels.

export const SAYS = {
  2: {
    en: "They took the crown, the belt, the necklace, the brooch, the bracelet… I work here every day. I did not go to Algiers this year.",
    fr: "Ils ont pris la couronne, la ceinture, le collier, la broche, le bracelet… Je travaille ici tous les jours. Je ne suis pas allé à Alger cette année.",
  },
  3: { en: "At 20:00, I was at my sister's house in Azazga.", fr: "À 20 h, j'étais chez ma sœur à Azazga." },
  4: { en: "I drank a coffee across the street.", fr: "J'ai bu un café en face." },
  5: { en: "I have been in hospital in Algiers since 2 March. I cannot walk.", fr: "Je suis à l'hôpital à Alger depuis le 2 mars. Je ne peux pas marcher." },
};

export const LEVEL_3: Localizable<CaseDefinition> = {
  id: "level-3",
  number: "86-03",
  title: { en: "The Jewels of Ath Yenni", fr: "Les bijoux d'Ath Yenni" },
  place: { en: "TIZI OUZOU · THURSDAY 11 SEPTEMBER 1986", fr: "TIZI OUZOU · JEUDI 11 SEPTEMBRE 1986" },
  teaser: {
    en: "Eight wedding jewels are gone from a locked safe. The safe is not broken. Who knew the code?",
    fr: "Huit bijoux de mariage ont disparu d'un coffre fermé. Le coffre n'est pas cassé. Qui connaissait le code ?",
  },
  clockDate: { en: "FRI 12 SEP 1986", fr: "VEN 12 SEPT 1986" },

  briefing: {
    caseNo: "86-03",
    title: { en: "The Jewels of Ath Yenni", fr: "Les bijoux d'Ath Yenni" },
    incidentDate: { en: "Thursday 11 September 1986, in the evening", fr: "Jeudi 11 septembre 1986, le soir" },
    location: { en: "A jewel shop from Ath Yenni, in Tizi Ouzou", fr: "Une bijouterie d'Ath Yenni, à Tizi Ouzou" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "Someone emptied the safe of a jewel shop. Eight wedding jewels are gone.",
        fr: "Quelqu'un a vidé le coffre d'une bijouterie. Huit bijoux de mariage ont disparu.",
      },
      {
        en: "At 18:10, the boss, Mokrane, saw them all and closed the safe. At 23:40, a neighbour saw the broken window.",
        fr: "À 18 h 10, le patron, Mokrane, les a tous vus et a fermé le coffre. À 23 h 40, une voisine a vu la fenêtre cassée.",
      },
      {
        en: "The safe is not broken, so the thief knew the code. On Saturday, an expert was coming to look at the jewels.",
        fr: "Le coffre n'est pas cassé, donc le voleur connaissait le code. Samedi, un expert devait venir voir les bijoux.",
      },
    ],
    personsOfInterest: [
      { personId: 2, note: { en: "Son of the boss, knows the code", fr: "Fils du patron, connaît le code" } },
      { personId: 3, note: { en: "Does the accounts, knows the code", fr: "Fait les comptes, connaît le code" } },
      { personId: 4, note: { en: "An old thief who repairs locks", fr: "Un ancien voleur qui répare les serrures" } },
      { personId: 5, note: { en: "Makes the jewels, can make copies", fr: "Fabrique les bijoux, sait faire des copies" } },
    ],
    objective: {
      en: "Find who emptied the safe, and when. You need three proofs: the person was there, the person lied, and why they did it.",
      fr: "Trouve qui a vidé le coffre, et quand. Il te faut trois preuves : la personne était là, la personne a menti, et pourquoi elle l'a fait.",
    },
    grants: ["safe_closed"],
  },

  tables: TABLES,

  starters: [
    { label: { en: "Show the shop people", fr: "Voir les gens du magasin" }, sql: "SELECT * FROM shop_people;" },
    { label: { en: "Show the safe room list", fr: "Voir la liste de la salle du coffre" }, sql: "SELECT * FROM safe_room;" },
  ],

  persons: [
    {
      id: 1,
      name: "Mokrane S.",
      occupation: { en: "The boss", fr: "Le patron" },
      age: 64,
      suspect: false,
      says: { en: "At 18:10 I saw all eight jewels and closed the safe myself.", fr: "À 18 h 10, j'ai vu les huit bijoux et j'ai fermé le coffre moi-même." },
      known: [{ en: "He trusts his son with the shop.", fr: "Il confie le magasin à son fils." }],
      portrait: { hair: "bald", tone: 0.8, glasses: true, mustache: true },
    },
    {
      id: 2,
      name: "Lyes S.",
      occupation: { en: "Son of the boss, knows the code", fr: "Fils du patron, connaît le code" },
      age: 27,
      says: SAYS[2],
      known: [{ en: "In his picture, he wears a ring with a red stone.", fr: "Sur sa photo, il porte une bague avec une pierre rouge." }],
      portrait: { hair: "slick", tone: 0.83 },
      grants: ["lyes_says"],
    },
    {
      id: 3,
      name: "Ourida H.",
      occupation: { en: "Does the accounts, knows the code", fr: "Fait les comptes, connaît le code" },
      age: 38,
      says: SAYS[3],
      known: [{ en: "She is careful with the silver and checks it often.", fr: "Elle fait attention à l'argenterie et la vérifie souvent." }],
      portrait: { hair: "scarf", tone: 0.85 },
      grants: ["ourida_says"],
    },
    {
      id: 4,
      name: "Belkacem B.",
      occupation: { en: "Old thief, repairs locks", fr: "Ancien voleur, répare les serrures" },
      age: 58,
      says: SAYS[4],
      known: [{ en: "He went to prison in 1971. He has worked honestly since.", fr: "Il a été en prison en 1971. Il travaille honnêtement depuis." }],
      portrait: { hair: "cap", tone: 0.75, hat: true, mustache: true },
    },
    {
      id: 5,
      name: "Arezki O.",
      occupation: { en: "Makes jewels, can make copies", fr: "Fabrique les bijoux, sait faire des copies" },
      age: 70,
      says: SAYS[5],
      known: [{ en: "His last copies were made for the shop in February.", fr: "Ses dernières copies ont été faites pour le magasin en février." }],
      portrait: { hair: "short", tone: 0.72, glasses: true },
    },
  ],

  documents: [
    {
      id: "letter",
      kind: "report",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "A letter from a shop in Algiers", fr: "Une lettre d'un magasin d'Alger" },
      header: "BIJOUTERIE DIDOUCHE · ALGER",
      meta: [{ label: { en: "DATE", fr: "DATE" }, value: { en: "8 September 1986", fr: "8 septembre 1986" } }],
      body: [
        { en: "This year, a young man sold us five jewels from your region.", fr: "Cette année, un jeune homme nous a vendu cinq bijoux de votre région." },
        { en: "He signed “Arezki O.”. He had a ring with a red stone.", fr: "Il a signé « Arezki O. ». Il avait une bague avec une pierre rouge." },
      ],
      grants: ["letter"],
      fennec: true,
    },
  ],

  photos: [
    {
      id: "window",
      title: { en: "The broken window", fr: "La fenêtre cassée" },
      scene: "building",
      image: "evidence/level3.webp",
      caption: { en: "The window glass is in the street.", fr: "Le verre de la fenêtre est dans la rue." },
      back: { en: "Glass outside: the window was broken from inside.", fr: "Le verre est dehors : la fenêtre a été cassée de l'intérieur." },
      grants: ["window_inside"],
    },
  ],

  clues: [
    {
      id: "safe_closed",
      category: "context",
      title: { en: "All eight jewels were there at 18:10", fr: "Les huit bijoux étaient là à 18 h 10" },
      detail: { en: "The boss closed the safe at 18:10. The safe is not broken: the thief knew the code.", fr: "Le patron a fermé le coffre à 18 h 10. Le coffre n'est pas cassé : le voleur connaissait le code." },
    },
    {
      id: "lyes_safe",
      category: "opportunity",
      title: { en: "Lyes was in the safe room from 20:15", fr: "Lyes était dans la salle du coffre à partir de 20 h 15" },
      detail: { en: "Safe room list: Lyes, 20:15 to 20:37.", fr: "Liste de la salle du coffre : Lyes, de 20 h 15 à 20 h 37." },
    },
    {
      id: "ourida_safe",
      category: "context",
      title: { en: "Ourida went in at 21:12", fr: "Ourida est entrée à 21 h 12" },
      detail: { en: "Safe room list: Ourida, 21:12 to 21:14. Only two minutes.", fr: "Liste de la salle du coffre : Ourida, de 21 h 12 à 21 h 14. Seulement deux minutes." },
    },
    {
      id: "ourida_says",
      category: "context",
      title: { en: "Ourida says she was in Azazga", fr: "Ourida dit qu'elle était à Azazga" },
      detail: { en: "She says she was at her sister's house at 20:00.", fr: "Elle dit qu'elle était chez sa sœur à 20 h." },
    },
    {
      id: "ourida_lied",
      category: "contradiction",
      title: { en: "Ourida was at the shop, not in Azazga", fr: "Ourida était au magasin, pas à Azazga" },
      detail: { en: "She lied: she went into the safe room at 21:12. But was the safe still full?", fr: "Elle a menti : elle est entrée dans la salle du coffre à 21 h 12. Mais le coffre était-il encore plein ?" },
    },
    {
      id: "lyes_says",
      category: "context",
      title: { en: "Lyes says he works here every day", fr: "Lyes dit qu'il travaille ici tous les jours" },
      detail: { en: "He says he did not go to Algiers this year. He names five of the eight jewels.", fr: "Il dit qu'il n'est pas allé à Alger cette année. Il nomme cinq des huit bijoux." },
    },
    {
      id: "letter",
      category: "context",
      title: { en: "A young man sold five jewels in Algiers", fr: "Un jeune homme a vendu cinq bijoux à Alger" },
      detail: { en: "He signed “Arezki O.” and wore a ring with a red stone.", fr: "Il a signé « Arezki O. » et portait une bague avec une pierre rouge." },
    },
    {
      id: "sold_before",
      category: "context",
      title: { en: "The jewels were sold before the theft", fr: "Les bijoux ont été vendus avant le vol" },
      detail: { en: "Five of the stolen jewels were sold in Algiers, from March to August.", fr: "Cinq des bijoux volés ont été vendus à Alger, de mars à août." },
    },
    {
      id: "sold_total",
      category: "motive",
      title: { en: "Five jewels sold for 108,000 DA", fr: "Cinq bijoux vendus pour 108 000 DA" },
      detail: { en: "COUNT and SUM: 5 jewels, 108,000 DA in total.", fr: "COUNT et SUM : 5 bijoux, 108 000 DA en tout." },
    },
    {
      id: "lyes_off",
      category: "opportunity",
      title: { en: "Lyes was off on every sale day", fr: "Lyes était en congé chaque jour de vente" },
      detail: { en: "GROUP BY: Lyes was off on all 5 sale days. Ourida on only 1.", fr: "GROUP BY : Lyes était en congé les 5 jours de vente. Ourida seulement 1." },
    },
    {
      id: "lyes_lied",
      category: "contradiction",
      title: { en: "Lyes did not work every day", fr: "Lyes ne travaillait pas tous les jours" },
      detail: { en: "He says he works every day. But he was off on every day a jewel was sold in Algiers.", fr: "Il dit qu'il travaille tous les jours. Mais il était en congé chaque jour où un bijou a été vendu à Alger." },
    },
    {
      id: "five_names",
      category: "contradiction",
      title: { en: "Lyes names only the five sold jewels", fr: "Lyes ne nomme que les cinq bijoux vendus" },
      detail: { en: "Eight jewels are gone, but he names only five: exactly the five sold in Algiers.", fr: "Huit bijoux ont disparu, mais il n'en nomme que cinq : exactement les cinq vendus à Alger." },
    },
    {
      id: "sold_jewels",
      category: "motive",
      title: { en: "Lyes sold the real jewels", fr: "Lyes a vendu les vrais bijoux" },
      detail: {
        en: "A young man sold them on days Lyes was off. The safe held copies, and the expert was coming on Saturday.",
        fr: "Un jeune homme les a vendus les jours où Lyes était en congé. Le coffre contenait des copies, et l'expert venait samedi.",
      },
    },
    {
      id: "window_inside",
      category: "context",
      title: { en: "The window was broken from inside", fr: "La fenêtre a été cassée de l'intérieur" },
      detail: { en: "The glass fell in the street, so no one came in through the window.", fr: "Le verre est tombé dans la rue : personne n'est entré par la fenêtre." },
    },
  ],

  hints: [
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: { en: "The safe was full at 18:10. Who went into the safe room after that?", fr: "Le coffre était plein à 18 h 10. Qui est entré dans la salle du coffre après ?" },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "safe_room has person numbers: JOIN it with shop_people, and keep went_in > '18:10'.",
        fr: "safe_room a des numéros : fais un JOIN avec shop_people, et garde went_in > '18:10'.",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT name, went_in, came_out\nFROM safe_room\nJOIN shop_people ON shop_people.person_id = safe_room.person_id\nWHERE went_in > '18:10';",
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: { en: "Read the letter on the desk. When did the seller come to Algiers?", fr: "Lis la lettre sur le bureau. Quand le vendeur est-il venu à Alger ?" },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "For each person, COUNT the sale days they were off: JOIN days_off with algiers_sales ON algiers_sales.sale_date = days_off.day, then GROUP BY person_id.",
        fr: "Pour chaque personne, compte (COUNT) les jours de vente où elle était en congé : JOIN days_off avec algiers_sales ON algiers_sales.sale_date = days_off.day, puis GROUP BY person_id.",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT person_id, COUNT(*)\nFROM days_off\nJOIN algiers_sales ON algiers_sales.sale_date = days_off.day\nGROUP BY person_id;",
    },
    {
      title: { en: "Why they did it", fr: "Pourquoi" },
      text: { en: "Were some of the stolen jewels sold BEFORE the theft?", fr: "Est-ce que certains bijoux volés ont été vendus AVANT le vol ?" },
    },
    {
      title: { en: "Why they did it", fr: "Pourquoi" },
      text: {
        en: "JOIN stolen_jewels with algiers_sales ON algiers_sales.code = stolen_jewels.code. Then COUNT the jewels and SUM the price.",
        fr: "Fais un JOIN entre stolen_jewels et algiers_sales ON algiers_sales.code = stolen_jewels.code. Puis compte (COUNT) les bijoux et additionne (SUM) le prix.",
      },
    },
    {
      title: { en: "Why they did it", fr: "Pourquoi" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT stolen_jewels.name, sale_date, price\nFROM stolen_jewels\nJOIN algiers_sales ON algiers_sales.code = stolen_jewels.code;",
    },
  ],

  conclusion: {
    question: { en: "When was the safe emptied?", fr: "Quand est-ce que le coffre a été vidé ?" },
    windows: [
      { id: "w1", label: "17:55 – 18:10" },
      { id: "w2", label: "20:15 – 20:37" },
      { id: "w3", label: "21:12 – 21:14" },
      { id: "w4", label: { en: "Around 23:40", fr: "Vers 23 h 40" } },
    ],
  },

  ending: [
    {
      en: "Lyes sold the real jewels and put copies in the safe. On Saturday, the expert was going to see the copies. So he took everything and broke the window from inside.",
      fr: "Lyes a vendu les vrais bijoux et a mis des copies dans le coffre. Samedi, l'expert allait voir les copies. Alors il a tout pris et a cassé la fenêtre de l'intérieur.",
    },
    { en: "Ourida says: “The safe was already empty. Who would believe me?”", fr: "Ourida dit : « Le coffre était déjà vide. Qui allait me croire ? »" },
  ],
};
