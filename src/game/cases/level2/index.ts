import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { TABLES } from "./tables";

// LEVEL 2 · The Ghost of Dar El Yasmine / Le fantôme de Dar El Yasmine.
// New skill: a first JOIN (two tables). Small extra: LIKE.
// Three proofs: there (roof key on 24 June), lied (never there at night),
// why (a tape recorder made the "ghost" to scare the workers off the gold).

export const SAYS = {
  1: { en: "I take the bus home at 18:15. I am never there at night.", fr: "Je prends le bus à 18 h 15. Je ne suis jamais là la nuit." },
  2: { en: "I sleep at a friend's house.", fr: "Je dors chez un ami." },
  3: { en: "I came one time, in the morning.", fr: "Je suis venu une fois, le matin." },
  4: { en: "Eleven steps, a stop, three steps. Always the same.", fr: "Onze pas, un arrêt, trois pas. Toujours pareil." },
};

export const LEVEL_2: Localizable<CaseDefinition> = {
  id: "level-2",
  number: "86-02",
  title: { en: "The Ghost of Dar El Yasmine", fr: "Le fantôme de Dar El Yasmine" },
  place: { en: "CASBAH, ALGIERS · 16–24 JUNE 1986", fr: "CASBAH, ALGER · 16–24 JUIN 1986" },
  teaser: {
    en: "Footsteps at night in an old house, and a hole in a wall where gold was hidden. Who is the ghost?",
    fr: "Des pas la nuit dans une vieille maison, et un trou dans un mur où il y avait de l'or. Qui est le fantôme ?",
  },
  clockDate: { en: "WED 25 JUN 1986", fr: "MER 25 JUIN 1986" },

  briefing: {
    caseNo: "86-02",
    title: { en: "The Ghost of Dar El Yasmine", fr: "Le fantôme de Dar El Yasmine" },
    incidentDate: { en: "16 to 24 June 1986, at night", fr: "Du 16 au 24 juin 1986, la nuit" },
    location: { en: "Dar El Yasmine, an old house in the Casbah of Algiers", fr: "Dar El Yasmine, une vieille maison de la Casbah d'Alger" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "Workers are repairing an old house, Dar El Yasmine. On 16, 18 and 21 June, the guard heard footsteps at night. The workers were afraid and left.",
        fr: "Des ouvriers réparent une vieille maison, Dar El Yasmine. Les 16, 18 et 21 juin, le gardien a entendu des pas la nuit. Les ouvriers ont eu peur et sont partis.",
      },
      {
        en: "On 24 June, a neighbour heard hammer noise at night. The next morning, there was a hole in a wall. An old paper says there was gold inside.",
        fr: "Le 24 juin, une voisine a entendu des coups de marteau la nuit. Le lendemain, il y avait un trou dans un mur. Un vieux papier dit qu'il y avait de l'or dedans.",
      },
      {
        en: "Every person who takes a key writes it in the key book. Who is the ghost?",
        fr: "Chaque personne qui prend une clé l'écrit dans le cahier des clés. Qui est le fantôme ?",
      },
    ],
    personsOfInterest: [
      { personId: 1, note: { en: "The architect of the repairs", fr: "L'architecte des travaux" } },
      { personId: 2, note: { en: "Cousin of the owner", fr: "Cousin du propriétaire" } },
      { personId: 3, note: { en: "Wants to buy the house", fr: "Veut acheter la maison" } },
      { personId: 4, note: { en: "The night guard", fr: "Le gardien de nuit" } },
    ],
    objective: {
      en: "Find who made the hole, and when. You need three proofs: the person was there, the person lied, and how and why they made the ghost.",
      fr: "Trouve qui a fait le trou, et quand. Il te faut trois preuves : la personne était là, la personne a menti, et comment et pourquoi elle a fait le fantôme.",
    },
    grants: ["gold_paper"],
  },

  tables: TABLES,

  starters: [
    { label: { en: "Show the people of the house", fr: "Voir les gens de la maison" }, sql: "SELECT * FROM house_people;" },
    { label: { en: "Show the guard's notes", fr: "Voir les notes du gardien" }, sql: "SELECT * FROM guard_notes;" },
  ],

  persons: [
    {
      id: 1,
      name: "Mourad S.",
      occupation: { en: "Architect, lives in Médéa", fr: "Architecte, habite à Médéa" },
      age: 46,
      says: SAYS[1],
      known: [{ en: "He runs the repairs. He goes home to Médéa every evening, he says.", fr: "Il dirige les travaux. Il rentre à Médéa chaque soir, dit-il." }],
      portrait: { hair: "slick", tone: 0.8, glasses: true },
      grants: ["mourad_says"],
    },
    {
      id: 2,
      name: "Farid H.",
      occupation: { en: "Cousin of the owner", fr: "Cousin du propriétaire" },
      age: 31,
      says: SAYS[2],
      known: [{ en: "He lost his flat last month.", fr: "Il a perdu son appartement le mois dernier." }],
      portrait: { hair: "short", tone: 0.82, mustache: true },
      grants: ["farid_says"],
    },
    {
      id: 3,
      name: "Nassim B.",
      occupation: { en: "Wants to buy the house", fr: "Veut acheter la maison" },
      age: 52,
      says: SAYS[3],
      known: [{ en: "A rich trader from Bab El Oued. A ghost would make the house cheaper.", fr: "Un riche commerçant de Bab El Oued. Un fantôme ferait baisser le prix." }],
      portrait: { hair: "bald", tone: 0.78, mustache: true },
    },
    {
      id: 4,
      name: "Tahar L.",
      occupation: { en: "Night guard", fr: "Gardien de nuit" },
      age: 63,
      says: SAYS[4],
      known: [{ en: "He sits at the front door every night and writes what he hears.", fr: "Il est assis à la porte chaque nuit et écrit ce qu'il entend." }],
      portrait: { hair: "cap", tone: 0.74, hat: true, mustache: true },
      grants: ["same_steps"],
    },
  ],

  documents: [
    {
      id: "receipt",
      kind: "report",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "A shop receipt", fr: "Un ticket de magasin" },
      header: "RADIO EL AMEL · BAB AZZOUN, ALGER",
      meta: [
        { label: { en: "DATE", fr: "DATE" }, value: { en: "12 June 1986", fr: "12 juin 1986" } },
        { label: { en: "CUSTOMER", fr: "CLIENT" }, value: { en: "a man from Médéa", fr: "un homme de Médéa" } },
      ],
      body: [
        { en: "1 tape recorder, with a long cable.", fr: "1 magnétophone, avec un long câble." },
        { en: "2 speakers.", fr: "2 haut-parleurs." },
      ],
      grants: ["receipt"],
      fennec: true,
    },
  ],

  photos: [
    {
      id: "hole",
      title: { en: "The hole in the wall", fr: "Le trou dans le mur" },
      scene: "door",
      image: "evidence/level2.webp",
      caption: { en: "The hole is next to the stairs to the roof.", fr: "Le trou est à côté de l'escalier du toit." },
      back: { en: "A long cable goes up the stairs to the roof.", fr: "Un long câble monte l'escalier jusqu'au toit." },
    },
  ],

  clues: [
    {
      id: "gold_paper",
      category: "context",
      title: { en: "An old paper says there was gold in the wall", fr: "Un vieux papier dit qu'il y avait de l'or dans le mur" },
      detail: {
        en: "On 24 June, hammer noise at night. The next morning, a hole in the wall where the gold was.",
        fr: "Le 24 juin, des coups de marteau la nuit. Le lendemain, un trou dans le mur où était l'or.",
      },
    },
    {
      id: "ghost_nights",
      category: "context",
      title: { en: "Footsteps on 16, 18 and 21 June", fr: "Des pas les 16, 18 et 21 juin" },
      detail: { en: "Guard's notes: footsteps at about 23:15 on three nights.", fr: "Notes du gardien : des pas vers 23 h 15, trois nuits." },
    },
    {
      id: "same_steps",
      category: "context",
      title: { en: "The steps are always the same", fr: "Les pas sont toujours les mêmes" },
      detail: {
        en: "Eleven steps, a stop, three steps, every night. A real person walks differently each time. A tape does not.",
        fr: "Onze pas, un arrêt, trois pas, chaque nuit. Une vraie personne marche différemment. Une cassette, non.",
      },
    },
    {
      id: "roof_key",
      category: "opportunity",
      title: { en: "Mourad had the roof key on 24 June", fr: "Mourad avait la clé du toit le 24 juin" },
      detail: { en: "Key book: Mourad, ROOF, 24 June, from 22:25 to 00:10.", fr: "Cahier des clés : Mourad, ROOF, 24 juin, de 22 h 25 à 0 h 10." },
    },
    {
      id: "roof_ghost_nights",
      category: "opportunity",
      title: { en: "Mourad had the roof key on the ghost nights", fr: "Mourad avait la clé du toit les nuits du fantôme" },
      detail: {
        en: "Key book: Mourad took the roof key on 16, 18 and 21 June, just before the footsteps.",
        fr: "Cahier des clés : Mourad a pris la clé du toit les 16, 18 et 21 juin, juste avant les pas.",
      },
    },
    {
      id: "mourad_says",
      category: "context",
      title: { en: "Mourad says he is never there at night", fr: "Mourad dit qu'il n'est jamais là la nuit" },
      detail: { en: "He says he takes the bus home to Médéa at 18:15.", fr: "Il dit qu'il prend le bus pour Médéa à 18 h 15." },
    },
    {
      id: "mourad_lied",
      category: "contradiction",
      title: { en: "Mourad was there at night", fr: "Mourad était là la nuit" },
      detail: {
        en: "He says he is never there at night. But the key book shows him with the roof key late at night.",
        fr: "Il dit qu'il n'est jamais là la nuit. Mais le cahier des clés le montre avec la clé du toit tard le soir.",
      },
    },
    {
      id: "receipt",
      category: "context",
      title: { en: "A tape recorder for a man from Médéa", fr: "Un magnétophone pour un homme de Médéa" },
      detail: {
        en: "Shop receipt, 12 June: a tape recorder with a long cable and two speakers, for a customer from Médéa.",
        fr: "Ticket du 12 juin : un magnétophone avec un long câble et deux haut-parleurs, pour un client de Médéa.",
      },
    },
    {
      id: "tape_ghost",
      category: "motive",
      title: { en: "The ghost was a tape recorder", fr: "Le fantôme était un magnétophone" },
      detail: {
        en: "Always the same steps, and a tape recorder bought by a man from Médéa, like Mourad. The ghost scared the workers away from the gold.",
        fr: "Toujours les mêmes pas, et un magnétophone acheté par un homme de Médéa, comme Mourad. Le fantôme a fait fuir les ouvriers loin de l'or.",
      },
    },
    {
      id: "farid_says",
      category: "context",
      title: { en: "Farid says he sleeps at a friend's house", fr: "Farid dit qu'il dort chez un ami" },
      detail: { en: "He says he is not in the house at night.", fr: "Il dit qu'il n'est pas dans la maison la nuit." },
    },
    {
      id: "farid_slept",
      category: "context",
      title: { en: "Farid took the work room key at night", fr: "Farid a pris la clé de l'atelier la nuit" },
      detail: {
        en: "Key book: Farid took the work room key on the ghost nights and gave it back in the morning.",
        fr: "Cahier des clés : Farid a pris la clé de l'atelier les nuits du fantôme et l'a rendue le matin.",
      },
    },
    {
      id: "farid_lied",
      category: "contradiction",
      title: { en: "Farid slept in the house", fr: "Farid a dormi dans la maison" },
      detail: {
        en: "He lied: he has no home and slept in the work room. But was he there on 24 June?",
        fr: "Il a menti : il n'a plus de logement et dormait dans l'atelier. Mais était-il là le 24 juin ?",
      },
    },
  ],

  // Three hints per proof: where to look, which table and column, the full query.
  hints: [
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "The hole is next to the stairs to the roof. Who had the roof key on the night of 24 June?",
        fr: "Le trou est à côté de l'escalier du toit. Qui avait la clé du toit la nuit du 24 juin ?",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "key_book gives only a person number. JOIN it with house_people ON house_people.person_id = key_book.person_id to see the name.",
        fr: "key_book donne seulement un numéro. Fais un JOIN avec house_people ON house_people.person_id = key_book.person_id pour voir le nom.",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT name, door, night, taken_at, given_back\nFROM key_book\nJOIN house_people ON house_people.person_id = key_book.person_id\nWHERE door = 'ROOF'\nORDER BY night;",
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "Read what each person says in People. Who says they are never there at night?",
        fr: "Lis ce que chaque personne dit dans Personnes. Qui dit ne jamais être là la nuit ?",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "The ghost nights are in guard_notes. Use LIKE to keep only the notes with steps: WHERE heard LIKE '%steps%'.",
        fr: "Les nuits du fantôme sont dans guard_notes. Utilise LIKE pour garder les notes avec des pas : WHERE heard LIKE '%pas%'.",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: { en: "Write this, my child, and compare the nights with the roof key:", fr: "Écris ça, mon enfant, et compare les nuits avec la clé du toit :" },
      sql: { en: "SELECT night, time, heard\nFROM guard_notes\nWHERE heard LIKE '%steps%';", fr: "SELECT night, time, heard\nFROM guard_notes\nWHERE heard LIKE '%pas%';" },
    },
    {
      title: { en: "How and why", fr: "Comment et pourquoi" },
      text: {
        en: "Listen to the guard in People. Can a real person walk in exactly the same way every night?",
        fr: "Écoute le gardien dans Personnes. Une vraie personne peut-elle marcher exactement pareil chaque nuit ?",
      },
    },
    {
      title: { en: "How and why", fr: "Comment et pourquoi" },
      text: {
        en: "Read the clue paper on the desk. What was bought, and where does the customer live?",
        fr: "Lis le papier indice sur le bureau. Qu'est-ce qui a été acheté, et où habite le client ?",
      },
    },
    {
      title: { en: "How and why", fr: "Comment et pourquoi" },
      text: {
        en: "Who in house_people lives in Médéa? Look at the column job.",
        fr: "Qui, dans house_people, habite à Médéa ? Regarde la colonne job.",
      },
      sql: "SELECT name, job FROM house_people;",
    },
  ],

  conclusion: {
    question: { en: "When was the hole made?", fr: "Quand est-ce que le trou a été fait ?" },
    windows: [
      { id: "w1", label: { en: "16 June, 22:40 – 23:30", fr: "16 juin, 22 h 40 – 23 h 30" } },
      { id: "w2", label: { en: "21 June, 20:55 – 07:10", fr: "21 juin, 20 h 55 – 7 h 10" } },
      { id: "w3", label: { en: "24 June, 19:00 – 07:00", fr: "24 juin, 19 h – 7 h" } },
      { id: "w4", label: { en: "24 June, 22:25 – 00:10", fr: "24 juin, 22 h 25 – 0 h 10" } },
    ],
  },

  ending: [
    {
      en: "You tell everyone there is a second hole with gold. That night, Mourad comes back to look for it.",
      fr: "Tu dis à tout le monde qu'il y a un deuxième trou avec de l'or. Cette nuit-là, Mourad revient le chercher.",
    },
    { en: "You are waiting for him, with the tape recorder.", fr: "Tu l'attends, avec le magnétophone." },
  ],
};
