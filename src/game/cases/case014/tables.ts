import type { CellValue, TableDef } from "@/game/types";

// ---------------------------------------------------------------------------
// CASE 014 — relational dataset. This is the single source of truth: the mock
// engine loads these rows into an in-browser SQLite database, and the future
// Django backend can seed its SQLite file from the same records.
// ---------------------------------------------------------------------------

const persons: CellValue[][] = [
  [101, "Charles Whitmore", "President", "Executive", "YES", "1931-03-02"],
  [103, "Edith Marlowe", "Senior Bookkeeper", "Accounting", "YES", "1938-09-12"],
  [107, "Victor Hale", "Assistant Comptroller", "Accounting", "YES", "1946-05-20"],
  [109, "June Ashby", "Executive Secretary", "Executive", "NO", "1948-01-07"],
  [112, "Raymond Doyle", "Records Clerk", "Records", "YES", "1949-11-14"],
  [115, "Harold Finch", "Cashier", "Accounting", "NO", "1944-07-03"],
  [118, "Louis Barnes", "Custodian", "Building Services", "YES", "1940-04-22"],
  [120, "Gus Ferrante", "Night Watchman", "Building Services", "NO", "1936-10-30"],
  [125, "Tommy Reyes", "Messenger", "Mail Room", "NO", "1951-08-15"],
];

