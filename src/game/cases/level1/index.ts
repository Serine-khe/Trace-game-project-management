import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { TABLES } from "./tables";

// LEVEL 1 · The Match Money / L'argent du match.
// Skills: comparing (<, >, <=, >=, BETWEEN), AND, ORDER BY. No JOIN or
// GROUP BY yet: names are written in every table. Three proofs: there, lied, why.

/** What each person says, by person number. */
export const SAYS = {
  1: { en: "I locked the office at 15:50. The box was inside.", fr: "J'ai fermé le bureau à 15 h 50. La boîte était dedans." },
  2: {
    en: "I watched all the second half. I saw Lakhdar score with his head!",
    fr: "J'ai regardé toute la deuxième mi-temps. J'ai vu Lakhdar marquer de la tête !",
  },
  3: {
    en: "At 16:20, I left my papers in the office. The box was there.",
    fr: "À 16 h 20, j'ai posé mes papiers au bureau. La boîte était là.",
  },
  4: { en: "A player was hurt. I came to get medicine.", fr: "Un joueur avait mal. Je suis venu chercher un médicament." },
};

export const LEVEL_1: Localizable<CaseDefinition> = {
  id: "level-1",
  number: "86-01",
  title: { en: "The Match Money", fr: "L'argent du match" },
  place: { en: "ORAN · FRIDAY 11 APRIL 1986", fr: "ORAN · VENDREDI 11 AVRIL 1986" },
  teaser: {
    en: "48,600 DA of ticket money is gone from the club office. The door is not broken. Who took it?",
    fr: "48 600 DA d'argent des tickets ont disparu du bureau du club. La porte n'est pas cassée. Qui les a pris ?",
  },
  clockDate: { en: "FRI 11 APR 1986", fr: "VEN 11 AVR 1986" },

  briefing: {
    caseNo: "86-01",
    title: { en: "The Match Money", fr: "L'argent du match" },
    incidentDate: { en: "Friday 11 April 1986, during the match", fr: "Vendredi 11 avril 1986, pendant le match" },
    location: { en: "Nadi El Bahia football club, Oran", fr: "Club de football Nadi El Bahia, Oran" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "Today is the big match. The ticket money, 48,600 DA, was in a box in the club office.",
        fr: "Aujourd'hui, c'est le grand match. L'argent des tickets, 48 600 DA, était dans une boîte au bureau du club.",
      },
      {
        en: "At 15:50, Miloud, who counts the money, locked the office. At 16:50, the box was gone.",
        fr: "À 15 h 50, Miloud, qui compte l'argent, a fermé le bureau. À 16 h 50, la boîte n'était plus là.",
      },
      {
        en: "Three other people have a key. A guard writes every visit in a list. He saw Kheira leave with empty hands.",
        fr: "Trois autres personnes ont une clé. Un gardien écrit chaque visite dans une liste. Il a vu Kheira sortir les mains vides.",
      },
    ],
    personsOfInterest: [
      { personId: 2, note: { en: "Works in the club office", fr: "Travaille au bureau du club" } },
      { personId: 3, note: { en: "Sells tickets", fr: "Vend les tickets" } },
      { personId: 4, note: { en: "Washes the team clothes", fr: "Lave les tenues de l'équipe" } },
    ],
    objective: {
      en: "Find who took the money, and when. You need three proofs: the person was there, the person lied, and why they did it.",
      fr: "Trouve qui a pris l'argent, et quand. Il te faut trois preuves : la personne était là, la personne a menti, et pourquoi elle l'a fait.",
    },
    grants: ["box_gone"],
  },

  tables: TABLES,

  starters: [
    { label: { en: "Show the club staff", fr: "Voir le personnel du club" }, sql: "SELECT * FROM club_staff;" },
    { label: { en: "Show the office visits", fr: "Voir les visites du bureau" }, sql: "SELECT * FROM office_visits ORDER BY went_in;" },
  ],

  persons: [
    {
      id: 1,
      name: "Miloud A.",
      occupation: { en: "Counts the money", fr: "Compte l'argent" },
      age: 61,
      suspect: false,
      says: SAYS[1],
      known: [{ en: "He has counted the club money for twenty years.", fr: "Il compte l'argent du club depuis vingt ans." }],
      portrait: { hair: "bald", tone: 0.8, glasses: true, mustache: true },
    },
    {
      id: 2,
      name: "Abdelkader Z.",
      occupation: { en: "Works in the club office", fr: "Travaille au bureau du club" },
      age: 34,
      says: SAYS[2],
      known: [{ en: "He sits in the stand with the club bosses.", fr: "Il est assis dans la tribune avec les chefs du club." }],
      portrait: { hair: "slick", tone: 0.82, mustache: true },
      grants: ["abdelkader_says"],
    },
    {
      id: 3,
      name: "Kheira M.",
      occupation: { en: "Sells tickets", fr: "Vend les tickets" },
      age: 27,
      says: SAYS[3],
      known: [{ en: "The guard saw her leave the office with empty hands.", fr: "Le gardien l'a vue sortir du bureau les mains vides." }],
      portrait: { hair: "scarf", tone: 0.85 },
      grants: ["kheira_saw_box"],
    },
    {
      id: 4,
      name: "Houari B.",
      occupation: { en: "Washes the team clothes", fr: "Lave les tenues de l'équipe" },
      age: 49,
      says: SAYS[4],
      known: [{ en: "He carries a big bag of team clothes all day.", fr: "Il porte un grand sac de tenues toute la journée." }],
      portrait: { hair: "cap", tone: 0.78, hat: true },
    },
  ],

  documents: [
    {
      id: "newspaper",
      kind: "report",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "The match page in the newspaper", fr: "La page du match dans le journal" },
      header: "LA VOIX DE L'OUEST · SPORT",
      meta: [
        { label: { en: "DATE", fr: "DATE" }, value: { en: "12 April 1986", fr: "12 avril 1986" } },
        { label: { en: "MATCH", fr: "MATCH" }, value: "NADI EL BAHIA 1 – 0" },
      ],
      body: [
        { en: "Second half: 16:15 to 17:00.", fr: "Deuxième mi-temps : de 16 h 15 à 17 h." },
        { en: "16:31: Lakhdar scores the only goal, with a penalty.", fr: "16 h 31 : Lakhdar marque le seul but, sur penalty." },
      ],
      grants: ["penalty_paper"],
      fennec: true,
    },
  ],

  photos: [
    {
      id: "office",
      title: { en: "The club office", fr: "Le bureau du club" },
      scene: "door",
      image: "evidence/level1.webp",
      caption: { en: "The door and the lock are not broken.", fr: "La porte et la serrure ne sont pas cassées." },
      back: { en: "Look under the flags?", fr: "Regarder sous les drapeaux ?" },
    },
  ],

  clues: [
    {
      id: "box_gone",
      category: "context",
      title: { en: "The box was gone at 16:50", fr: "La boîte n'était plus là à 16 h 50" },
      detail: {
        en: "Miloud locked the office at 15:50 with the box inside. At 16:50, it was gone. The door is not broken.",
        fr: "Miloud a fermé le bureau à 15 h 50 avec la boîte dedans. À 16 h 50, elle n'était plus là. La porte n'est pas cassée.",
      },
    },
    {
      id: "houari_visit",
      category: "context",
      title: { en: "Houari went in at 16:05", fr: "Houari est entré à 16 h 05" },
      detail: { en: "Office visits: Houari, 16:05 to 16:08.", fr: "Visites du bureau : Houari, de 16 h 05 à 16 h 08." },
    },
    {
      id: "kheira_visit",
      category: "context",
      title: { en: "Kheira went in at 16:20", fr: "Kheira est entrée à 16 h 20" },
      detail: { en: "Office visits: Kheira, 16:20 to 16:24.", fr: "Visites du bureau : Kheira, de 16 h 20 à 16 h 24." },
    },
    {
      id: "kheira_saw_box",
      category: "context",
      title: { en: "The box was still there at 16:20", fr: "La boîte était encore là à 16 h 20" },
      detail: {
        en: "Kheira saw the box at 16:20, after Houari left. And she left with empty hands.",
        fr: "Kheira a vu la boîte à 16 h 20, après le départ de Houari. Et elle est sortie les mains vides.",
      },
    },
    {
      id: "abdelkader_visit",
      category: "opportunity",
      title: { en: "Abdelkader was in the office from 16:29", fr: "Abdelkader était au bureau à partir de 16 h 29" },
      detail: {
        en: "Office visits: Abdelkader, 16:29 to 16:36. He was the last one in before Miloud.",
        fr: "Visites du bureau : Abdelkader, de 16 h 29 à 16 h 36. C'est le dernier entré avant Miloud.",
      },
    },
    {
      id: "abdelkader_says",
      category: "context",
      title: { en: "Abdelkader says he watched all the second half", fr: "Abdelkader dit qu'il a regardé toute la deuxième mi-temps" },
      detail: { en: "He says he saw Lakhdar score with his head.", fr: "Il dit qu'il a vu Lakhdar marquer de la tête." },
    },
    {
      id: "penalty_paper",
      category: "context",
      title: { en: "The goal was a penalty, at 16:31", fr: "Le but était un penalty, à 16 h 31" },
      detail: {
        en: "The newspaper: second half from 16:15 to 17:00. Lakhdar scored at 16:31, with a penalty.",
        fr: "Le journal : deuxième mi-temps de 16 h 15 à 17 h. Lakhdar a marqué à 16 h 31, sur penalty.",
      },
    },
    {
      id: "abdelkader_lied",
      category: "contradiction",
      title: { en: "Abdelkader did not watch the goal", fr: "Abdelkader n'a pas vu le but" },
      detail: {
        en: "He says he watched all the second half. But at 16:31 he was in the office.",
        fr: "Il dit qu'il a regardé toute la deuxième mi-temps. Mais à 16 h 31, il était au bureau.",
      },
    },
    {
      id: "header",
      category: "contradiction",
      title: { en: "It was a penalty, not a header", fr: "C'était un penalty, pas une tête" },
      detail: {
        en: "Abdelkader talks about a header. The goal was a penalty. He did not see it.",
        fr: "Abdelkader parle d'une tête. Le but était un penalty. Il ne l'a pas vu.",
      },
    },
    {
      id: "abdelkader_loan",
      category: "motive",
      title: { en: "Abdelkader had to pay 40,000 DA today", fr: "Abdelkader devait rendre 40 000 DA aujourd'hui" },
      detail: {
        en: "Loans: Abdelkader owes 40,000 DA to Hadj Brahim. He must pay it back on 11 April 1986.",
        fr: "Dettes : Abdelkader doit 40 000 DA à Hadj Brahim. Il doit les rendre le 11 avril 1986.",
      },
    },
  ],

  // Three hints per proof: where to look, which table and column, the full query.
  hints: [
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "The box was there at 15:50 and gone at 16:50. Who went into the office between those times?",
        fr: "La boîte était là à 15 h 50 et plus là à 16 h 50. Qui est entré au bureau entre ces deux heures ?",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "The table is office_visits. Use BETWEEN on the column went_in, and ORDER BY to put the visits in order.",
        fr: "La table est office_visits. Utilise BETWEEN sur la colonne went_in, et ORDER BY pour mettre les visites dans l'ordre.",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT * FROM office_visits WHERE went_in BETWEEN '15:50' AND '16:50' ORDER BY went_in;",
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "Read the newspaper on the desk. When was the goal? Who says they saw it?",
        fr: "Lis le journal sur le bureau. À quelle heure était le but ? Qui dit l'avoir vu ?",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "Who was in the office at 16:31? In office_visits, went_in must be before 16:31 AND came_out after 16:31.",
        fr: "Qui était au bureau à 16 h 31 ? Dans office_visits, went_in doit être avant 16 h 31 ET came_out après 16 h 31.",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT * FROM office_visits WHERE went_in <= '16:31' AND came_out >= '16:31';",
    },
    {
      title: { en: "Why they did it", fr: "Pourquoi" },
      text: {
        en: "People steal when they need money fast. Does someone owe a lot of money?",
        fr: "On vole quand on a vite besoin d'argent. Est-ce que quelqu'un doit beaucoup d'argent ?",
      },
    },
    {
      title: { en: "Why they did it", fr: "Pourquoi" },
      text: {
        en: "The table is loans. Put the biggest loans first with ORDER BY amount DESC. Then look at pay_back_on: is a loan due today?",
        fr: "La table est loans. Mets les plus grosses dettes en premier avec ORDER BY amount DESC. Puis regarde pay_back_on : une dette est-elle à rendre aujourd'hui ?",
      },
    },
    {
      title: { en: "Why they did it", fr: "Pourquoi" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT * FROM loans ORDER BY amount DESC;",
    },
  ],

  conclusion: {
    question: { en: "When was the money taken?", fr: "Quand est-ce que l'argent a été pris ?" },
    windows: [
      { id: "w1", label: "16:05 – 16:08" },
      { id: "w2", label: "16:20 – 16:24" },
      { id: "w3", label: "16:29 – 16:36" },
      { id: "w4", label: "16:50 – 16:55" },
    ],
  },

  ending: [
    {
      en: "Abdelkader waited for the noise of the goal. Then he took the box and hid it under the club flags.",
      fr: "Abdelkader a attendu le bruit du but. Puis il a pris la boîte et l'a cachée sous les drapeaux du club.",
    },
    {
      en: "He had to pay Hadj Brahim 40,000 DA that day. The money is found under the flags, all of it.",
      fr: "Il devait rendre 40 000 DA à Hadj Brahim ce jour-là. L'argent est retrouvé sous les drapeaux, en entier.",
    },
  ],
};
