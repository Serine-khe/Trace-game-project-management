import { HttpInvestigationAPI } from "./httpAdapter";
import { MockInvestigationAPI } from "./mockAdapter";
import type { InvestigationAPI } from "./types";

export type { InvestigationAPI, QueryResponse, QuerySuccess, QueryFailure } from "./types";

const apiUrl = process.env.NEXT_PUBLIC_TRACE_API_URL;

/** Single API instance used by the whole game. */
export const api: InvestigationAPI = apiUrl ? new HttpInvestigationAPI(apiUrl) : new MockInvestigationAPI();
