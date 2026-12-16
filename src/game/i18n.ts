// Two languages, one game. Any text a case or the UI shows is either a plain
// string (same in both) or an { en, fr } pair. Keep both versions simple:
// short sentences, everyday words (see the case document).

export type Lang = "en" | "fr";
export const LANGS: Lang[] = ["en", "fr"];

export interface Pair {
  en: string;
  fr: string;
}
export type LText = string | Pair;

/** T, but every free-text string may also be an { en, fr } pair. */
export type Localizable<T> = T extends string
  ? string extends T
    ? T | Pair
    : T
  : T extends number | boolean | null | undefined
    ? T
    : T extends (infer U)[]
      ? Localizable<U>[]
      : T extends object
        ? { [K in keyof T]: Localizable<T[K]> }
        : T;

const isPair = (v: unknown): v is Pair =>
  typeof v === "object" && v !== null && "en" in v && "fr" in v && Object.keys(v).length === 2;

export const tx = (text: LText, lang: Lang): string => (typeof text === "string" ? text : text[lang]);

/** Resolve every { en, fr } pair inside a value to one language. */
export function localize<T>(value: Localizable<T>, lang: Lang): T {
  const walk = (v: unknown): unknown => {
    if (isPair(v)) return v[lang];
    if (Array.isArray(v)) return v.map(walk);
    if (typeof v === "object" && v !== null) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]));
    return v;
  };
  return walk(value) as T;
}