// [person_id, location, direction, timestamp] — log_id is assigned in time order.
const rawLogs: [number, string, string, string][] = [
  // Friday 13 June
  [101, "MAIN LOBBY", "IN", "1952-06-13 08:47:10"],
  [103, "MAIN LOBBY", "IN", "1952-06-13 08:55:42"],
  [107, "MAIN LOBBY", "IN", "1952-06-13 09:02:05"],
  [112, "MAIN LOBBY", "IN", "1952-06-13 09:08:37"],
  [109, "MAIN LOBBY", "IN", "1952-06-13 09:12:14"],
  [115, "MAIN LOBBY", "IN", "1952-06-13 09:15:50"],
  [125, "MAIN LOBBY", "IN", "1952-06-13 09:28:03"],
  [103, "RECORDS ROOM", "IN", "1952-06-13 09:40:26"],
  [103, "RECORDS ROOM", "OUT", "1952-06-13 10:15:08"],
  [112, "RECORDS ROOM", "IN", "1952-06-13 11:02:44"],
  [112, "RECORDS ROOM", "OUT", "1952-06-13 12:30:19"],
  [107, "RECORDS ROOM", "IN", "1952-06-13 16:20:33"],
  [107, "RECORDS ROOM", "OUT", "1952-06-13 16:31:02"],
  [125, "MAIN LOBBY", "OUT", "1952-06-13 17:00:12"],
  [109, "MAIN LOBBY", "OUT", "1952-06-13 17:04:48"],
  [115, "MAIN LOBBY", "OUT", "1952-06-13 17:06:21"],
  [101, "MAIN LOBBY", "OUT", "1952-06-13 17:30:55"],
  [103, "MAIN LOBBY", "OUT", "1952-06-13 17:41:30"],
  [112, "MAIN LOBBY", "OUT", "1952-06-13 17:45:02"],
  [107, "MAIN LOBBY", "OUT", "1952-06-13 18:02:47"],
  [120, "MAIN LOBBY", "IN", "1952-06-13 18:50:09"],
  [120, "FOURTH FLOOR", "CHECK", "1952-06-13 21:30:04"],
  [118, "SERVICE ENTRANCE", "IN", "1952-06-13 21:58:40"],
  [120, "FOURTH FLOOR", "CHECK", "1952-06-13 22:00:31"],
  [118, "RECORDS ROOM", "IN", "1952-06-13 22:20:15"],
  [118, "RECORDS ROOM", "OUT", "1952-06-13 22:33:51"],
  [120, "FOURTH FLOOR", "CHECK", "1952-06-13 23:00:12"],
  [118, "SERVICE ENTRANCE", "OUT", "1952-06-13 23:31:26"],
  // Saturday 14 June — quarter-end inventory day
  [120, "MAIN LOBBY", "OUT", "1952-06-14 06:02:18"],
  [101, "MAIN LOBBY", "IN", "1952-06-14 08:52:33"],
  [103, "MAIN LOBBY", "IN", "1952-06-14 08:58:01"],
  [107, "MAIN LOBBY", "IN", "1952-06-14 09:05:47"],
  [112, "MAIN LOBBY", "IN", "1952-06-14 09:11:26"],
  [109, "MAIN LOBBY", "IN", "1952-06-14 09:14:09"],
  [115, "MAIN LOBBY", "IN", "1952-06-14 09:20:55"],
  [125, "MAIN LOBBY", "IN", "1952-06-14 09:30:40"],
  [103, "RECORDS ROOM", "IN", "1952-06-14 10:02:17"],
  [103, "RECORDS ROOM", "OUT", "1952-06-14 10:47:03"],
  [107, "RECORDS ROOM", "IN", "1952-06-14 11:15:38"],
  [107, "RECORDS ROOM", "OUT", "1952-06-14 11:22:10"],
  [125, "MAIN LOBBY", "OUT", "1952-06-14 12:40:29"],
  [101, "MAIN LOBBY", "OUT", "1952-06-14 13:05:51"],
  [112, "RECORDS ROOM", "IN", "1952-06-14 14:10:06"],
  [112, "RECORDS ROOM", "OUT", "1952-06-14 15:35:44"],
  [109, "MAIN LOBBY", "OUT", "1952-06-14 17:02:37"],
  [115, "MAIN LOBBY", "OUT", "1952-06-14 17:10:15"],
  [120, "MAIN LOBBY", "IN", "1952-06-14 18:55:02"],
  [107, "MAIN LOBBY", "OUT", "1952-06-14 19:31:20"],
  [103, "RECORDS ROOM", "IN", "1952-06-14 20:04:11"],
  [103, "RECORDS ROOM", "OUT", "1952-06-14 20:13:46"],
  [103, "MAIN LOBBY", "OUT", "1952-06-14 20:26:03"],
  [112, "RECORDS ROOM", "IN", "1952-06-14 20:41:29"],
  [112, "RECORDS ROOM", "OUT", "1952-06-14 21:16:54"],
  [112, "BREAK ROOM", "IN", "1952-06-14 21:20:37"],
  [120, "FOURTH FLOOR", "CHECK", "1952-06-14 21:30:08"],
  [107, "SERVICE ENTRANCE", "IN", "1952-06-14 21:41:15"],
  [107, "RECORDS ROOM", "IN", "1952-06-14 21:49:12"],
  [120, "FOURTH FLOOR", "CHECK", "1952-06-14 22:01:40"],
  [107, "RECORDS ROOM", "OUT", "1952-06-14 22:03:57"],
  [107, "SERVICE ENTRANCE", "OUT", "1952-06-14 22:09:33"],
  [112, "BREAK ROOM", "OUT", "1952-06-14 22:12:21"],
  [112, "MAIN LOBBY", "OUT", "1952-06-14 22:18:45"],
  [118, "SERVICE ENTRANCE", "IN", "1952-06-14 22:22:30"],
  [118, "RECORDS ROOM", "IN", "1952-06-14 22:31:02"],
  [118, "RECORDS ROOM", "OUT", "1952-06-14 22:44:19"],
  [120, "FOURTH FLOOR", "CHECK", "1952-06-14 22:58:27"],
  [118, "SERVICE ENTRANCE", "OUT", "1952-06-14 23:40:06"],
  // Sunday 15 June
  [120, "MAIN LOBBY", "OUT", "1952-06-15 06:01:55"],
  [103, "MAIN LOBBY", "IN", "1952-06-15 09:38:12"],
  [103, "RECORDS ROOM", "IN", "1952-06-15 09:44:50"],
  [101, "MAIN LOBBY", "IN", "1952-06-15 10:21:37"],
  [103, "RECORDS ROOM", "OUT", "1952-06-15 10:26:08"],
];

const access_logs: CellValue[][] = rawLogs
  .slice()
  .sort((a, b) => a[3].localeCompare(b[3]))
  .map((r, i) => [i + 1, ...r]);

