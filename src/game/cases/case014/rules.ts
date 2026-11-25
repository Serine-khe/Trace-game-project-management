import { approx, contains, equals, nullIn, person, type DerivedRule, type QueryRule } from "@/game/clueEngine";
import type { ConclusionResult, ConclusionSubmission } from "@/game/types";

// ---------------------------------------------------------------------------
// CASE 014 rules. In production these live server-side (Django) so the
// client cannot read the solution; the mock adapter imports them directly.
// ---------------------------------------------------------------------------

const HALE = person(107, "Hale");
const DOYLE = person(112, "Doyle");
const MARLOWE = person(103, "Marlowe");
const BARNES = person(118, "Barnes");

/** Register / journal facts must be noticed in a focused result, not a full dump. */
const FOCUSED = 25;

/** A register punch only means something once you know which door it was. */
const door = (name: string) => ({
  pred: contains(name),
  sql: new RegExp(`location\\s*(=|LIKE|IN)\\s*\\(?[^)]*'${name}'`, "i"),
  hint: "Those punches mean little without knowing which door. Add the location column (or JOIN for names).",
});

const punch = (clueId: string, who: typeof HALE, time: string, where: string): QueryRule => ({
  clueId,
  row: [who, contains(time)],
  needs: door(where),
  maxRows: FOCUSED,
});

export const QUERY_RULES: QueryRule[] = [
  // Door register — person + time + the door, all visible (or filtered on)
  punch("hale_records_entry", HALE, "21:49", "RECORDS ROOM"),
  punch("hale_records_entry", HALE, "22:03", "RECORDS ROOM"),
  punch("hale_service_entry", HALE, "21:41", "SERVICE ENTRANCE"),
  punch("hale_service_entry", HALE, "22:09", "SERVICE ENTRANCE"),
  punch("doyle_left_late", DOYLE, "22:18", "MAIN LOBBY"),
  punch("doyle_break_room", DOYLE, "21:20", "BREAK ROOM"),
  punch("marlowe_left", MARLOWE, "20:26", "MAIN LOBBY"),
  punch("barnes_entry", BARNES, "22:31", "RECORDS ROOM"),

  // Witness statements (reading them through SQL counts as reading them)
  { clueId: "ledger_locked", row: [contains("locked it in the bottom drawer")] },
  { clueId: "edith_flag", row: [contains("Ocean Crest Supply payments")] },
  { clueId: "hale_statement", row: [contains("never set foot in the building")] },
  { clueId: "doyle_statement", row: [contains("left the building at half past nine")] },
  { clueId: "ferrante_drawer", row: [contains("heard a drawer slam")] },
  { clueId: "barnes_drawer_open", row: [contains("pulled open and looked empty")] },
  { clueId: "ashby_audit", row: [contains("Mr. Hale asked me")] },

  // Disbursement journal
  { clueId: "ocean_crest_hale", row: [contains("Ocean Crest"), HALE], maxRows: 15 },
  { clueId: "ocean_crest_total", row: [approx(18400), HALE] },
  { clueId: "ocean_crest_total", row: [approx(18400), contains("Ocean Crest")] },
  { clueId: "ocean_crest_no_invoice", row: [contains("Ocean Crest"), nullIn("invoice")], maxRows: 15 },

  // A JOIN that puts Hale's claim next to his punches proves the lie in one go.
  { clueId: "hale_lied", row: [HALE, contains("1952-06-14 19:30"), contains("21:4")] },
  { clueId: "hale_lied", row: [HALE, contains("never set foot"), contains("21:4")] },
  { clueId: "doyle_lied", row: [DOYLE, contains("1952-06-14 21:30"), contains("22:18")] },
];

export const DERIVED_RULES: DerivedRule[] = [
  { clueId: "hale_lied", requires: [["hale_statement"], ["hale_records_entry", "hale_service_entry"]] },
  { clueId: "doyle_lied", requires: [["doyle_statement"], ["doyle_left_late"]] },
  { clueId: "ocean_crest_hale", requires: [["ocean_crest_total"]] },
];

// ---- conclusion evaluation ----------------------------------------------------

const CULPRIT = 107;
const CORRECT_WINDOW = "w3";