const UI = {
  // shell
  chooseLanguage: { en: "Language", fr: "Langue" },
  start: { en: "START", fr: "COMMENCER" },
  cases: { en: "Cases", fr: "Affaires" },
  caseSolved: { en: "Solved, {n} stars", fr: "Résolue, {n} étoiles" },
  allCases: { en: "All cases", fr: "Toutes les affaires" },
  nextCase: { en: "Next case →", fr: "Affaire suivante →" },
  close: { en: "Close", fr: "Fermer" },
  backToDesk: { en: "Back to the desk", fr: "Retour au bureau" },
  soundOn: { en: "Sound: on", fr: "Son : oui" },
  soundOff: { en: "Sound: off", fr: "Son : non" },
  musicOn: { en: "Music: on", fr: "Musique : oui" },
  musicOff: { en: "Music: off", fr: "Musique : non" },
  musicNeedsSound: { en: "Turn the sound on first", fr: "Mets d'abord le son" },
  clues: { en: "Clues", fr: "Indices" },
  closed: { en: "SOLVED", fr: "RÉSOLU" },
  step: { en: "Step {n} of {total}", fr: "Étape {n} sur {total}" },

  // desk
  photo: { en: "Photo", fr: "Photo" },
  cluePaper: { en: "Clue paper", fr: "Papier indice" },
  coffee: { en: "Coffee", fr: "Café" },
  coffeeSub: { en: "Already cold", fr: "Déjà froid" },
  coffee1: { en: "Cold coffee. Again.", fr: "Café froid. Encore." },
  coffee2: { en: "Third cup today.", fr: "Troisième tasse aujourd'hui." },
  coffee3: { en: "The coffee is gone. The case is not.", fr: "Le café est fini. Pas l'enquête." },
  minu: { en: "Minu", fr: "Minu" },
  minuSub: { en: "Click to say hello", fr: "Clique pour lui dire bonjour" },
  minu1: { en: "Minu is watching the case.", fr: "Minu surveille l'enquête." },
  minu2: { en: "Minu wants you to keep going.", fr: "Minu veut que tu continues." },
  minu3: { en: "Meow! Minu found nothing. Your turn.", fr: "Miaou ! Minu n'a rien trouvé. À toi !" },
  kate: { en: "Kate", fr: "Kate" },
  kate1: { en: "Kate is sitting on the case file. Again.", fr: "Kate est encore assise sur le dossier." },
  kate2: { en: "Kate looks at you. Read it one more time.", fr: "Kate te regarde. Relis encore une fois." },
  kate3: { en: "Meow! Kate wants a coffee break too.", fr: "Miaou ! Kate veut aussi une pause café." },
  simba: { en: "Simba", fr: "Simba" },
  simba1: { en: "Simba is not happy. Keep working.", fr: "Simba n'est pas content. Continue." },
  simba2: { en: "Simba wants dinner, not a lie.", fr: "Simba veut son dîner, pas un mensonge." },
  simba3: { en: "Grrr… meow! Simba is watching the door.", fr: "Grrr… miaou ! Simba surveille la porte." },
  computer: { en: "Computer", fr: "Ordinateur" },
  turnOn: { en: "Turn it on", fr: "Allume-le" },
  lamp: { en: "Lamp", fr: "Lampe" },
  lampOff: { en: "Turn off", fr: "Éteindre" },
  lampOn: { en: "Turn on", fr: "Allumer" },
  caseFile: { en: "Case file", fr: "Dossier" },
  phone: { en: "Phone", fr: "Téléphone" },
  phoneSub: { en: "Call Ammi Slimane for a hint", fr: "Appelle Ammi Slimane pour de l'aide" },
  notebook: { en: "Notebook", fr: "Carnet" },
  notebookSub: { en: "Your clues: {n}", fr: "Tes indices : {n}" },

  // case file
  bureau: { en: "OFFICE OF RECORDS · ALGIERS", fr: "BUREAU DES REGISTRES · ALGER" },
  caseNo: { en: "Case {n}", fr: "Enquête {n}" },
  when: { en: "WHEN", fr: "QUAND" },
  where: { en: "WHERE", fr: "OÙ" },
  boss: { en: "YOUR BOSS", fr: "TON CHEF" },
  theStory: { en: "THE STORY", fr: "L'HISTOIRE" },
  yourMission: { en: "YOUR MISSION", fr: "TA MISSION" },
  suspects: { en: "SUSPECTS", fr: "SUSPECTS" },
  openNotebook: { en: "Open the notebook →", fr: "Ouvrir le carnet →" },
  secret: { en: "Secret", fr: "Secret" },

  // photo
  turnOver: { en: "Turn over", fr: "Retourner" },
  turnBack: { en: "Turn back", fr: "Remettre" },
  nextPhoto: { en: "Next photo →", fr: "Photo suivante →" },

  // phone
  hangUp: { en: "Hang up", fr: "Raccrocher" },
  phoneIntro: { en: "Ammi Slimane answers.", fr: "Ammi Slimane répond." },
  phoneHello: { en: "“Hello, my child. Do you need help?”", fr: "« Allô, mon enfant. Tu as besoin d'aide ? »" },
  hint: { en: "HINT {n}", fr: "AIDE {n}" },
  askHint: { en: "Ask for a hint", fr: "Demander de l'aide" },
  askAnother: { en: "Ask for another hint", fr: "Demander encore de l'aide" },
  noMoreHints: { en: "“I have no more hints. You can do it!”", fr: "« Je n'ai plus rien à dire. Tu peux le faire ! »" },
  hintsUsed: { en: "Hints: {n} / {total}", fr: "Aides : {n} / {total}" },
  hintCost: { en: "The next hint gives a full query. You will lose one star.", fr: "La prochaine aide donne une requête complète. Tu perds une étoile." },
  phoneCalling: { en: "Calling Ammi Slimane…", fr: "Appel à Ammi Slimane…" },
  phoneSkip: { en: "Click to go faster", fr: "Clique pour aller plus vite" },
  earlierHints: { en: "Earlier hints ({n})", fr: "Aides d'avant ({n})" },

  // computer
  appPeople: { en: "People", fr: "Personnes" },
  appTerminal: { en: "Terminal", fr: "Terminal" },
  appClues: { en: "Clues", fr: "Indices" },
  openApp: { en: "Open {app}", fr: "Ouvrir {app}" },
  osReady: { en: "The case is ready.", fr: "L'enquête est prête." },
  osTip: {
    en: "Open People to meet the suspects. Open Terminal to ask questions.",
    fr: "Ouvre Personnes pour voir les suspects. Ouvre Terminal pour poser des questions.",
  },
  desk: { en: "DESK", fr: "BUREAU" },
  powerOff: { en: "TURN OFF · BACK TO DESK", fr: "ÉTEINDRE · RETOUR AU BUREAU" },
  skip: { en: "CLICK OR PRESS A KEY TO SKIP", fr: "CLIQUE OU APPUIE SUR UNE TOUCHE" },
  bootMemory: { en: "MEMORY ........................ OK", fr: "MÉMOIRE ........................ OK" },
  bootCase: { en: "CASE {n} .................... OK", fr: "ENQUÊTE {n} ................. OK" },
  bootTables: { en: "  {t} TABLES · {r} ROWS", fr: "  {t} TABLES · {r} LIGNES" },
  bootWelcome: { en: "WELCOME, DETECTIVE.", fr: "BIENVENUE, DÉTECTIVE." },
  monitorSub: { en: "OFFICE OF RECORDS", fr: "BUREAU DES REGISTRES" },
  monitorOpen: { en: "CASE {n} · OPEN", fr: "ENQUÊTE {n} · OUVERTE" },
  monitorClosed: { en: "CASE {n} · SOLVED", fr: "ENQUÊTE {n} · RÉSOLUE" },
  monitorClick: { en: "> CLICK TO TURN ON", fr: "> CLIQUE ICI" },
  minimize: { en: "Minimize", fr: "Réduire" },
  maximize: { en: "Maximize", fr: "Agrandir" },
  restore: { en: "Restore", fr: "Restaurer" },
  closeWindow: { en: "Close window", fr: "Fermer la fenêtre" },

  // people app
  otherPeople: { en: "OTHER PEOPLE", fr: "AUTRES PERSONNES" },
  number: { en: "NUMBER", fr: "NUMÉRO" },
  job: { en: "JOB", fr: "MÉTIER" },
  age: { en: "AGE", fr: "ÂGE" },
  says: { en: "SAYS", fr: "DIT" },
  aboutThem: { en: "GOOD TO KNOW", fr: "BON À SAVOIR" },
  whatYouThink: { en: "WHAT DO YOU THINK?", fr: "QU'EST-CE QUE TU PENSES ?" },
  markUnknown: { en: "I don't know", fr: "Je ne sais pas" },
  markSuspect: { en: "Guilty?", fr: "Coupable ?" },
  markCleared: { en: "Not guilty", fr: "Pas coupable" },

  // terminal
  tables: { en: "TABLES", fr: "TABLES" },
  loading: { en: "Loading…", fr: "Chargement…" },
  showRows: { en: "Show the rows", fr: "Voir les lignes" },
  columnTip: { en: "Click a column to add it to your query.", fr: "Clique sur une colonne pour l'ajouter." },
  run: { en: "RUN", fr: "LANCER" },
  clear: { en: "CLEAR", fr: "EFFACER" },
  help: { en: "HELP", fr: "AIDE" },
  log: { en: "MY QUERIES", fr: "MES REQUÊTES" },
  ready: { en: "Ready. Press Ctrl+Enter to run.", fr: "Prêt. Appuie sur Ctrl+Entrée pour lancer." },
  searching: { en: "Searching", fr: "Recherche" },
  rows1: { en: "1 row", fr: "1 ligne" },
  rowsN: { en: "{n} rows", fr: "{n} lignes" },
  newClue: { en: "NEW CLUE:", fr: "NOUVEL INDICE :" },
  noRows: { en: "No rows. Check the spelling and the CAPITAL letters.", fr: "Aucune ligne. Vérifie l'orthographe et les MAJUSCULES." },
  queryError: { en: "THIS QUERY DOES NOT WORK", fr: "CETTE REQUÊTE NE MARCHE PAS" },
  terminalIntro: {
    en: "Write a query above, then press RUN. If the answer is important, you get a clue.",
    fr: "Écris une requête en haut, puis appuie sur LANCER. Si la réponse est importante, tu gagnes un indice.",
  },
  startWith: { en: "Start with this:", fr: "Commence avec ça :" },
  noQueries: {
    en: "No queries yet. Your queries will be here. Click one to use it again.",
    fr: "Pas encore de requête. Tes requêtes seront ici. Clique pour les réutiliser.",
  },
  error: { en: "error", fr: "erreur" },
  typeHere: { en: "Type your query here…", fr: "Écris ta requête ici…" },
  editorLabel: { en: "SQL query", fr: "Requête SQL" },
  noColumns: { en: "The query gave no columns.", fr: "La requête n'a donné aucune colonne." },
  resultsLabel: { en: "Query results", fr: "Résultats" },
  useThis: { en: "Use this query", fr: "Utiliser cette requête" },

  // clues + notebook
  cluesFound: { en: "{n} of {total} clues", fr: "{n} indices sur {total}" },
  noClues: {
    en: "No clues yet. Read the case file and ask the computer.",
    fr: "Pas encore d'indice. Lis le dossier et demande à l'ordinateur.",
  },
  newClueToast: { en: "NEW CLUE", fr: "NOUVEL INDICE" },
  inNotebook: { en: "It is in your notebook.", fr: "Il est dans ton carnet." },
  closeNotebook: { en: "Close the notebook", fr: "Fermer le carnet" },
  board: { en: "Suspect board", fr: "Tableau des suspects" },
  boardTip: { en: "Click a box to put a clue in it.", fr: "Clique sur une case pour mettre un indice." },
  emptyBox: { en: "+ add a clue", fr: "+ ajoute un indice" },
  chooseClue: { en: "Choose a clue", fr: "Choisis un indice" },
  cancel: { en: "Cancel", fr: "Annuler" },
  removeClue: { en: "Empty this box", fr: "Vider cette case" },
  giveAnswer: { en: "Give your answer →", fr: "Donne ta réponse →" },
  seeAnswer: { en: "See your answer", fr: "Voir ta réponse" },
  startOver: { en: "Start the case again", fr: "Recommencer l'enquête" },
  startOverAsk: { en: "Remove everything and start again?", fr: "Tout effacer et recommencer ?" },
  yes: { en: "Yes", fr: "Oui" },
  no: { en: "No", fr: "Non" },

  // categories
  catOpportunity: { en: "They were there", fr: "La personne était là" },
  catContradiction: { en: "They lied", fr: "La personne a menti" },
  catMotive: { en: "Their reason", fr: "Sa raison" },
  catAlibi: { en: "Not guilty", fr: "Pas coupable" },
  catContext: { en: "Good to know", fr: "Bon à savoir" },

  // sources
  srcDeduction: { en: "you understood it", fr: "tu l'as compris" },
  srcQuery: { en: "Terminal", fr: "Terminal" },
  srcPerson: { en: "People", fr: "Personnes" },
  srcFile: { en: "case file", fr: "dossier" },
  srcPhoto: { en: "photo", fr: "photo" },
  srcPaper: { en: "clue paper", fr: "papier indice" },

  // answer
  answerTitle: { en: "YOUR ANSWER", fr: "TA RÉPONSE" },
  qWho: { en: "Who did it?", fr: "Qui est coupable ?" },
  qProof: { en: "Your proofs", fr: "Tes preuves" },
  qProofTip: { en: "Choose one clue for each proof.", fr: "Choisis un indice pour chaque preuve." },
  qExtra: { en: "One more clue (for a bonus star)", fr: "Un autre indice (pour une étoile bonus)" },
  none: { en: "— choose —", fr: "— choisis —" },
  send: { en: "Send", fr: "Envoyer" },
  sending: { en: "Sending…", fr: "Envoi…" },
  needMore: {
    en: "Choose a person, a time and one clue for each proof.",
    fr: "Choisis une personne, une heure et un indice pour chaque preuve.",
  },
  solvedStamp: { en: "Case solved", fr: "Enquête résolue" },
  wrongStamp: { en: "Not yet", fr: "Pas encore" },
  theEnd: { en: "THE END", fr: "LA FIN" },
  tryAgain: { en: "Try again", fr: "Essaie encore" },
  backNotebook: { en: "Back to the notebook", fr: "Retour au carnet" },

  // SQL errors
  errEmpty: { en: "Write a query first.", fr: "Écris d'abord une requête." },
  errEmptyHint: { en: "Try: SELECT * FROM people;", fr: "Essaie : SELECT * FROM people;" },
  errOne: { en: "One query at a time.", fr: "Une seule requête à la fois." },
  errReadOnly: { en: "You can only read. Start with SELECT.", fr: "Tu peux seulement lire. Commence par SELECT." },
  errEngine: { en: "The computer does not start. Reload the page.", fr: "L'ordinateur ne démarre pas. Recharge la page." },
  errTable: { en: "This table does not exist: {x}", fr: "Cette table n'existe pas : {x}" },
  errTableHint: { en: "The tables are: {list}", fr: "Les tables sont : {list}" },
  errColumn: { en: "This column does not exist: {x}", fr: "Cette colonne n'existe pas : {x}" },
  errColumnHint: {
    en: "Look at the columns on the left. Text needs quotes: 'COLD ROOM'",
    fr: "Regarde les colonnes à gauche. Le texte a besoin de guillemets : 'COLD ROOM'",
  },
  errAmbiguous: { en: "Two tables have this column.", fr: "Deux tables ont cette colonne." },
  errAmbiguousHint: {
    en: "Write the table name before it: people.person_id",
    fr: "Écris le nom de la table avant : people.person_id",
  },
  errSyntax: { en: "There is a mistake near: {x}", fr: "Il y a une erreur près de : {x}" },
  errSyntaxHint: { en: "Check the order: SELECT … FROM … WHERE …", fr: "Vérifie l'ordre : SELECT … FROM … WHERE …" },
  errIncomplete: { en: "The query is not finished.", fr: "La requête n'est pas finie." },
  errIncompleteHint: { en: "Did you forget a quote ' or a )?", fr: "Tu as oublié un guillemet ' ou une ) ?" },
  errOther: { en: "The computer says: {x}", fr: "L'ordinateur dit : {x}" },
  errCaseLocked: { en: "This case is still locked. Solve the case before it first.", fr: "Cette affaire est encore fermée. Résous d'abord l'affaire d'avant." },
  caseLocked: { en: "Locked: solve the case before", fr: "Fermée : résous l'affaire d'avant" },
  errTimeout: { en: "The query took too long. Try a simpler one.", fr: "La requête a pris trop de temps. Essaie plus simple." },
  errAccess: { en: "ACCESS DENIED: your badge ({badge}) cannot read table {x}.", fr: "ACCÈS REFUSÉ : ton badge ({badge}) ne peut pas lire la table {x}." },
  errAccessHint: { en: "This table needs the {need} badge. Find more proofs first.", fr: "Cette table demande le badge {need}. Trouve d'abord d'autres preuves." },
  badge: { en: "Badge: {x}", fr: "Badge : {x}" },
  lockedTable: { en: "Locked: needs the {x} badge", fr: "Fermée : demande le badge {x}" },
  errWorker: { en: "The records computer is busy. Try again in a moment.", fr: "L'ordinateur des archives est occupé. Réessaie dans un moment." },
  errServer: { en: "The records server does not answer.", fr: "Le serveur des archives ne répond pas." },

  // login (backend mode)
  loginTitle: { en: "Detective, sign in", fr: "Inspecteur, connecte-toi" },
  loginSub: { en: "Your progress is saved on the police server.", fr: "Ta progression est gardée sur le serveur de la police." },
  username: { en: "Name", fr: "Nom" },
  password: { en: "Password", fr: "Mot de passe" },
  signIn: { en: "Sign in", fr: "Se connecter" },
  signUp: { en: "Create my account", fr: "Créer mon compte" },
  toSignUp: { en: "No account yet? Create one", fr: "Pas encore de compte ? Crée-le" },
  toSignIn: { en: "I already have an account", fr: "J'ai déjà un compte" },
  loginFailed: { en: "Wrong name or password.", fr: "Nom ou mot de passe incorrect." },
  signUpFailed: { en: "Could not create the account: {x}", fr: "Impossible de créer le compte : {x}" },
  logout: { en: "Sign out", fr: "Se déconnecter" },
  teacherPanel: { en: "Teacher", fr: "Enseignant" },
  phoneTitle: { en: "TRACE is played on a computer", fr: "TRACE se joue sur ordinateur" },
  phoneText: {
    en: "The police terminal needs a wide screen and a keyboard. Turn your phone sideways, or open the game on a computer or a tablet.",
    fr: "Le terminal de la police demande un grand écran et un clavier. Tourne ton téléphone, ou ouvre le jeu sur un ordinateur ou une tablette.",
  },
  phoneContinue: { en: "Continue anyway", fr: "Continuer quand même" },
} satisfies Record<string, Pair>;

export type UIKey = keyof typeof UI;

export function translate(lang: Lang, key: UIKey, vars?: Record<string, string | number>): string {
  let s: string = UI[key][lang];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, () => String(v));
  return s;
}

export const SQL_HELP: { word: string; en: string; fr: string }[] = [
  { word: "SELECT", en: "show", fr: "affiche" },
  { word: "*", en: "all the columns", fr: "toutes les colonnes" },
  { word: "FROM", en: "from this table", fr: "dans cette table" },
  { word: "WHERE", en: "only if", fr: "seulement si" },
  { word: "=", en: "is equal to", fr: "est égal à" },
  { word: "<>", en: "is different from", fr: "est différent de" },
  { word: "AND", en: "and also", fr: "et aussi" },
  { word: "BETWEEN", en: "between two values", fr: "entre deux valeurs" },
  { word: "ORDER BY", en: "sort by", fr: "trie par" },
  { word: "JOIN … ON", en: "link two tables", fr: "relie deux tables" },
  { word: "GROUP BY", en: "make groups", fr: "fais des groupes" },
  { word: "SUM, COUNT", en: "add, count", fr: "additionne, compte" },
  { word: "IS NULL", en: "is empty", fr: "est vide" },
];