const witness_statements: CellValue[][] = [
  [
    "S-01", 103, "1952-06-15 12:10:00", "RECORDS ROOM", "1952-06-14 20:00:00", "1952-06-14 20:30:00",
    "I came back up to the records room a little after eight to put the ledger away. I locked it in the bottom drawer of cabinet four myself, about ten past eight, and I left the building before half past. The ledger held my pencil notes on the Ocean Crest Supply payments. I told Mr. Whitmore on Friday that I could not find a single delivery receipt for them.",
  ],
  [
    "S-02", 107, "1952-06-15 14:35:00", "HOME, 44 LARKIN AVENUE", "1952-06-14 19:30:00", "1952-06-15 09:00:00",
    "I left the office at half past seven, same as most Saturdays, and drove straight home. My wife and I listened to the radio and turned in early. I never set foot in the building again that night. If Edith has misplaced the book, I'd ask the records clerk. He's always in that room.",
  ],
  [
    "S-03", 112, "1952-06-15 13:00:00", "RECORDS ROOM", "1952-06-14 20:40:00", "1952-06-14 21:30:00",
    "I was filing shipping manifests in the records room from about twenty to nine until a quarter past. Cabinet four was locked. I always give the drawers a tug before I go; it's habit. I left the building at half past nine and took the streetcar home. I didn't see anyone else on four.",
  ],
  [
    "S-04", 118, "1952-06-15 15:20:00", "FOURTH FLOOR", "1952-06-14 22:20:00", "1952-06-14 23:40:00",
    "I start the fourth floor around half past ten every night. When I did the records room, the bottom drawer of cabinet four was pulled open and looked empty. I figured somebody was working late and left it be. I don't touch the files, and I don't carry a key for them.",
  ],
  [
    "S-05", 120, "1952-06-15 16:00:00", "BUILDING ROUNDS", "1952-06-14 18:55:00", "1952-06-15 06:00:00",
    "Fourth-floor round at half past nine: records room dark, door shut. On the ten o'clock round there was light under the records room door and I heard a drawer slam. I figured it was Doyle. Going back down I heard the ballgame on the radio in the second-floor break room, and Doyle was in there with his feet up. Nobody came through the front lobby after Mrs. Marlowe left, I'll swear to that. I can't see the alley door from my desk.",
  ],
  [
    "S-06", 109, "1952-06-15 17:10:00", "HOME", "1952-06-14 17:02:00", "1952-06-15 09:00:00",
    "I left at five. On Thursday, and again on Friday, Mr. Hale asked me whether Mr. Whitmore's Monday review was still on the calendar and whether Mrs. Marlowe would be bringing her books. He seemed anxious about it. I told him I didn't know.",
  ],
  [
    "S-07", 101, "1952-06-15 11:30:00", "BAYPORT YACHT CLUB", "1952-06-14 14:00:00", "1952-06-14 23:30:00",
    "Edith came to me Friday with concerns about vendor payments. I asked her to bring the ledger to a review on Monday with Mr. Hale and our auditors. On Sunday morning she telephoned to say it was gone. I was at the yacht club from two in the afternoon until late; the steward can confirm it.",
  ],
];

const transactions: CellValue[][] = [
  [1101, "1952-04-03", "Pacific Rope & Canvas", 1240.5, "Supplies", 115, "INV-4471"],
  [1102, "1952-04-08", "Ocean Crest Supply", 2950.0, "Marine Hardware", 107, null],
  [1110, "1952-04-11", "Bayport Telephone Co.", 86.2, "Utilities", 115, "INV-4502"],
  [1114, "1952-04-15", "Harbor Electric & Light", 214.75, "Utilities", 115, "INV-4519"],
  [1119, "1952-04-18", "Dockside Fuel Co.", 3920.0, "Fuel", 107, "INV-4533"],
  [1123, "1952-04-22", "Kessler Marine Insurance", 5600.0, "Insurance", 101, "INV-4540"],
  [1131, "1952-04-29", "Ocean Crest Supply", 3100.0, "Marine Hardware", 107, null],
  [1135, "1952-05-02", "Pacific Rope & Canvas", 980.0, "Supplies", 115, "INV-4581"],
  [1140, "1952-05-06", "Larsen Printing", 145.0, "Office", 109, null],
  [1146, "1952-05-09", "Dockside Fuel Co.", 4105.0, "Fuel", 107, "INV-4602"],
  [1152, "1952-05-12", "Bayport Telephone Co.", 91.4, "Utilities", 115, "INV-4611"],
  [1164, "1952-05-13", "Ocean Crest Supply", 3400.0, "Marine Hardware", 107, null],
  [1168, "1952-05-16", "Harbor Electric & Light", 209.1, "Utilities", 115, "INV-4630"],
  [1171, "1952-05-20", "Coastal Engine Works", 1875.0, "Repairs", 101, "INV-4644"],
  [1177, "1952-05-23", "Seaboard Office Supply", 312.65, "Office", 109, "INV-4651"],
  [1188, "1952-05-27", "Ocean Crest Supply", 2750.0, "Marine Hardware", 107, null],
  [1192, "1952-05-30", "Pacific Rope & Canvas", 1475.0, "Supplies", 115, "INV-4673"],
  [1196, "1952-06-03", "Dockside Fuel Co.", 3880.0, "Fuel", 107, "INV-4688"],
  [1203, "1952-06-06", "Ocean Crest Supply", 3600.0, "Marine Hardware", 107, null],
  [1207, "1952-06-09", "Harbor Electric & Light", 221.3, "Utilities", 115, "INV-4702"],
  [1211, "1952-06-10", "Bayport Telephone Co.", 88.95, "Utilities", 115, "INV-4709"],
  [1215, "1952-06-11", "Coastal Engine Works", 2300.0, "Repairs", 101, "INV-4715"],
  [1219, "1952-06-12", "Ocean Crest Supply", 2600.0, "Marine Hardware", 107, null],
  [1222, "1952-06-13", "Seaboard Office Supply", 127.4, "Office", 109, "INV-4724"],
  [1226, "1952-06-13", "Petty Cash", 50.0, "Petty Cash", 115, "PC-0613"],
  [1230, "1952-06-13", "Kessler Marine Insurance", 5600.0, "Insurance", 101, "INV-4731"],
];

