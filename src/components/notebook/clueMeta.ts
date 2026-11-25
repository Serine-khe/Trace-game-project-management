import type { CaseDefinition, ClueCategory } from "@/game/types";

export const CATEGORY_ORDER: ClueCategory[] = ["opportunity", "contradiction", "motive", "alibi", "context"];

export const CATEGORY_LABEL: Record<ClueCategory, string> = {
  opportunity: "Opportunity",
  contradiction: "Contradiction",
  motive: "Motive",
  alibi: "Alibi",
  context: "Background",
};

export function describeSource(source: string, caseDef: CaseDefinition): string {
  if (source === "deduction") return "your deduction";
  if (source.startsWith("query:")) return `terminal, query #${source.slice(6)}`;
  if (source.startsWith("statement:")) return `statement ${source.slice(10)}`;
  if (source.startsWith("document:")) {
    const id = source.slice(9);
    if (id === "briefing") return "case file";
    const doc = caseDef.documents.find((d) => d.id === id);
    if (doc) return doc.deskLabel.toLowerCase();
    const photo = caseDef.photos.find((p) => p.id === id);
    if (photo) return "photograph";
  }
  return source;
}