const REQUIRED: { label: string; anyOf: string[]; missing: string }[] = [
  {
    label: "Opportunity",
    anyOf: ["hale_records_entry"],
    missing: "Opportunity: you haven't shown he was at the cabinet. Which records put him in that room?",
  },
  {
    label: "Contradiction",
    anyOf: ["hale_lied"],
    missing: "Contradiction: show that his own statement doesn't square with the register.",
  },
  {
    label: "Motive",
    anyOf: ["ocean_crest_hale", "ocean_crest_total"],
    missing: "Motive: a jury will ask why. Tie him to the payments Mrs. Marlowe flagged.",
  },
];

const SUPPORTING = [
  "hale_service_entry", "ferrante_drawer", "cabinet_keys", "edith_flag", "ocean_crest_no_invoice",
  "ocean_crest_total", "ashby_audit", "barnes_drawer_open", "doyle_break_room", "marlowe_left", "ledger_locked",
];

const RED_HERRINGS: Record<string, string> = {
  doyle_left_late: "Doyle's late exit is a sideshow. The register and the watchman have him in the break room from 9:20 on.",
  doyle_lied: "Doyle fibbed about catching the ballgame, not about the ledger. Leave it out of the indictment.",
  barnes_entry: "The custodian came in after the drawer was already open. His entry proves nothing against your man.",
};

const WRONG_SUSPECT: Record<number, string> = {
  101: "Mr. Whitmore called the review the ledger was meant for, and the register shows him gone by 1:05 p.m.",
  103: "Mrs. Marlowe raised the alarm about those payments herself, and the register has her out of the lobby at 8:26 p.m. without coming back.",
  109: "Miss Ashby left at five and has no badge for the Records Room.",
  112: "Doyle stretched the truth about when he went home, but where was he when the drawer was opened? Check the break room and the watchman's account. Nor does he hold a cabinet key.",
  115: "Mr. Finch left at 5:10 p.m. and has no Records Room badge.",
  118: "Barnes found the drawer already open, and he carries no key to Cabinet 4. Whoever opened it came before him.",
  120: "The watchman never punched into the Records Room. His clock checks put him on his rounds.",
  125: "The messenger left at 12:40 p.m. and has no Records Room badge.",
};

export function evaluateConclusion(sub: ConclusionSubmission, discovered: Set<string>): ConclusionResult {
  // Players may only cite evidence they've actually uncovered.
  const cited = new Set(sub.evidenceIds.filter((id) => discovered.has(id)));

  if (sub.suspectId !== CULPRIT) {
    return {
      verdict: "wrong_suspect",
      headline: "REPORT RETURNED · CASE DOES NOT HOLD",
      feedback: [WRONG_SUSPECT[sub.suspectId] ?? "The records don't put this person at Cabinet 4.", "Lt. Calder sends the report back. Go over the register again."],
    };
  }

  const feedback: string[] = [];
  if (sub.windowId !== CORRECT_WINDOW) {
    feedback.push("Your timeline is off. When was the drawer opened? The watchman's rounds and the register can pin it to a few minutes.");
  }
  const missing = REQUIRED.filter((r) => !r.anyOf.some((id) => cited.has(id)));
  missing.forEach((m) => feedback.push(m.missing));

  if (feedback.length > 0) {
    return {
      verdict: "insufficient",
      headline: "RIGHT INSTINCT · NOT ENOUGH TO FILE",
      feedback: ["The DA likes your suspect but won't file on what you've shown.", ...feedback],
    };
  }

  const herrings = [...cited].filter((id) => RED_HERRINGS[id]);
  const supportCount = [...cited].filter((id) => SUPPORTING.includes(id)).length - herrings.length;
  const rating: ConclusionResult["rating"] = supportCount >= 4 ? "Airtight" : supportCount >= 2 ? "Solid" : "Adequate";

  const result: string[] = [
    "Victor Hale left by the lobby at 7:31 p.m., where the watchman saw him go. He came back at 9:41 p.m. through the alley service door, which the watchman can't see, and used his own key on Cabinet 4 between 9:49 and 10:03 p.m. Ferrante heard the drawer slam on his ten o'clock round.",
    "The ledger held Mrs. Marlowe's notes on six vouchers Hale had signed to “Ocean Crest Supply”: $18,400 with no invoices and no deliveries. Monday's review would have exposed him.",
  ];
  herrings.forEach((id) => result.push(RED_HERRINGS[id]));
  return {
    verdict: "solved",
    rating,
    headline: "CASE CLOSED · ASSISTANT COMPTROLLER HELD",
    feedback: result,
  };
}
