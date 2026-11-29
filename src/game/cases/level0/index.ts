import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { SAYS, TABLES } from "./tables";

// LEVEL 0 · The Baklawa Tray / Le plateau de baklawa — the tutorial.
// Skills: SELECT, WHERE =. One lie, one key, short queries.

export const LEVEL_0: Localizable<CaseDefinition> = {
  id: "level-0",
  number: "86-00",
  title: { en: "The Baklawa Tray", fr: "Le plateau de baklawa" },
  place: { en: "BLIDA · SATURDAY 8 MARCH 1986", fr: "BLIDA · SAMEDI 8 MARS 1986" },
  teaser: {
    en: "The baklawa for Amel's wedding is gone. The door is not broken. Who took it?",
    fr: "La baklawa du mariage d'Amel a disparu. La porte n'est pas cassée. Qui l'a prise ?",
  },
  clockDate: { en: "SAT 8 MAR 1986", fr: "SAM 8 MAR 1986" },

  briefing: {
    caseNo: "86-00",
    title: { en: "The Baklawa Tray", fr: "Le plateau de baklawa" },
    incidentDate: { en: "Saturday 8 March 1986, evening", fr: "Samedi 8 mars 1986, le soir" },
    location: { en: "Pâtisserie Nedjma, Blida", fr: "Pâtisserie Nedjma, Blida" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "The baklawa is for Amel's wedding. At 17:00, Zohra put it in the cold room and locked the door.",
        fr: "La baklawa est pour le mariage d'Amel. À 17 h, Zohra l'a mise dans la chambre froide. Elle a fermé la porte à clé.",
      },
      {
        en: "At 20:00, the baklawa was gone. The door is not broken.",
        fr: "À 20 h, la baklawa n'était plus là. La porte n'est pas cassée.",
      },
      {
        en: "There is only one key. Everyone who takes the key writes it in the key list.",
        fr: "Il y a une seule clé. Chaque personne qui prend la clé l'écrit dans la liste des clés.",
      },
    ],
    personsOfInterest: [
      { personId: 2, note: { en: "Helper", fr: "Aide" } },
      { personId: 3, note: { en: "Delivery boy", fr: "Livreur" } },
      { personId: 4, note: { en: "Baker", fr: "Boulanger" } },
    ],
    objective: {
      en: "Find who took the baklawa, and when. You need two proofs: the person was there, and the person lied.",
      fr: "Trouve qui a pris la baklawa, et quand. Il te faut deux preuves : la personne était là, et la personne a menti.",
    },
    grants: ["locked"],
  },

  tables: TABLES,

  starters: [{ label: { en: "Show all the people", fr: "Voir toutes les personnes" }, sql: "SELECT * FROM people;" }],

  tutorial: [
    {
      text: { en: "Open the case file. It is the brown folder.", fr: "Ouvre le dossier. C'est la chemise marron." },
      done: { type: "read", ids: ["briefing"] },
    },
    { text: { en: "Turn on the computer.", fr: "Allume l'ordinateur." }, done: { type: "booted" } },
    {
      text: { en: "Open Terminal. Write this query and press RUN:", fr: "Ouvre Terminal. Écris cette requête et appuie sur LANCER :" },
      sql: "SELECT * FROM people;",
      done: { type: "query", table: "people" },
    },
    {
      text: {
        en: "Now find who took the cold room key. Use WHERE to see only some rows:",
        fr: "Maintenant, trouve qui a pris la clé de la chambre froide. Utilise WHERE pour voir seulement quelques lignes :",
      },
      sql: "SELECT * FROM key_log WHERE key_name = 'COLD ROOM';",
      done: { type: "clue", id: "samir_key" },
    },
    {
      text: { en: "Open People. Read what each suspect says.", fr: "Ouvre Personnes. Lis ce que dit chaque suspect." },
      done: { type: "read", ids: ["person:2", "person:3", "person:4"] },
    },
    {
      text: { en: "Go back to the desk. Open the notebook and give your answer.", fr: "Retourne au bureau. Ouvre le carnet et donne ta réponse." },
      done: { type: "solved" },
    },
  ],

  persons: [
    {
      id: 1,
      name: "Zohra K.",
      occupation: { en: "Owner", fr: "Patronne" },
      age: 58,
      suspect: false,
      says: SAYS[1],
      known: [{ en: "She made the baklawa herself.", fr: "Elle a fait la baklawa elle-même." }],
      portrait: { hair: "scarf", tone: 0.84, glasses: true },
      grants: ["zohra_flowers"],
    },
    {
      id: 2,
      name: "Nadia B.",
      occupation: { en: "Helper", fr: "Aide" },
      age: 22,
      says: SAYS[2],
      known: [{ en: "She started working here in January.", fr: "Elle travaille ici depuis janvier." }],
      portrait: { hair: "bob", tone: 0.86 },
    },
    {
      id: 3,
      name: "Samir R.",
      occupation: { en: "Delivery boy", fr: "Livreur" },
      age: 19,
      says: SAYS[3],
      known: [{ en: "He has an old moped. It is broken again.", fr: "Il a une vieille mobylette. Elle est encore cassée." }],
      portrait: { hair: "short", tone: 0.82 },
      grants: ["samir_says"],
    },
    {
      id: 4,
      name: "Omar T.",
      occupation: { en: "Baker", fr: "Boulanger" },
      age: 45,
      says: SAYS[4],
      known: [{ en: "He makes the bread. He works alone at night.", fr: "Il fait le pain. Il travaille seul la nuit." }],
      portrait: { hair: "cap", tone: 0.8, hat: true, mustache: true },
    },
  ],

  documents: [
    {
      id: "cafe",
      kind: "receipt",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "A paper from Café El Bahdja", fr: "Un papier du Café El Bahdja" },
      header: "CAFÉ EL BAHDJA · BLIDA",
      meta: [
        { label: { en: "DATE", fr: "DATE" }, value: { en: "8 March 1986", fr: "8 mars 1986" } },
        { label: { en: "TIME", fr: "HEURE" }, value: "18:55" },
      ],
      body: [
        { en: "1 tray of baklawa: 350 DA", fr: "1 plateau de baklawa : 350 DA" },
        { en: "Paid to a young man on a moped.", fr: "Payé à un jeune homme en mobylette." },
      ],
      grants: ["cafe_paper"],
      fennec: true,
    },
  ],

  photos: [
    {
      id: "shelf",
      title: { en: "The cold room", fr: "La chambre froide" },
      scene: "shelf",
      image: "evidence/level0.webp",
      caption: { en: "The baklawa was on this shelf.", fr: "La baklawa était sur cette étagère." },
      back: { en: "Only one key.", fr: "Une seule clé." },
    },
  ],

  clues: [
    {
      id: "locked",
      category: "context",
      title: { en: "The door was locked at 17:00", fr: "La porte était fermée à 17 h" },
      detail: {
        en: "Zohra locked the cold room at 17:00. At 20:00, the baklawa was gone. There is only one key.",
        fr: "Zohra a fermé la chambre froide à 17 h. À 20 h, la baklawa n'était plus là. Il y a une seule clé.",
      },
    },
    {
      id: "samir_key",
      category: "opportunity",
      title: { en: "Samir took the cold room key", fr: "Samir a pris la clé de la chambre froide" },
      detail: { en: "The key list says: Samir, 18:40 to 18:52.", fr: "La liste des clés dit : Samir, de 18 h 40 à 18 h 52." },
    },
    {
      id: "samir_says",
      category: "context",
      title: { en: "Samir says he did not touch the key", fr: "Samir dit qu'il n'a pas touché la clé" },
      detail: {
        en: "Samir says he did not touch the cold room key.",
        fr: "Samir dit qu'il n'a pas touché la clé de la chambre froide.",
      },
    },
    {
      id: "samir_lied",
      category: "contradiction",
      title: { en: "Samir lied about the key", fr: "Samir a menti sur la clé" },
      detail: {
        en: "Samir says he did not touch the key. But the key list says he took it at 18:40.",
        fr: "Samir dit qu'il n'a pas touché la clé. Mais la liste dit qu'il l'a prise à 18 h 40.",
      },
    },
    {
      id: "zohra_flowers",
      category: "context",
      title: { en: "Nobody saw the gold flowers", fr: "Personne n'a vu les fleurs dorées" },
      detail: {
        en: "Zohra was alone when she put gold flowers on the baklawa.",
        fr: "Zohra était seule quand elle a mis des fleurs dorées sur la baklawa.",
      },
    },
    {
      id: "flowers",
      category: "contradiction",
      title: { en: "Samir knows about the gold flowers", fr: "Samir connaît les fleurs dorées" },
      detail: {
        en: "Only Zohra saw the gold flowers. But Samir talks about them!",
        fr: "Seule Zohra a vu les fleurs dorées. Mais Samir en parle !",
      },
    },
    {
      id: "cafe_paper",
      category: "motive",
      title: { en: "A café bought a baklawa tray", fr: "Un café a acheté un plateau de baklawa" },
      detail: {
        en: "At 18:55, Café El Bahdja paid 350 DA to a young man on a moped.",
        fr: "À 18 h 55, le Café El Bahdja a payé 350 DA à un jeune homme en mobylette.",
      },
    },
  ],

  // Three hints per proof: where to look, which table and column, the full query.
  hints: [
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "There is only one key to the cold room. Look at who took it.",
        fr: "Il y a une seule clé pour la chambre froide. Regarde qui l'a prise.",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "The table is key_log. Look for COLD ROOM in the column key_name. You want a time between 17:00 and 20:00.",
        fr: "La table est key_log. Cherche COLD ROOM dans la colonne key_name. Tu veux une heure entre 17 h et 20 h.",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT * FROM key_log WHERE key_name = 'COLD ROOM';",
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "Read what the suspects say. One of them does not tell the truth about the key.",
        fr: "Lis ce que disent les suspects. Une personne ne dit pas la vérité sur la clé.",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "The table is people. The column is says. Or open the cards in People.",
        fr: "La table est people. La colonne est says. Ou ouvre les fiches dans Personnes.",
      },
    },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT name, says FROM people WHERE person_id = 3;",
    },
  ],

  conclusion: {
    question: { en: "When was the baklawa taken?", fr: "Quand est-ce que la baklawa a été prise ?" },
    proofs: ["opportunity", "contradiction"],
    windows: [
      { id: "w1", label: "16:55 – 17:02" },
      { id: "w2", label: "17:20 – 17:31" },
      { id: "w3", label: "18:40 – 18:52" },
      { id: "w4", label: "19:05 – 19:15" },
    ],
  },

  ending: [
    {
      en: "Samir needed money to repair his moped. He sold the baklawa to the café.",
      fr: "Samir avait besoin d'argent pour réparer sa mobylette. Il a vendu la baklawa au café.",
    },
    {
      en: "Zohra forgives him, but he must work every Saturday to pay her back.",
      fr: "Zohra lui pardonne, mais il doit travailler chaque samedi pour la rembourser.",
    },
  ],
};