export const TABLES: TableDef[] = [
  {
    name: "persons",
    label: "Personnel Index",
    description:
      "Everyone at Whitmore & Crane connected to the fourth floor. records_access shows who holds a Records Room door badge.",
    columns: [
      { name: "person_id", type: "INTEGER", key: "PK", note: "Badge / personnel number" },
      { name: "full_name", type: "TEXT" },
      { name: "occupation", type: "TEXT" },
      { name: "department", type: "TEXT" },
      { name: "records_access", type: "TEXT", note: "'YES' if badge opens the Records Room" },
      { name: "hire_date", type: "TEXT", note: "YYYY-MM-DD" },
    ],
    rows: persons,
  },
  {
    name: "access_logs",
    label: "Door Register (Badge Clock)",
    description:
      "Every punch of the building's badge clocks, 13–15 June 1952. Doors log IN and OUT; the watchman's station on four logs CHECK on each round.",
    columns: [
      { name: "log_id", type: "INTEGER", key: "PK" },
      { name: "person_id", type: "INTEGER", key: "FK", references: "persons.person_id" },
      { name: "location", type: "TEXT", note: "MAIN LOBBY, SERVICE ENTRANCE, RECORDS ROOM, BREAK ROOM, FOURTH FLOOR" },
      { name: "direction", type: "TEXT", note: "IN, OUT or CHECK" },
      { name: "timestamp", type: "TEXT", note: "'YYYY-MM-DD HH:MM:SS'" },
    ],
    rows: access_logs,
  },
  {
    name: "witness_statements",
    label: "Witness Statements",
    description:
      "Signed statements taken on 15 June. claimed_from / claimed_to record where each person says they were, and when.",
    columns: [
      { name: "statement_id", type: "TEXT", key: "PK" },
      { name: "person_id", type: "INTEGER", key: "FK", references: "persons.person_id" },
      { name: "taken_at", type: "TEXT" },
      { name: "claimed_location", type: "TEXT" },
      { name: "claimed_from", type: "TEXT", note: "'YYYY-MM-DD HH:MM:SS'" },
      { name: "claimed_to", type: "TEXT", note: "'YYYY-MM-DD HH:MM:SS'" },
      { name: "statement", type: "TEXT" },
    ],
    rows: witness_statements,
  },
  {
    name: "transactions",
    label: "Disbursement Journal",
    description:
      "Carbon copies of every company payment, April to June 1952. authorized_by is the person who signed the voucher.",
    columns: [
      { name: "txn_id", type: "INTEGER", key: "PK" },
      { name: "txn_date", type: "TEXT", note: "YYYY-MM-DD" },
      { name: "payee", type: "TEXT" },
      { name: "amount", type: "REAL", note: "US dollars" },
      { name: "category", type: "TEXT" },
      { name: "authorized_by", type: "INTEGER", key: "FK", references: "persons.person_id" },
      { name: "invoice_ref", type: "TEXT", note: "NULL when no invoice is on file" },
    ],
    rows: transactions,
  },
];
