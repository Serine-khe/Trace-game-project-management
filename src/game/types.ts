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
  department: string;
  age: number;
  records: string;
  known: string[];
  /** Portrait variant for the procedurally drawn mugshot. */
  portrait: { hair: "short" | "slick" | "wave" | "bald" | "bob" | "cap"; tone: number; hat?: boolean; glasses?: boolean; mustache?: boolean };
}

export interface CaseDocument {
  id: string;
  kind: "memo" | "report" | "message";
  title: string;
  deskLabel: string;
  header: string;
  meta: { label: string; value: string }[];
  body: string[];
  signature?: string;
  stamp?: string;
  grants?: string[];
}

export interface CasePhoto {
  id: string;
  title: string;
  scene: "cabinet" | "door" | "building";
  caption: string;
  back: string;
  grants?: string[];
}

export interface Hint {
  title: string;
  text: string;
  sql?: string;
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
  reported: string;
  location: string;
  department: string;
  supervisor: string;
  summary: string[];
  initialEvidence: string[];
  personsOfInterest: { personId: number; note: string }[];
  objective: string;
  grants?: string[];
}

export interface CaseDefinition {
  id: string;
  number: string;
  title: string;
  briefing: Briefing;
  tables: TableDef[];
  persons: PersonProfile[];
  documents: CaseDocument[];
  photos: CasePhoto[];
  locations: LocationInfo[];
  clues: ClueDef[];
  /** Statement id -> clues granted when the player reads that statement. */
  statementGrants: Record<string, string[]>;
  hints: Hint[];
  conclusion: ConclusionSpec;
}

export interface ConclusionSpec {
  question: string;
  windows: { id: string; label: string }[];
}

// ---- Conclusion payloads (shape shared with the future REST API) ----

export interface ConclusionSubmission {
  suspectId: number;
  windowId: string;
  evidenceIds: string[];
  explanation: string;
}

export interface ConclusionResult {
  verdict: "solved" | "insufficient" | "wrong_suspect";
  rating?: "Adequate" | "Solid" | "Airtight";
  headline: string;
  feedback: string[];
}
