import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { TABLES } from "./tables";

// LEVEL 5 · The False List / La fausse liste.
// New skill: subqueries (IN / NOT IN, = (SELECT …)). Small extra: <>.
// Twist: the killer is Ammi Slimane, the friend on the hint line.

export const SAYS = {
  1: { en: "I never went into that building.", fr: "Je ne suis jamais entré dans ce bâtiment." },
  2: { en: "I left at 18:05. I never gave my code to anyone.", fr: "Je suis parti à 18 h 05. Je n'ai donné mon code à personne." },
  3: { en: "I cleaned until 22:40. I saw a light in the computer room.", fr: "J'ai nettoyé jusqu'à 22 h 40. J'ai vu de la lumière dans la salle des ordinateurs." },
  4: { en: "I worked in Sétif all night. My boss can tell you.", fr: "J'ai travaillé à Sétif toute la nuit. Mon patron peut le dire." },
  5: { en: "I left at 17:30. I was asleep at home when they told me.", fr: "Je suis parti à 17 h 30. Je dormais chez moi quand on me l'a dit." },
};

export const LEVEL_5: Localizable<CaseDefinition> = {
  id: "level-5",
  number: "86-05",
  title: { en: "The False List", fr: "La fausse liste" },
  place: { en: "POLICE ARCHIVE, ALGIERS · 13–14 DECEMBER 1986", fr: "ARCHIVES DE LA POLICE, ALGER · 13–14 DÉCEMBRE 1986" },
  teaser: {
    en: "A journalist is found dead in our own reading room. The entry book names a man who has been in prison. Is the list telling the truth?",
    fr: "Une journaliste est trouvée morte dans notre propre salle de lecture. Le registre nomme un homme qui a été en prison. La liste dit-elle la vérité ?",
  },
  clockDate: { en: "SUN 14 DEC 1986", fr: "DIM 14 DÉC 1986" },

  briefing: {
    caseNo: "86-05",
    title: { en: "The False List", fr: "La fausse liste" },
    incidentDate: { en: "Night of 13 to 14 December 1986", fr: "Nuit du 13 au 14 décembre 1986" },
    location: { en: "Reading room of the police archive, Algiers", fr: "Salle de lecture des archives de la police, Alger" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "Nassima K. was a journalist. At 6:10, a guard found her dead in our reading room. Someone hit her on the head.",
        fr: "Nassima K. était journaliste. À 6 h 10, un gardien l'a trouvée morte dans notre salle de lecture. Quelqu'un l'a frappée à la tête.",
      },
      {
        en: "She was working on an old fire in Blida, in 1983. Mahfoud R. went to prison for that fire. He is free now.",
        fr: "Elle travaillait sur un ancien incendie à Blida, en 1983. Mahfoud R. est allé en prison pour cet incendie. Maintenant, il est libre.",
      },
      {
        en: "Our entry book says he came in at 20:17 and left at 21:05. Phone 31 and computer 3 are in the same room. Did Mahfoud kill her?",
        fr: "Notre registre dit qu'il est entré à 20 h 17 et sorti à 21 h 05. Le téléphone 31 et l'ordinateur 3 sont dans la même pièce. Est-ce que Mahfoud l'a tuée ?",
      },
    ],
    personsOfInterest: [
      { personId: 1, note: { en: "Went to prison for the 1983 fire", fr: "Est allé en prison pour l'incendie de 1983" } },
      { personId: 2, note: { en: "Uses computer 3, code OP2", fr: "Utilise l'ordinateur 3, code OP2" } },
      { personId: 3, note: { en: "The cleaner", fr: "L'agent d'entretien" } },
      { personId: 4, note: { en: "Worked at the Blida mill in 1983", fr: "Travaillait au moulin de Blida en 1983" } },
    ],
    objective: {
      en: "Find who killed Nassima, and when. The answer can be anyone in the people table. You need three proofs: there, lied, and why.",
      fr: "Trouve qui a tué Nassima, et quand. La réponse peut être n'importe qui dans la table people. Il te faut trois preuves : là, mensonge, et pourquoi.",
    },
    grants: ["found_dead"],
  },

  tables: TABLES,

  starters: [
    { label: { en: "Show the people", fr: "Voir les personnes" }, sql: "SELECT * FROM people;" },
    { label: { en: "Show the entry book", fr: "Voir le registre" }, sql: "SELECT * FROM entry_book ORDER BY line_no;" },
  ],

  persons: [
    { id: 1, name: "Mahfoud R.", occupation: { en: "Was in prison", fr: "A été en prison" }, age: 48, says: SAYS[1], known: [{ en: "Three years in prison for the Blida fire. He always said he was innocent.", fr: "Trois ans de prison pour l'incendie de Blida. Il a toujours dit qu'il était innocent." }], portrait: { hair: "short", tone: 0.76, mustache: true }, grants: ["mahfoud_says"] },
    { id: 2, name: "Hafid Z.", occupation: { en: "Uses computer 3, code OP2", fr: "Utilise l'ordinateur 3, code OP2" }, age: 35, says: SAYS[2], known: [{ en: "He writes his code on nothing: he says it is in his head.", fr: "Il n'écrit son code nulle part : il dit qu'il l'a en tête." }], portrait: { hair: "slick", tone: 0.82, glasses: true }, grants: ["hafid_says"] },
    { id: 3, name: "Rabah F.", occupation: { en: "Cleaner", fr: "Agent d'entretien" }, age: 57, says: SAYS[3], known: [{ en: "He cleans the archive every evening.", fr: "Il nettoie les archives chaque soir." }], portrait: { hair: "cap", tone: 0.74, hat: true } },
    { id: 4, name: "Adel M.", occupation: { en: "Worked at the Blida mill in 1983, now in Sétif", fr: "Travaillait au moulin de Blida en 1983, maintenant à Sétif" }, age: 29, says: SAYS[4], known: [{ en: "His boss in Sétif says he worked all night.", fr: "Son patron à Sétif dit qu'il a travaillé toute la nuit." }], portrait: { hair: "short", tone: 0.84 } },
    {
      id: 5,
      name: "Slimane M.",
      occupation: { en: "Types the lists, keeps the codes", fr: "Tape les listes, garde les codes" },
      age: 61,
      suspect: false,
      inAnswer: true,
      says: SAYS[5],
      known: [{ en: "Our archivist for thirty years. Everyone calls him Ammi Slimane.", fr: "Notre archiviste depuis trente ans. Tout le monde l'appelle Ammi Slimane." }],
      portrait: { hair: "short", tone: 0.78, glasses: true, mustache: true },
      grants: ["slimane_says"],
    },
    { id: 7, name: "Saïd G.", occupation: { en: "Night guard", fr: "Gardien de nuit" }, age: 50, suspect: false, says: { en: "I found her at 6:10, on my morning round.", fr: "Je l'ai trouvée à 6 h 10, pendant ma ronde du matin." }, known: [{ en: "He sits at the front door; he writes every IN and OUT.", fr: "Il est à la porte d'entrée ; il écrit chaque IN et OUT." }], portrait: { hair: "cap", tone: 0.72, hat: true, mustache: true } },
  ],

  documents: [
    {
      id: "phone_list",
      kind: "report",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "The phone list of that night", fr: "La liste du téléphone de cette nuit" },
      header: "PTT · POSTE 31 · SALLE DE LECTURE",
      meta: [{ label: { en: "NIGHT", fr: "NUIT" }, value: { en: "13–14 December 1986", fr: "13–14 décembre 1986" } }],
      body: [
        { en: "21:36 – 21:41 · phone 31 → her newspaper", fr: "21 h 36 – 21 h 41 · poste 31 → son journal" },
        { en: "23:52 · phone 31 → 63 41 18", fr: "23 h 52 · poste 31 → 63 41 18" },
      ],
      grants: ["phone_list"],
      fennec: true,
    },
    {
      id: "notebook_page",
      kind: "message",
      deskLabel: { en: "Notebook page", fr: "Page de carnet" },
      title: { en: "A page from Nassima's notebook", fr: "Une page du carnet de Nassima" },
      header: "NASSIMA K.",
      meta: [],
      body: [{ en: "“Two lists. One of them lies.”", fr: "« Deux listes. L'une des deux ment. »" }],
      grants: ["two_lists"],
    },
  ],

  photos: [
    {
      id: "archive",
      title: { en: "The archive room", fr: "La salle des archives" },
      scene: "shelf",
      image: "evidence/level5.webp",
      caption: { en: "One box is missing on the shelf.", fr: "Une boîte manque sur l'étagère." },
      back: { en: "The missing box: BLIDA 1983.", fr: "La boîte qui manque : BLIDA 1983." },
    },
  ],

  clues: [
    { id: "found_dead", category: "context", title: { en: "Nassima found dead at 6:10", fr: "Nassima trouvée morte à 6 h 10" }, detail: { en: "In our reading room. Someone hit her on the head.", fr: "Dans notre salle de lecture. Quelqu'un l'a frappée à la tête." } },
    { id: "mahfoud_says", category: "context", title: { en: "Mahfoud says he never came in", fr: "Mahfoud dit qu'il n'est jamais entré" }, detail: { en: "But the entry book has two lines for him.", fr: "Mais le registre a deux lignes pour lui." } },
    { id: "hafid_says", category: "context", title: { en: "Hafid left at 18:05", fr: "Hafid est parti à 18 h 05" }, detail: { en: "He says he never gave his code OP2 to anyone.", fr: "Il dit qu'il n'a donné son code OP2 à personne." } },
    { id: "slimane_says", category: "context", title: { en: "Slimane says he was asleep at home", fr: "Slimane dit qu'il dormait chez lui" }, detail: { en: "He says he left at 17:30.", fr: "Il dit qu'il est parti à 17 h 30." } },
    { id: "mahfoud_lines", category: "context", title: { en: "Mahfoud's line 51 says 20:17", fr: "La ligne 51 de Mahfoud dit 20 h 17" }, detail: { en: "Entry book: line 51, Mahfoud IN at 20:17; line 53, OUT at 21:05.", fr: "Registre : ligne 51, Mahfoud IN à 20 h 17 ; ligne 53, OUT à 21 h 05." } },
    { id: "rabah_out", category: "context", title: { en: "Line 50: Rabah left at 22:40", fr: "Ligne 50 : Rabah est parti à 22 h 40" }, detail: { en: "Entry book: line 50, Rabah OUT at 22:40.", fr: "Registre : ligne 50, Rabah OUT à 22 h 40." } },
    { id: "false_list", category: "contradiction", title: { en: "The entry book was changed", fr: "Le registre a été changé" }, detail: { en: "Line 51 (20:17) comes after line 50 (22:40): Mahfoud's lines were written later.", fr: "La ligne 51 (20 h 17) vient après la ligne 50 (22 h 40) : les lignes de Mahfoud ont été écrites après." } },
    { id: "missing_lines", category: "contradiction", title: { en: "Lines 48 and 52 are missing", fr: "Les lignes 48 et 52 manquent" }, detail: { en: "NOT IN: there is a hole after line 47 and after line 51. Someone removed two lines.", fr: "NOT IN : il y a un trou après la ligne 47 et après la ligne 51. Quelqu'un a enlevé deux lignes." } },
    { id: "phone_list", category: "context", title: { en: "Two calls from phone 31", fr: "Deux appels du poste 31" }, detail: { en: "21:36–21:41 to her newspaper; 23:52 to 63 41 18.", fr: "21 h 36–21 h 41 vers son journal ; 23 h 52 vers le 63 41 18." } },
    { id: "two_lists", category: "context", title: { en: "“Two lists. One of them lies.”", fr: "« Deux listes. L'une des deux ment. »" }, detail: { en: "A page from Nassima's notebook.", fr: "Une page du carnet de Nassima." } },
    { id: "not_mahfoud", category: "alibi", title: { en: "Nassima was alive after Mahfoud “left”", fr: "Nassima était vivante après la « sortie » de Mahfoud" }, detail: { en: "She phoned her newspaper at 21:36. His “exit” is at 21:05.", fr: "Elle a appelé son journal à 21 h 36. Sa « sortie » est à 21 h 05." } },
    { id: "op2_used", category: "context", title: { en: "Hafid's code was used after he left", fr: "Le code de Hafid a servi après son départ" }, detail: { en: "Subquery: code OP2 was used at 22:18, 23:41 and 07:52.", fr: "Sous-requête : le code OP2 a servi à 22 h 18, 23 h 41 et 7 h 52." } },
    { id: "closed_from_3", category: "context", title: { en: "Her computer was closed from computer 3", fr: "Son ordinateur a été fermé depuis l'ordinateur 3" }, detail: { en: "Nassima's session (code NK) was closed at 22:20, from computer 3.", fr: "La session de Nassima (code NK) a été fermée à 22 h 20, depuis l'ordinateur 3." } },
    { id: "slimane_codes", category: "opportunity", title: { en: "Someone who keeps the codes", fr: "Quelqu'un qui garde les codes" }, detail: { en: "OP2 was used and her computer closed from computer 3: someone knew the codes.", fr: "OP2 a servi et son ordinateur a été fermé depuis l'ordinateur 3 : quelqu'un connaissait les codes." } },
    { id: "photo_adel", category: "context", title: { en: "The real 1983 page says Adel M.", fr: "La vraie page de 1983 dit Adel M." }, detail: { en: "<>: our computer says Mahfoud R., the photo of the real page says Adel M.", fr: "<> : notre ordinateur dit Mahfoud R., la photo de la vraie page dit Adel M." } },
    { id: "slimane_phone", category: "context", title: { en: "Slimane has the number 63 41 18", fr: "Slimane a le numéro 63 41 18" }, detail: { en: "Adel M. and Slimane M. share the same home phone: Slimane is Adel's father.", fr: "Adel M. et Slimane M. ont le même téléphone : Slimane est le père d'Adel." } },
    { id: "slimane_there", category: "opportunity", title: { en: "Someone in the room called Slimane's home at 23:52", fr: "Quelqu'un dans la salle a appelé chez Slimane à 23 h 52" }, detail: { en: "Phone 31, in the reading room, called 63 41 18: Slimane's home.", fr: "Le poste 31, dans la salle de lecture, a appelé le 63 41 18 : la maison de Slimane." } },
    { id: "slimane_lied", category: "contradiction", title: { en: "Slimane was not asleep at home", fr: "Slimane ne dormait pas chez lui" }, detail: { en: "He says he was asleep at home. But he called home from the reading room.", fr: "Il dit qu'il dormait chez lui. Mais il a appelé chez lui depuis la salle de lecture." } },
    { id: "slimane_reason", category: "motive", title: { en: "Slimane protected his son", fr: "Slimane a protégé son fils" }, detail: { en: "The real page says Adel M., his son. Slimane typed Mahfoud's name in 1983.", fr: "La vraie page dit Adel M., son fils. Slimane a tapé le nom de Mahfoud en 1983." } },
  ],

  hints: [
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "Forget the numbers, my child. Mahfoud went to prison for that fire. Look at his lines in the entry book.", fr: "Oublie les numéros, mon enfant. Mahfoud est allé en prison pour cet incendie. Regarde ses lignes dans le registre." } },
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "(Nadir B. takes the phone.) Look at the phone list on the desk. Who has the number 63 41 18? Use a query inside a query.", fr: "(Nadir B. prend le téléphone.) Regarde la liste du téléphone sur le bureau. Qui a le numéro 63 41 18 ? Utilise une requête dans une requête." } },
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "(Nadir B.) Write this:", fr: "(Nadir B.) Écris ça :" }, sql: "SELECT name, home_phone\nFROM people\nWHERE home_phone = (SELECT home_phone FROM people WHERE name = 'Adel M.');" },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "(Nadir B.) The entry book lines are numbered one after the other. Are some numbers missing? Are some times in the wrong order?", fr: "(Nadir B.) Les lignes du registre sont numérotées l'une après l'autre. Des numéros manquent-ils ? Des heures sont-elles dans le mauvais ordre ?" } },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "(Nadir B.) line_no + 1 NOT IN (SELECT line_no FROM entry_book) finds each line just before a hole.", fr: "(Nadir B.) line_no + 1 NOT IN (SELECT line_no FROM entry_book) trouve chaque ligne juste avant un trou." } },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "(Nadir B.) Write this:", fr: "(Nadir B.) Écris ça :" }, sql: "SELECT line_no\nFROM entry_book\nWHERE line_no + 1 NOT IN (SELECT line_no FROM entry_book)\n  AND line_no < 55;" },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "(Nadir B.) Nassima compared two lists. Which names are different? Use <>.", fr: "(Nadir B.) Nassima a comparé deux listes. Quels noms sont différents ? Utilise <>." } },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "(Nadir B.) The real page names someone. Who else lives at that person's home?", fr: "(Nadir B.) La vraie page nomme quelqu'un. Qui d'autre habite chez cette personne ?" } },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "(Nadir B.) Write this:", fr: "(Nadir B.) Écris ça :" }, sql: "SELECT list_name, photo_name\nFROM nassima_notes\nWHERE list_name <> photo_name;" },
  ],

  conclusion: {
    question: { en: "When was Nassima killed?", fr: "Quand est-ce que Nassima a été tuée ?" },
    windows: [
      { id: "w1", label: "20:17 – 21:05" },
      { id: "w2", label: "21:41 – 22:20" },
      { id: "w3", label: { en: "Around 22:40", fr: "Vers 22 h 40" } },
      { id: "w4", label: "23:41 – 23:58" },
    ],
  },

  ending: [
    {
      en: "In 1983, Adel started the fire. Slimane wrote Mahfoud's name to save his son. Nassima found the truth.",
      fr: "En 1983, Adel a mis le feu. Slimane a écrit le nom de Mahfoud pour sauver son fils. Nassima a trouvé la vérité.",
    },
    {
      en: "Slimane came back at 19:40 to talk to her. They argued and he killed her. The phone rings on your desk. You ask: “Where is your fennec, Ammi Slimane?” He does not answer.",
      fr: "Slimane est revenu à 19 h 40 pour lui parler. Ils se sont disputés et il l'a tuée. Le téléphone sonne sur ton bureau. Tu demandes : « Où est ton fennec, Ammi Slimane ? » Il ne répond pas.",
    },
  ],
};
