import type { UIKey } from "@/game/i18n";
import type { CaseDefinition, ClueCategory } from "@/game/types";

export const CATEGORY_ORDER: ClueCategory[] = ["opportunity", "contradiction", "motive", "alibi", "context"];

export const CATEGORY_KEY: Record<ClueCategory, UIKey> = {
  opportunity: "catOpportunity",
  contradiction: "catContradiction",
  motive: "catMotive",
  alibi: "catAlibi",
  context: "catContext",
};

/** Which proof boxes a case asks for. */
export const proofSlots = (caseDef: CaseDefinition): ClueCategory[] =>
  caseDef.conclusion.proofs ?? ["opportunity", "contradiction", "motive"];

export function sourceKey(source: string, caseDef: CaseDefinition): UIKey {
  if (source.startsWith("query:")) return "srcQuery";
  if (source.startsWith("document:")) {
    const id = source.slice(9);
    if (id === "briefing") return "srcFile";
    if (id.startsWith("person:")) return "srcPerson";
    if (caseDef.photos.some((p) => p.id === id)) return "srcPhoto";
    return "srcPaper";
  }
  return "srcDeduction";
}
