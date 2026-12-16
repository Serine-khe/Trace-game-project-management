import type { Localizable } from "@/game/i18n";
import type { CaseDefinition } from "@/game/types";
import { BADGES, TABLES } from "./tables";

// LEVEL 6 · The Rhumel File / Le dossier du Rhumel. The final exam.
// New skill: permissions and time windows. Tables open by badge:
// TRAINEE -> INSPECTOR (Bouzid was away) -> DIRECTOR (who gave the right).
// Ammi Slimane is in prison since level 5: Nadir B. answers the phone.

export const SAYS = {
  1: { en: "I was in Biskra with my family. I never gave my code to anyone.", fr: "J'étais à Biskra avec ma famille. Je n'ai donné mon code à personne." },
  2: { en: "I went home at 20:00. And the Benali file is secret: nobody at the counter can open it.", fr: "Je suis rentré à 20 h. Et le dossier Benali est secret : personne au guichet ne peut l'ouvrir." },
  3: { en: "I left at 19:30. I did not give Bouzid anything new.", fr: "Je suis partie à 19 h 30. Je n'ai rien donné de nouveau à Bouzid." },
  4: { en: "At 23:00, I saw a light on the second floor.", fr: "À 23 h, j'ai vu de la lumière au deuxième étage." },
};

export const LEVEL_6: Localizable<CaseDefinition> = {
  id: "level-6",
  number: "86-06",
  title: { en: "The Rhumel File", fr: "Le dossier du Rhumel" },
  place: { en: "BANQUE DU RHUMEL, CONSTANTINE · 23 DECEMBER 1986", fr: "BANQUE DU RHUMEL, CONSTANTINE · 23 DÉCEMBRE 1986" },
  teaser: {
    en: "A secret loan file was read in the night. The computer names a clerk who was far away. And your badge does not open every table.",
    fr: "Un dossier de prêt secret a été lu dans la nuit. L'ordinateur nomme un guichetier qui était loin. Et ton badge n'ouvre pas toutes les tables.",
  },
  clockDate: { en: "TUE 30 DEC 1986", fr: "MAR 30 DÉC 1986" },

  caller: {
    name: "Nadir B.",
    calling: { en: "Calling Nadir B.…", fr: "Appel à Nadir B.…" },
    hello: {
      en: "“Nadir here. Ammi Slimane will not answer this phone again. Now it is me. What do you need?”",
      fr: "« Ici Nadir. Ammi Slimane ne répondra plus à ce téléphone. Maintenant, c'est moi. Tu as besoin de quoi ? »",
    },
    image: "/art/nadir.webp",
    voiceRate: 0.86,
  },

  briefing: {
    caseNo: "86-06",
    title: { en: "The Rhumel File", fr: "Le dossier du Rhumel" },
    incidentDate: { en: "Night of Tuesday 23 December 1986", fr: "Nuit du mardi 23 décembre 1986" },
    location: { en: "Banque du Rhumel, Constantine", fr: "Banque du Rhumel, Constantine" },
    supervisor: "Nadir B.",
    summary: [
      {
        en: "Someone read a secret loan file at night, at 23:10. The next week, a rival company knew every number in it.",
        fr: "Quelqu'un a lu un dossier de prêt secret la nuit, à 23 h 10. La semaine suivante, une entreprise rivale connaissait tous les chiffres.",
      },
      {
        en: "The bank's computer says the user BOUZID opened the file. But Bouzid says he was far away.",
        fr: "L'ordinateur de la banque dit que l'utilisateur BOUZID a ouvert le dossier. Mais Bouzid dit qu'il était loin.",
      },
      {
        en: "You start with a TRAINEE badge: some tables are locked. Each proof you find opens the next badge.",
        fr: "Tu commences avec un badge TRAINEE : certaines tables sont fermées. Chaque preuve que tu trouves ouvre le badge suivant.",
      },
    ],
    personsOfInterest: [
      { personId: 1, note: { en: "His user name is in the log", fr: "Son nom d'utilisateur est dans le journal" } },
      { personId: 2, note: { en: "Deputy manager", fr: "Directeur adjoint" } },
      { personId: 3, note: { en: "Gives the computer permissions", fr: "Donne les permissions de l'ordinateur" } },
      { personId: 4, note: { en: "Night guard", fr: "Gardien de nuit" } },
    ],
    objective: {
      en: "Find who read the file, and when Bouzid's account could read it. You need three proofs: there, lied, and why.",
      fr: "Trouve qui a lu le dossier, et quand le compte de Bouzid pouvait le lire. Il te faut trois preuves : là, mensonge, et pourquoi.",
    },
    grants: ["file_read"],
  },

  tables: TABLES,
  badges: BADGES,

  starters: [
    { label: { en: "Show the employees", fr: "Voir les employés" }, sql: "SELECT * FROM employees;" },
    { label: { en: "Show the leave requests", fr: "Voir les congés" }, sql: "SELECT * FROM leave_requests;" },
  ],

  persons: [
    { id: 1, name: "Bouzid T.", occupation: { en: "Counter clerk", fr: "Guichetier" }, age: 31, says: SAYS[1], known: [{ en: "User name BOUZID. He works at the counter, on T1.", fr: "Nom d'utilisateur BOUZID. Il travaille au guichet, sur T1." }], portrait: { hair: "short", tone: 0.82 }, grants: ["bouzid_says"] },
    { id: 2, name: "Rachid K.", occupation: { en: "Deputy manager", fr: "Directeur adjoint" }, age: 46, says: SAYS[2], known: [{ en: "User name RACHID. His office is on the second floor.", fr: "Nom d'utilisateur RACHID. Son bureau est au deuxième étage." }], portrait: { hair: "slick", tone: 0.8, mustache: true }, grants: ["rachid_says"] },
    { id: 3, name: "Yasmina A.", occupation: { en: "Computer room chief", fr: "Cheffe de la salle informatique" }, age: 38, says: SAYS[3], known: [{ en: "She gives the permissions on the bank's computer.", fr: "Elle donne les permissions sur l'ordinateur de la banque." }], portrait: { hair: "bob", tone: 0.84, glasses: true }, grants: ["yasmina_says"] },
    { id: 4, name: "Hocine L.", occupation: { en: "Night guard", fr: "Gardien de nuit" }, age: 55, says: SAYS[4], known: [{ en: "He walks around the bank all night.", fr: "Il fait le tour de la banque toute la nuit." }], portrait: { hair: "cap", tone: 0.74, hat: true, mustache: true } },
    { id: 5, name: "Naïma B.", occupation: { en: "Manager's secretary", fr: "Secrétaire du directeur" }, age: 27, suspect: false, says: { en: "I left at 17:00, like every day.", fr: "Je suis partie à 17 h, comme tous les jours." }, known: [{ en: "She types the manager's letters.", fr: "Elle tape les lettres du directeur." }], portrait: { hair: "wave", tone: 0.86 } },
  ],

  documents: [
    {
      id: "kaci_letter",
      kind: "message",
      deskLabel: { en: "Clue paper", fr: "Papier indice" },
      title: { en: "A letter from Kaci Transport", fr: "Une lettre de Kaci Transport" },
      header: "KACI TRANSPORT · CONSTANTINE",
      meta: [{ label: { en: "DATE", fr: "DATE" }, value: { en: "29 December 1986", fr: "29 décembre 1986" } }],
      body: [
        { en: "“Benali asks the Banque du Rhumel for 9,500,000 DA. We can offer you a better price than him.”", fr: "« Benali demande 9 500 000 DA à la Banque du Rhumel. Nous pouvons vous faire un meilleur prix que lui. »" },
        { en: "(Found by Hadj Benali at one of his clients.)", fr: "(Trouvée par Hadj Benali chez un de ses clients.)" },
      ],
      grants: ["kaci_letter"],
    },
  ],

  photos: [
    {
      id: "office",
      title: { en: "The second floor at night", fr: "Le deuxième étage la nuit" },
      scene: "building",
      image: "evidence/level6.webp",
      caption: { en: "Hocine's photo: one window still lit at 23:00.", fr: "La photo de Hocine : une fenêtre encore allumée à 23 h." },
      back: { en: "Second floor, the deputy manager's office.", fr: "Deuxième étage, le bureau du directeur adjoint." },
    },
  ],

  clues: [
    { id: "file_read", category: "context", title: { en: "A secret file was read at 23:10", fr: "Un dossier secret a été lu à 23 h 10" }, detail: { en: "With the user name BOUZID. The next week, a rival knew every number.", fr: "Avec le nom d'utilisateur BOUZID. La semaine suivante, un rival connaissait tous les chiffres." } },
    { id: "bouzid_says", category: "context", title: { en: "Bouzid says he was in Biskra", fr: "Bouzid dit qu'il était à Biskra" }, detail: { en: "With his family. He never gave his code to anyone.", fr: "Avec sa famille. Il n'a donné son code à personne." } },
    { id: "rachid_says", category: "context", title: { en: "Rachid says he went home at 20:00", fr: "Rachid dit qu'il est rentré à 20 h" }, detail: { en: "He also says: “the Benali file is secret”. Nobody told him which file was read.", fr: "Il dit aussi : « le dossier Benali est secret ». Personne ne lui a dit quel dossier a été lu." } },
    { id: "yasmina_says", category: "context", title: { en: "Yasmina left at 19:30", fr: "Yasmina est partie à 19 h 30" }, detail: { en: "She says she gave Bouzid nothing new.", fr: "Elle dit qu'elle n'a rien donné de nouveau à Bouzid." } },
    { id: "kaci_letter", category: "context", title: { en: "Kaci Transport knew Benali's amount", fr: "Kaci Transport connaissait le montant de Benali" }, detail: { en: "Their letter says 9,500,000 DA: the secret number in the Benali file.", fr: "Leur lettre dit 9 500 000 DA : le chiffre secret du dossier Benali." } },
    { id: "bouzid_away", category: "context", title: { en: "Bouzid was on leave in Biskra", fr: "Bouzid était en congé à Biskra" }, detail: { en: "From 20 to 27 December. The chief gives you the INSPECTOR badge: access_log and permissions are open.", fr: "Du 20 au 27 décembre. Le chef te donne le badge INSPECTOR : access_log et permissions sont ouvertes." } },
    { id: "rachid_granted", category: "context", title: { en: "RACHID gave BOUZID the right at 22:58", fr: "RACHID a donné le droit à BOUZID à 22 h 58" }, detail: { en: "The right to read loan_files, from 22:58 to 23:40. Not given by Yasmina. The chief gives you the DIRECTOR badge: loan_files is open.", fr: "Le droit de lire loan_files, de 22 h 58 à 23 h 40. Pas donné par Yasmina. Le chef te donne le badge DIRECTOR : loan_files est ouverte." } },
    { id: "read_from_t4", category: "context", title: { en: "The 23:10 read came from T4", fr: "La lecture de 23 h 10 vient de T4" }, detail: { en: "Terminal T4 is in the DEPUTY MANAGER OFFICE.", fr: "Le terminal T4 est dans le DEPUTY MANAGER OFFICE (bureau du directeur adjoint)." } },
    { id: "rachid_guarantor", category: "context", title: { en: "Rachid is the guarantor of Kaci Transport", fr: "Rachid est le garant de Kaci Transport" }, detail: { en: "Kaci Transport waits for a loan of 4,200,000 DA. If it gets the money, Rachid wins too.", fr: "Kaci Transport attend un prêt de 4 200 000 DA. Si elle a l'argent, Rachid gagne aussi." } },
    { id: "benali_read", category: "context", title: { en: "The file read at 23:10 is Benali's", fr: "Le dossier lu à 23 h 10 est celui de Benali" }, detail: { en: "file_id 1: Hadj Benali, building company, 9,500,000 DA, SECRET.", fr: "file_id 1 : Hadj Benali, entreprise de bâtiment, 9 500 000 DA, SECRET." } },
    { id: "not_bouzid", category: "alibi", title: { en: "Someone used Bouzid's account", fr: "Quelqu'un a utilisé le compte de Bouzid" }, detail: { en: "Bouzid was in Biskra, but his account read a file at 23:10, from T4.", fr: "Bouzid était à Biskra, mais son compte a lu un dossier à 23 h 10, depuis T4." } },
    { id: "rachid_there", category: "opportunity", title: { en: "Rachid opened the door, and the read came from his office", fr: "Rachid a ouvert la porte, et la lecture vient de son bureau" }, detail: { en: "He gave the right at 22:58; at 23:10 the file was read from T4, in the 40 minutes.", fr: "Il a donné le droit à 22 h 58 ; à 23 h 10 le dossier a été lu depuis T4, pendant les 40 minutes." } },
    { id: "rachid_lied", category: "contradiction", title: { en: "Rachid did not go home at 20:00", fr: "Rachid n'est pas rentré à 20 h" }, detail: { en: "He says he went home at 20:00. But at 22:58 he gave a new right on the bank's computer.", fr: "Il dit qu'il est rentré à 20 h. Mais à 22 h 58, il a donné un nouveau droit sur l'ordinateur de la banque." } },
    { id: "rachid_reason", category: "motive", title: { en: "Rachid helps the rival", fr: "Rachid aide le rival" }, detail: { en: "He is the guarantor of Kaci Transport, and Kaci knew Benali's secret amount.", fr: "Il est le garant de Kaci Transport, et Kaci connaissait le montant secret de Benali." } },
    { id: "rachid_slip", category: "contradiction", title: { en: "Rachid named the Benali file", fr: "Rachid a nommé le dossier Benali" }, detail: { en: "Nobody told him which file was read. He knew, because he read it.", fr: "Personne ne lui a dit quel dossier a été lu. Il savait, parce qu'il l'a lu." } },
  ],

  hints: [
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "Start with Bouzid. Was he at work on 23 December? Compare the date with first_day and last_day: BETWEEN works with dates too.", fr: "Commence par Bouzid. Était-il au travail le 23 décembre ? Compare la date avec first_day et last_day : BETWEEN marche aussi avec les dates." } },
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "With the INSPECTOR badge, read the permissions of BOUZID. Who gave the right, and when? Then: from which room did his account read the file?", fr: "Avec le badge INSPECTOR, lis les permissions de BOUZID. Qui a donné le droit, et quand ? Ensuite : depuis quelle pièce son compte a-t-il lu le dossier ?" } },
    { title: { en: "The person was there", fr: "La personne était là" }, text: { en: "Write this:", fr: "Écris ça :" }, sql: "SELECT access_log.at, room\nFROM access_log\nJOIN terminals ON terminals.terminal = access_log.terminal\nWHERE user_name = 'BOUZID' AND action = 'READ';" },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "Read what each person says. Who says they went home early? Was their name on the computer after that?", fr: "Lis ce que dit chaque personne. Qui dit être rentré tôt ? Son nom était-il sur l'ordinateur après ?" } },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "A right has a start (granted_at) and an end (revoked_at). Look at the one given to BOUZID.", fr: "Un droit a un début (granted_at) et une fin (revoked_at). Regarde celui donné à BOUZID." } },
    { title: { en: "The person lied", fr: "La personne a menti" }, text: { en: "Write this:", fr: "Écris ça :" }, sql: "SELECT granted_by, granted_at, revoked_at\nFROM permissions\nWHERE user_name = 'BOUZID' AND can_read = 'loan_files';" },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "Read the letter on the desk. Who wanted Benali's numbers?", fr: "Lis la lettre sur le bureau. Qui voulait les chiffres de Benali ?" } },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "With the DIRECTOR badge, look at loan_files. Who is the guarantor of Kaci Transport?", fr: "Avec le badge DIRECTOR, regarde loan_files. Qui est le garant de Kaci Transport ?" } },
    { title: { en: "Why", fr: "Pourquoi" }, text: { en: "Write this:", fr: "Écris ça :" }, sql: "SELECT client, status, guarantor\nFROM loan_files\nWHERE client = 'Kaci Transport';" },
  ],

  conclusion: {
    question: { en: "When could Bouzid's account read the loan files?", fr: "Quand le compte de Bouzid pouvait-il lire les dossiers de prêt ?" },
    windows: [
      { id: "w1", label: "09:00 – 20:00" },
      { id: "w2", label: "22:58 – 23:40" },
      { id: "w3", label: { en: "After 23:40", fr: "Après 23 h 40" } },
      { id: "w4", label: { en: "20 – 27 December", fr: "20 – 27 décembre" } },
    ],
  },

  ending: [
    {
      en: "Rachid could read the loan files with his own name, but then his name would be in the log. Bouzid was away, so Rachid gave Bouzid's account the right for 40 minutes, read the file, and took the right back.",
      fr: "Rachid pouvait lire les dossiers avec son propre nom, mais alors son nom serait dans le journal. Bouzid était absent, alors Rachid a donné le droit au compte de Bouzid pendant 40 minutes, a lu le dossier, puis a repris le droit.",
    },
    {
      en: "He forgot that the permissions table keeps everything. Nadir B. closes the file: “Good work, inspector. Ammi Slimane taught you well.”",
      fr: "Il a oublié que la table des permissions garde tout. Nadir B. ferme le dossier : « Bon travail, inspecteur. Ammi Slimane t'a bien appris. »",
    },
  ],
};
