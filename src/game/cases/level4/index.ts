import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { TABLES } from "./tables";

// LEVEL 4 · Table 9 / La table 9.
// New skill: IS NULL. Small extras: LIMIT, joins on text columns.
// Twist: the wife invented a phone call to move the time of death.

export const SAYS = {
  1: { en: "I stayed at table 9 with Samia. My poor brother, to die at ten o'clock like that!", fr: "Je suis resté à la table 9 avec Samia. Mon pauvre frère, mourir comme ça à 22 h !" },
  2: { en: "Kamel was with me all evening.", fr: "Kamel était avec moi toute la soirée." },
  3: { en: "At 21:52, he phoned me. He was reading at his desk. I stayed at home all night.", fr: "À 21 h 52, il m'a appelée. Il lisait à son bureau. Je suis restée à la maison toute la nuit." },
  4: { en: "I shouted at his door. He did not even open.", fr: "J'ai crié devant sa porte. Il n'a même pas ouvert." },
};

export const LEVEL_4: Localizable<CaseDefinition> = {
  id: "level-4",
  number: "86-04",
  title: { en: "Table 9", fr: "La table 9" },
  place: { en: "PORT OF ANNABA · TUESDAY 4 NOVEMBER 1986", fr: "PORT D'ANNABA · MARDI 4 NOVEMBRE 1986" },
  teaser: {
    en: "A boss of the port is found dead at the bottom of his office stairs. His wife says he called her at 21:52. Did he?",
    fr: "Un patron du port est trouvé mort en bas de l'escalier de son bureau. Sa femme dit qu'il l'a appelée à 21 h 52. Vraiment ?",
  },
  clockDate: { en: "WED 5 NOV 1986", fr: "MER 5 NOV 1986" },

  briefing: {
    caseNo: "86-04",
    title: { en: "Table 9", fr: "La table 9" },
    incidentDate: { en: "Tuesday 4 November 1986, in the evening", fr: "Mardi 4 novembre 1986, le soir" },
    location: { en: "Office of Transit El Marsa, port of Annaba", fr: "Bureau de Transit El Marsa, port d'Annaba" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "Abdelhamid and Kamel H. are brothers. They are the bosses of Transit El Marsa.",
        fr: "Abdelhamid et Kamel H. sont frères. Ils sont les patrons de Transit El Marsa.",
      },
      {
        en: "At 23:10, a guard found Abdelhamid dead at the bottom of the office stairs. Someone pushed him.",
        fr: "À 23 h 10, un gardien a trouvé Abdelhamid mort en bas de l'escalier du bureau. Quelqu'un l'a poussé.",
      },
      {
        en: "His wife Leïla says he phoned her at 21:52. At 22:16, she called back and nobody answered. Kamel says he ate at a hotel with Samia.",
        fr: "Sa femme Leïla dit qu'il l'a appelée à 21 h 52. À 22 h 16, elle a rappelé et personne n'a répondu. Kamel dit qu'il a mangé à l'hôtel avec Samia.",
      },
    ],
    personsOfInterest: [
      { personId: 1, note: { en: "His brother, the other boss", fr: "Son frère, l'autre patron" } },
      { personId: 2, note: { en: "The secretary", fr: "La secrétaire" } },
      { personId: 3, note: { en: "His wife, does the accounts", fr: "Sa femme, fait les comptes" } },
      { personId: 4, note: { en: "Lost his job at the port", fr: "A perdu son travail au port" } },
    ],
    objective: {
      en: "Find who pushed Abdelhamid, and when. You need three proofs: the person was there, the person lied, and why.",
      fr: "Trouve qui a poussé Abdelhamid, et quand. Il te faut trois preuves : la personne était là, la personne a menti, et pourquoi.",
    },
    grants: ["found_dead"],
  },

  tables: TABLES,

  starters: [
    { label: { en: "Show the contacts", fr: "Voir les contacts" }, sql: "SELECT * FROM contacts;" },
    { label: { en: "Show the port gate", fr: "Voir la porte du port" }, sql: "SELECT * FROM port_gate;" },
  ],

  persons: [
    {
      id: 1,
      name: "Kamel H.",
      occupation: { en: "His brother, hotel room 214", fr: "Son frère, chambre 214 de l'hôtel" },
      age: 44,
      says: SAYS[1],
      known: [{ en: "He lives in Constantine and signs papers without reading them.", fr: "Il habite à Constantine et signe les papiers sans les lire." }],
      portrait: { hair: "short", tone: 0.8, mustache: true },
      grants: ["kamel_says"],
    },
    {
      id: 2,
      name: "Samia G.",
      occupation: { en: "Secretary, hotel room 215", fr: "Secrétaire, chambre 215 de l'hôtel" },
      age: 33,
      says: SAYS[2],
      known: [{ en: "She has worked for Kamel for ten years.", fr: "Elle travaille pour Kamel depuis dix ans." }],
      portrait: { hair: "bob", tone: 0.86 },
      grants: ["samia_says"],
    },
    {
      id: 3,
      name: "Leïla H.",
      occupation: { en: "His wife, does the company's accounts", fr: "Sa femme, fait les comptes de la société" },
      age: 41,
      says: SAYS[3],
      known: [{ en: "She is the only one who talks about the 21:52 call.", fr: "Elle est la seule à parler de l'appel de 21 h 52." }],
      portrait: { hair: "wave", tone: 0.84 },
      grants: ["leila_says"],
    },
    {
      id: 4,
      name: "Toufik S.",
      occupation: { en: "Lost his job at the port", fr: "A perdu son travail au port" },
      age: 36,
      says: SAYS[4],
      known: [{ en: "Abdelhamid fired him in October.", fr: "Abdelhamid l'a renvoyé en octobre." }],
      portrait: { hair: "cap", tone: 0.76, hat: true },
    },
  ],

  documents: [
    {
      id: "guard_note",
      kind: "report",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "The port guard's note", fr: "La note du gardien du port" },
      header: "PORT D'ANNABA · GARDIEN DE NUIT",
      meta: [{ label: { en: "DATE", fr: "DATE" }, value: { en: "4 November 1986", fr: "4 novembre 1986" } }],
      body: [
        { en: "21:20, Toufik shouts at the office door. No light. Nobody opens.", fr: "21 h 20, Toufik crie devant la porte du bureau. Pas de lumière. Personne n'ouvre." },
        { en: "21:50, I make him leave.", fr: "21 h 50, je le fais partir." },
      ],
      grants: ["no_light"],
      fennec: true,
    },
    {
      id: "bill",
      kind: "report",
      deskLabel: { en: "Restaurant bill", fr: "Note du restaurant" },
      title: { en: "The bill of table 9", fr: "La note de la table 9" },
      header: "HÔTEL SEYBOUSE · RESTAURANT",
      meta: [{ label: { en: "TABLE", fr: "TABLE" }, value: "9" }],
      body: [
        { en: "21:25 — two meals", fr: "21 h 25 — deux repas" },
        { en: "21:45 — ONE coffee · 22:05 — ONE tea", fr: "21 h 45 — UN café · 22 h 05 — UN thé" },
        { en: "22:32 — two cakes", fr: "22 h 32 — deux gâteaux" },
      ],
      grants: ["one_cup"],
    },
  ],

  photos: [
    {
      id: "office",
      title: { en: "The Transit El Marsa office", fr: "Le bureau de Transit El Marsa" },
      scene: "building",
      image: "evidence/level4.webp",
      caption: { en: "The office stairs, at the port, at night.", fr: "L'escalier du bureau, au port, la nuit." },
      back: { en: "Only one road: every car goes through the port gate.", fr: "Une seule route : chaque voiture passe par la porte du port." },
    },
  ],

  clues: [
    { id: "found_dead", category: "context", title: { en: "Found dead at 23:10", fr: "Trouvé mort à 23 h 10" }, detail: { en: "A guard found Abdelhamid at the bottom of the office stairs. Someone pushed him.", fr: "Un gardien a trouvé Abdelhamid en bas de l'escalier du bureau. Quelqu'un l'a poussé." } },
    { id: "leila_says", category: "context", title: { en: "Leïla talks about a call at 21:52", fr: "Leïla parle d'un appel à 21 h 52" }, detail: { en: "She says he phoned her at 21:52 from his desk, and that she stayed home.", fr: "Elle dit qu'il l'a appelée à 21 h 52 de son bureau, et qu'elle est restée à la maison." } },
    { id: "call_2040", category: "context", title: { en: "The last call from the office: 20:40, to the house", fr: "Le dernier appel du bureau : 20 h 40, vers la maison" }, detail: { en: "Office phone: no call at 21:52. The last call from the office went to the house at 20:40.", fr: "Téléphone du bureau : pas d'appel à 21 h 52. Le dernier appel du bureau est parti vers la maison à 20 h 40." } },
    { id: "leila_lied", category: "contradiction", title: { en: "There was no call at 21:52", fr: "Il n'y a pas eu d'appel à 21 h 52" }, detail: { en: "Leïla invented the call to make us think he was alive at 21:52.", fr: "Leïla a inventé l'appel pour faire croire qu'il était vivant à 21 h 52." } },
    { id: "leila_port", category: "opportunity", title: { en: "Leïla's taxi was at the port at 20:58", fr: "Le taxi de Leïla était au port à 20 h 58" }, detail: { en: "Taxi 17 was called from Villa Haddad and was at the port from 20:58 to 21:14.", fr: "Le taxi 17 a été appelé depuis la villa Haddad et était au port de 20 h 58 à 21 h 14." } },
    { id: "kamel_port", category: "context", title: { en: "Kamel's taxi was at the port at 21:54", fr: "Le taxi de Kamel était au port à 21 h 54" }, detail: { en: "Taxi 41 was called from hotel room 214 and was at the port from 21:54 to 22:13.", fr: "Le taxi 41 a été appelé depuis la chambre 214 et était au port de 21 h 54 à 22 h 13." } },
    { id: "kamel_says", category: "context", title: { en: "Kamel says his brother died at ten", fr: "Kamel dit que son frère est mort à 22 h" }, detail: { en: "How does he know the time?", fr: "Comment connaît-il l'heure ?" } },
    { id: "kamel_knew", category: "contradiction", title: { en: "Kamel was at the port, not at the hotel", fr: "Kamel était au port, pas à l'hôtel" }, detail: { en: "He left table 9 and went to the port at 21:54. But the office was already dark at 21:20.", fr: "Il a quitté la table 9 et est allé au port à 21 h 54. Mais le bureau était déjà éteint à 21 h 20." } },
    { id: "samia_says", category: "context", title: { en: "Samia says Kamel was with her all evening", fr: "Samia dit que Kamel était avec elle toute la soirée" }, detail: { en: "She protects him.", fr: "Elle le protège." } },
    { id: "one_cup", category: "context", title: { en: "One coffee, one tea at table 9", fr: "Un café, un thé à la table 9" }, detail: { en: "Two people ate, but only one drank at 21:45 and 22:05: someone left the table.", fr: "Deux personnes ont mangé, mais une seule a bu à 21 h 45 et 22 h 05 : quelqu'un a quitté la table." } },
    { id: "no_light", category: "context", title: { en: "No light in the office at 21:20", fr: "Pas de lumière au bureau à 21 h 20" }, detail: { en: "The guard: at 21:20 the office was dark and nobody opened.", fr: "Le gardien : à 21 h 20, le bureau était éteint et personne n'a ouvert." } },
    { id: "no_receipt", category: "motive", title: { en: "Payments to ACC-77 have no receipt", fr: "Les paiements vers ACC-77 n'ont pas de reçu" }, detail: { en: "Company money went to ACC-77 with no receipt (receipt IS NULL).", fr: "L'argent de la société est allé sur ACC-77 sans reçu (receipt IS NULL)." } },
    { id: "receipt_total", category: "motive", title: { en: "312,000 DA to ACC-77", fr: "312 000 DA vers ACC-77" }, detail: { en: "GROUP BY account: 5 payments with no receipt, 312,000 DA, to ACC-77.", fr: "GROUP BY account : 5 paiements sans reçu, 312 000 DA, vers ACC-77." } },
    { id: "leila_account", category: "context", title: { en: "ACC-77 is Leïla's account", fr: "ACC-77 est le compte de Leïla" }, detail: { en: "Contacts: account ACC-77 belongs to Leïla H.", fr: "Contacts : le compte ACC-77 est à Leïla H." } },
    { id: "leila_money", category: "motive", title: { en: "Leïla took the company's money", fr: "Leïla a pris l'argent de la société" }, detail: { en: "The payments with no receipt went to her account. Abdelhamid phoned the bank that day.", fr: "Les paiements sans reçu allaient sur son compte. Abdelhamid a appelé la banque ce jour-là." } },
  ],

  hints: [
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "Every car goes through the port gate. Which taxis came, and from where were they called?", fr: "Chaque voiture passe par la porte du port. Quels taxis sont venus, et d'où ont-ils été appelés ?" } },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: {
        en: "No numbers link these tables. JOIN port_gate with taxi_calls ON the car, then contacts ON contacts.address = taxi_calls.called_from.",
        fr: "Aucun numéro ne relie ces tables. Fais un JOIN entre port_gate et taxi_calls sur car, puis contacts ON contacts.address = taxi_calls.called_from.",
      },
    },
    {
      title: { en: "The person was there", fr: "La personne était là" },
      text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" },
      sql: "SELECT name, time_in, time_out\nFROM port_gate\nJOIN taxi_calls ON taxi_calls.car = port_gate.car\nJOIN contacts ON contacts.address = taxi_calls.called_from;",
    },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "Someone talks about a call at 21:52. Is it in the office phone list?", fr: "Quelqu'un parle d'un appel à 21 h 52. Est-il dans la liste du téléphone du bureau ?" } },
    {
      title: { en: "The person lied", fr: "La personne a menti" },
      text: {
        en: "Keep only the calls from the office: WHERE from_phone = 'OFFICE'. ORDER BY time DESC LIMIT 1 shows only the last one.",
        fr: "Garde seulement les appels du bureau : WHERE from_phone = 'OFFICE'. ORDER BY time DESC LIMIT 1 montre seulement le dernier.",
      },
    },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" }, sql: "SELECT to_phone, time\nFROM office_phone\nWHERE from_phone = 'OFFICE'\nORDER BY time DESC\nLIMIT 1;" },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "Some company payments have no receipt. Where did that money go?", fr: "Certains paiements n'ont pas de reçu. Où est allé cet argent ?" } },
    {
      title: { en: "Why", fr: "Pourquoi" },
      text: {
        en: "Use WHERE receipt IS NULL, then GROUP BY account with COUNT(*) and SUM(amount). Then find the account in contacts.",
        fr: "Utilise WHERE receipt IS NULL, puis GROUP BY account avec COUNT(*) et SUM(amount). Puis cherche le compte dans contacts.",
      },
    },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "Write this, my child:", fr: "Écris ça, mon enfant :" }, sql: "SELECT account, COUNT(*), SUM(amount)\nFROM company_payments\nWHERE receipt IS NULL\nGROUP BY account;" },
  ],

  conclusion: {
    question: { en: "When was Abdelhamid pushed?", fr: "Quand est-ce qu'Abdelhamid a été poussé ?" },
    windows: [
      { id: "w1", label: "20:58 – 21:14" },
      { id: "w2", label: { en: "At 21:52", fr: "À 21 h 52" } },
      { id: "w3", label: "21:54 – 22:13" },
      { id: "w4", label: { en: "Around 22:16", fr: "Vers 22 h 16" } },
    ],
  },

  ending: [
    {
      en: "Leïla sent company money to her own account. Kamel signed without reading. Abdelhamid phoned the bank and understood.",
      fr: "Leïla envoyait l'argent de la société sur son compte. Kamel signait sans lire. Abdelhamid a appelé la banque et a compris.",
    },
    {
      en: "At 20:40, he asked Leïla to come. They argued and she pushed him. Then she invented the call.",
      fr: "À 20 h 40, il a demandé à Leïla de venir. Ils se sont disputés et elle l'a poussé. Puis elle a inventé l'appel.",
    },
  ],
};
