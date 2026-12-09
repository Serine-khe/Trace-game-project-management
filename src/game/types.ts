import type { LText } from "./i18n";

// Shared domain types for TRACE cases. Case content (data, documents, clue
// rules, solution) lives in src/game/cases/*; UI components only consume these.

export type CellValue = string | number | null;

export type ColumnType = "INTEGER" | "TEXT" | "REAL";

export interface TableColumn {
  name: string;
  type: ColumnType;
  note?: string;
  key?: "PK" | "FK";
  references?: string;
}

export interface TableDef {
  name: string;
  label: string;
  description: string;
  columns: TableColumn[];
  rows: CellValue[][];
}

/** Public schema info (no rows) — what an API would expose to the client. */
export interface TableSchema {
  name: string;
  label: string;
  description: string;
  columns: TableColumn[];
  rowCount: number;
}

export type ClueCategory = "opportunity" | "contradiction" | "motive" | "alibi" | "context";

export interface ClueDef {
  id: string;
  title: string;
  detail: string;
  category: ClueCategory;
}

export interface PersonProfile {
  id: number;
  name: string;
  occupation: string;
  department?: string;
  age: number;
  records?: string;
  known: string[];
  /** Suspects get a card on the board and can be accused. Default: true. */
  suspect?: boolean;
  /** Can be named in the answer even when not a suspect (level 5's hidden culprit). */
  inAnswer?: boolean;
  /** What this person says, shown on their card. */
  says?: string;
  /** Clues granted when the player reads their card. */
  grants?: string[];
  /** Portrait variant for the procedurally drawn mugshot. */
  portrait: { hair: "short" | "slick" | "wave" | "bald" | "bob" | "cap" | "scarf"; tone: number; hat?: boolean; glasses?: boolean; mustache?: boolean };
}

export interface CaseDocument {
  id: string;
  kind: "memo" | "report" | "message" | "receipt";
  title: string;
  deskLabel: string;
  header: string;
  meta: { label: string; value: string }[];
  body: string[];
  signature?: string;
  stamp?: string;
  grants?: string[];
  /** Ammi Slimane's bronze fennec sits on the paper. */
  fennec?: boolean;
}

export interface CasePhoto {
  id: string;
  title: string;
  /** Vector stand-in, drawn when there is no `image`. */
  scene: "cabinet" | "door" | "building" | "shelf";
  /** The painted print, as a path under public/art (e.g. "evidence/level1.webp"). */
  image?: string;
  caption: string;
  back: string;
  grants?: string[];
}

export interface Hint {
  title: string;
  text: string;
  /** A hint that gives the full query costs one star. */
  sql?: string;
}

/** One step of the guided tutorial. */
export interface TutorialStep {
  text: string;
  sql?: string;
  done:
    | { type: "read"; ids: string[] }
    | { type: "booted" }
    | { type: "query"; table: string }
    | { type: "clue"; id: string }
    | { type: "solved" };
}

export interface LocationInfo {
  id: string;
  registerName: string | null;
  name: string;
  floor: string;
  description: string;
}

export interface Briefing {
  caseNo: string;
  title: string;
  incidentDate: string;
  reported?: string;
  location: string;
  department?: string;
  supervisor: string;
  summary: string[];
  initialEvidence?: string[];
  personsOfInterest: { personId: number; note: string }[];
  objective: string;
  grants?: string[];
}

/** A badge opens tables (level 6). The first badge is held from the start. */
export interface CaseBadge {
  id: string;
  /** Tables this badge can read (all of them, not only the new ones). */
  tables: string[];
  /** Any one of these clues gives the badge. */
  unlockedBy?: string[];
}

export interface CaseDefinition {
  id: string;
  number: string;
  title: string;
  /** Intro card. */
  place?: string;
  teaser?: string;
  /** Date shown in the computer's taskbar. */
  clockDate?: string;
  /** Shown when the case is solved. */
  ending?: string[];
  starters?: { label: string; sql: string }[];
  tutorial?: TutorialStep[];
  briefing: Briefing;
  tables: TableDef[];
  persons: PersonProfile[];
  documents: CaseDocument[];
  photos: CasePhoto[];
  locations?: LocationInfo[];
  clues: ClueDef[];
  /** Statement id -> clues granted when the player reads that statement. */
  statementGrants?: Record<string, string[]>;
  hints: Hint[];
  /** Who answers the desk phone. Default: Ammi Slimane, with his portrait. */
  caller?: { name: string; calling: string; hello: string; image?: string | null; voiceRate?: number };
  /** Tables locked by badge (level 6). */
  badges?: CaseBadge[];
  conclusion: ConclusionSpec;
  /** The cat on the desk. Default: the cats take turns by level (see game/cats.ts). */
  cat?: "minu" | "kate" | "simba";
}

export interface ConclusionSpec {
  question: string;
  /** Proof boxes the player must fill. Default: there, lied, reason. */
  proofs?: ClueCategory[];
  windows: { id: string; label: string }[];
}

// ---- Conclusion payloads (shape shared with the future REST API) ----

export interface ConclusionSubmission {
  suspectId: number;
  windowId: string;
  evidenceIds: string[];
  explanation: string;
  /** True if a phone hint gave the player a full query. */
  usedFullHint?: boolean;
}

export interface ConclusionResult {
  verdict: "solved" | "insufficient" | "wrong_suspect";
  rating?: "Adequate" | "Solid" | "Airtight";
  stars?: 1 | 2 | 3;
  headline: LText;
  feedback: LText[];
}
