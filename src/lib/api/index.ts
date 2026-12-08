import { HttpInvestigationAPI } from "./httpAdapter";
import type { InvestigationAPI } from "./types";

export type { InvestigationAPI, QueryResponse, QuerySuccess, QueryFailure } from "./types";

const apiUrl = process.env.NEXT_PUBLIC_TRACE_API_URL;

// The mock runs the cases in the browser, so it carries their solutions. It is
// loaded only when there is no backend; in backend mode the browser never
// receives the rules.
let mock: Promise<InvestigationAPI> | null = null;
const loadMock = () => (mock ??= import("./mockAdapter").then((m) => new m.MockInvestigationAPI()));

const lazyMock: InvestigationAPI = {
  mode: "mock",
  getSchema: (...a) => loadMock().then((m) => m.getSchema(...a)),
  runQuery: (...a) => loadMock().then((m) => m.runQuery(...a)),
  deriveClues: (...a) => loadMock().then((m) => m.deriveClues(...a)),
  submitConclusion: (...a) => loadMock().then((m) => m.submitConclusion(...a)),
};

/** Single API instance used by the whole game. */
export const api: InvestigationAPI = apiUrl ? new HttpInvestigationAPI(apiUrl) : lazyMock;
