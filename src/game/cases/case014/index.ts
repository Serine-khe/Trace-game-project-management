import type { CaseDefinition } from "@/game/types";
import { TABLES } from "./tables";

export const CASE_014: CaseDefinition = {
  id: "case-014",
  number: "52-014",
  title: "The Missing Ledger",

  briefing: {
    caseNo: "52-014",
    title: "The Missing Ledger",
    incidentDate: "Saturday, 14 June 1952 (evening)",
    reported: "Sunday, 15 June 1952, 11:20 a.m.",
    location: "Whitmore & Crane Shipping Co., Harbor Building, 4th floor Records Room, 1100 Front Street, Bayport",
    department: "Bayport Police Department · Detective Bureau · Fraud & Forgery Detail",
    supervisor: "Lt. H. Calder",
    summary: [
      "At about 10:05 a.m. on Sunday, 15 June, Mrs. Edith Marlowe, senior bookkeeper at Whitmore & Crane Shipping Co., found that a bound accounts ledger (green cloth, marked “PRIVATE · Q2 1952”) was missing from the bottom drawer of Cabinet 4 in the company's fourth-floor Records Room.",
      "Mrs. Marlowe says she locked the ledger in that drawer at about 8:10 p.m. the evening before. The drawer was found standing open. The lock is undamaged and there are no signs of forced entry.",
      "The ledger was due to be presented on Monday, 16 June, at an internal review of vendor payments called by the company president, Mr. Charles Whitmore.",
      "Three employees with Records Room clearance worked late that Saturday. The building's badge-clock register, the signed witness statements and the company disbursement journal have been transcribed into the Department records system on your terminal.",
    ],
    initialEvidence: [
      "Door register (badge clock), 13–15 June · table access_logs",
      "Signed witness statements, taken 15 June · table witness_statements",
      "Disbursement journal, April–June 1952 · table transactions",
      "Personnel index · table persons",
      "Scene photographs and the patrolman's report (on your desk)",
      "Memorandum from E. Marlowe to C. Whitmore, 13 June (on your desk)",
    ],
    personsOfInterest: [
      { personId: 103, note: "Kept the ledger. Reported it missing." },
      { personId: 107, note: "Signs most vendor payments." },
      { personId: 112, note: "Works in the Records Room daily." },
      { personId: 118, note: "Cleans the fourth floor at night." },
    ],
    objective:
      "Establish who removed the ledger from Cabinet 4, when it was taken, and which records prove it. File your report to the District Attorney through your notebook.",
    grants: ["ledger_locked"],
  },

  tables: TABLES,

  persons: [
    {
      id: 101, name: "Charles Whitmore", occupation: "President", department: "Executive", age: 61,
      records: "No record.",
      known: [
        "Founded the firm with the late A. J. Crane in 1931.",
        "Called the Monday review of vendor payments after Mrs. Marlowe raised concerns.",
        "Holds one of three keys to Cabinet 4.",
      ],
      portrait: { hair: "bald", tone: 0.82, glasses: true, mustache: true },
    },
    {
      id: 103, name: "Edith Marlowe", occupation: "Senior Bookkeeper", department: "Accounting", age: 47,
      records: "No record.",
      known: [
        "Fourteen years with the firm; kept the private quarterly ledger.",
        "Wrote to Mr. Whitmore on 13 June about unexplained vendor payments.",
        "Holds one of three keys to Cabinet 4.",
      ],
      portrait: { hair: "wave", tone: 0.86, glasses: true },
    },
    {
      id: 107, name: "Victor Hale", occupation: "Assistant Comptroller", department: "Accounting", age: 38,
      records: "No record. Navy supply officer, 1942–45.",
      known: [
        "Signs vendor payment vouchers for the Accounting department.",
        "Lives at 44 Larkin Avenue with his wife. Drives a '49 Buick.",
        "Holds one of three keys to Cabinet 4.",
      ],
      portrait: { hair: "slick", tone: 0.8, mustache: true },
    },
    {
      id: 109, name: "June Ashby", occupation: "Executive Secretary", department: "Executive", age: 29,
      records: "No record.",
      known: ["Keeps Mr. Whitmore's calendar and correspondence.", "No Records Room badge."],
      portrait: { hair: "bob", tone: 0.88 },
    },
    {
      id: 112, name: "Raymond Doyle", occupation: "Records Clerk", department: "Records", age: 26,
      records: "Drunk and disorderly, 1950. Fined $10.",
      known: [
        "Files manifests and correspondence in the Records Room most days.",
        "Known to follow the Bayport Seals on the radio.",
        "Badge opens the Records Room; no key to the cabinets.",
      ],
      portrait: { hair: "short", tone: 0.84 },
    },
    {
      id: 115, name: "Harold Finch", occupation: "Cashier", department: "Accounting", age: 52,
      records: "No record.",
      known: ["Handles utilities, supplies and petty cash.", "No Records Room badge."],
      portrait: { hair: "short", tone: 0.78, glasses: true },
    },
    {
      id: 118, name: "Louis Barnes", occupation: "Custodian", department: "Building Services", age: 57,
      records: "No record.",
      known: [
        "Night custodian for twelve years; uses the alley service entrance.",
        "Master door badge for cleaning. Carries no cabinet keys.",
      ],
      portrait: { hair: "cap", tone: 0.7, hat: true },
    },
    {
      id: 120, name: "Gus Ferrante", occupation: "Night Watchman", department: "Building Services", age: 64,
      records: "No record. Retired patrolman, BPD 1914–1947.",
      known: [
        "Sits at the lobby desk and walks a round of the fourth floor every half hour to hour.",
        "Cannot see the alley service entrance from the lobby desk.",
      ],
      portrait: { hair: "cap", tone: 0.76, hat: true, mustache: true },
    },
    {
      id: 125, name: "Tommy Reyes", occupation: "Messenger", department: "Mail Room", age: 17,
      records: "No record.",
      known: ["Runs mail and parcels between floors. Half day on Saturdays."],
      portrait: { hair: "short", tone: 0.74 },
    },
  ],

  documents: [
    {
      id: "memo",
      kind: "memo",
      deskLabel: "Memorandum",
      title: "Memorandum · Vendor irregularities",
      header: "WHITMORE & CRANE SHIPPING CO. · INTER-OFFICE MEMORANDUM",
      meta: [
        { label: "TO", value: "Mr. C. Whitmore, President" },
        { label: "FROM", value: "E. Marlowe, Senior Bookkeeper" },
        { label: "DATE", value: "June 13, 1952" },
        { label: "RE", value: "Ocean Crest Supply" },
      ],
      body: [
        "In reconciling the second-quarter accounts I find a series of payments to a vendor called Ocean Crest Supply, booked as marine hardware. I can find no delivery receipts, no purchase orders and no invoices on file for any of them, and nobody in the warehouse remembers the name.",
        "I have marked the entries in the private ledger and would prefer to go through them with you in person rather than put more in writing. I will keep the ledger locked in Cabinet 4 until Monday.",
      ],
      signature: "E. M.",
      grants: ["edith_flag"],
    },
    {
      id: "report",
      kind: "report",
      deskLabel: "Patrol report",
      title: "Patrolman's report · Harbor Building",
      header: "BAYPORT POLICE DEPARTMENT · PATROL DIVISION · INCIDENT REPORT",
      meta: [
        { label: "OFFICER", value: "Ptl. S. Kowalski, #2213" },
        { label: "DATE", value: "June 15, 1952 · 11:40 a.m." },
        { label: "PLACE", value: "1100 Front St., 4th floor, Records Room" },
      ],
      body: [
        "Responded to a call from Mr. C. Whitmore. Found the bottom drawer of steel filing Cabinet 4 open and empty. The lock is undamaged and there are no tool marks. In my opinion the drawer was opened with a key.",
        "Per Mr. Whitmore there are three keys to Cabinet 4, held by himself, Mrs. E. Marlowe and Mr. V. Hale. All three keys were produced on request. The room door is on the badge clock; the clerk's badge opens the door but not the cabinets.",
        "The building has two street doors: the front lobby, watched by the night man, and an alley service entrance used by the custodian. Both have badge clocks. Register transcribed and forwarded to the Detective Bureau.",
      ],
      signature: "S. Kowalski",
      stamp: "RECEIVED · DET. BUREAU · JUN 16 1952",
      grants: ["cabinet_keys"],
    },
    {
      id: "message",
      kind: "message",
      deskLabel: "Phone message",
      title: "Telephone message",
      header: "WHILE YOU WERE OUT",
      meta: [
        { label: "FOR", value: "Detective" },
        { label: "FROM", value: "Sgt. Brennan, records" },
        { label: "TIME", value: "Mon. 8:15 a.m." },
      ],
      body: [
        "Register, statements and the firm's payment journal are all typed into the machine now. Use the SQL terminal, it beats leafing through carbons.",
        "Captain wants this one quiet. Whitmore's board meets Thursday. Ring me on the desk phone if you get stuck.",
      ],
      signature: "W. B.",
    },
  ],

  photos: [
    {
      id: "photo-cabinet",
      title: "Cabinet 4, Records Room",
      scene: "cabinet",
      caption: "Steel filing cabinet No. 4, bottom drawer open, as found 15 June. The lock is intact.",
      back: "Bottom drawer. Lock not forced. Who has the keys?",
    },
    {
      id: "photo-door",
      title: "Alley service entrance",
      scene: "door",
      caption: "The service door on Alder Alley, with its own badge clock. It can't be seen from the lobby watch desk.",
      back: "Alley door. Custodian uses it nightly. Night man can't see it.",
    },
    {
      id: "photo-building",
      title: "Harbor Building, 1100 Front St.",
      scene: "building",
      caption: "Harbor Building at night. Whitmore & Crane occupy the second and fourth floors.",
      back: "Records Room is the corner window on four.",
    },
  ],

  locations: [
    { id: "lobby", registerName: "MAIN LOBBY", name: "Main Lobby", floor: "Ground floor", description: "The front entrance on Front Street. The night watchman's desk faces this door. Its badge clock logs IN and OUT." },
    { id: "service", registerName: "SERVICE ENTRANCE", name: "Service Entrance", floor: "Ground floor", description: "A steel door onto Alder Alley, used by the custodian and for deliveries. It has its own badge clock and can't be seen from the lobby." },
    { id: "break", registerName: "BREAK ROOM", name: "Break Room", floor: "Second floor", description: "Staff room with a coffee urn and a radio. Its badge clock logs IN and OUT." },
    { id: "records", registerName: "RECORDS ROOM", name: "Records Room", floor: "Fourth floor", description: "Steel filing cabinets 1–6. Cabinet 4 holds Accounting's private books. The badge door logs IN and OUT, but the cabinets need a key." },
    { id: "fourth", registerName: "FOURTH FLOOR", name: "Watch Station, Fourth Floor", floor: "Fourth floor", description: "A watchman's clock key station. Each round is punched as a CHECK." },
    { id: "accounting", registerName: null, name: "Accounting Office", floor: "Fourth floor", description: "Offices of the comptroller, the bookkeeper and the cashier. Not on the badge clock." },
  ],

  clues: [
    { id: "ledger_locked", category: "context", title: "Ledger locked away at ~8:10 p.m.", detail: "Mrs. Marlowe says she locked the ledger in the bottom drawer of Cabinet 4 at about 8:10 p.m. on Saturday." },
    { id: "edith_flag", category: "motive", title: "Marlowe flagged Ocean Crest Supply", detail: "Her memo of 13 June says the Ocean Crest payments have no receipts, orders or invoices, and that her notes are in the ledger." },
    { id: "cabinet_keys", category: "context", title: "Cabinet opened with a key", detail: "No forced entry. Only Whitmore, Marlowe and Hale hold keys to Cabinet 4." },
    { id: "hale_statement", category: "context", title: "Hale: “Never set foot in the building again”", detail: "Hale claims he left at 7:30 p.m., went home, and did not return that night (statement S-02)." },
    { id: "doyle_statement", category: "context", title: "Doyle says he left at 9:30 p.m.", detail: "Doyle claims he filed in the Records Room until 9:15 p.m., found Cabinet 4 locked, and left at 9:30 p.m. (S-03)." },
    { id: "ferrante_drawer", category: "opportunity", title: "Watchman heard a drawer at ~10 p.m.", detail: "On his ten o'clock round Ferrante saw light under the Records Room door and heard a drawer slam, while Doyle was in the break room (S-05)." },
    { id: "barnes_drawer_open", category: "context", title: "Drawer already open at ~10:30 p.m.", detail: "The custodian found Cabinet 4's bottom drawer open and empty when he cleaned. He carries no cabinet key (S-04)." },
    { id: "ashby_audit", category: "motive", title: "Hale kept asking about the review", detail: "June Ashby says Hale asked twice whether Monday's review was on, and whether Marlowe would bring her books (S-06)." },
    { id: "hale_records_entry", category: "opportunity", title: "Hale in the Records Room, 9:49–10:03 p.m.", detail: "The door register logs Victor Hale (107) IN the Records Room at 21:49:12 and OUT at 22:03:57 on 14 June." },
    { id: "hale_service_entry", category: "opportunity", title: "Hale came back through the alley door", detail: "Hale's badge logs IN at the Service Entrance at 21:41 and OUT at 22:09, a door the lobby watchman cannot see." },
    { id: "hale_lied", category: "contradiction", title: "Hale's statement contradicts the register", detail: "Hale swore he never returned after 7:30 p.m., but the door register has his badge back inside the building that same evening." },
    { id: "doyle_left_late", category: "context", title: "Doyle left the building at 10:18 p.m.", detail: "The register shows Doyle leaving through the main lobby at 22:18:45." },
    { id: "doyle_lied", category: "contradiction", title: "Doyle lied about when he left", detail: "Doyle claimed he left at 9:30 p.m., but the register has him exiting the lobby at 22:18, about 48 minutes later." },
    { id: "doyle_break_room", category: "alibi", title: "Doyle in the break room from 9:20 p.m.", detail: "The register logs Doyle IN the second-floor break room at 21:20 and OUT at 22:12, matching the watchman's account." },
    { id: "marlowe_left", category: "alibi", title: "Marlowe left at 8:26 p.m.", detail: "Marlowe's badge logs OUT of the Records Room at 20:13 and OUT of the lobby at 20:26. No further punches that night." },
    { id: "barnes_entry", category: "context", title: "Custodian entered the room at 10:31 p.m.", detail: "Barnes logs IN to the Records Room at 22:31, his usual hour, after Hale had left." },
    { id: "ocean_crest_hale", category: "motive", title: "Hale signed the Ocean Crest payments", detail: "Every payment to Ocean Crest Supply in the journal was authorized by Victor Hale (107)." },
    { id: "ocean_crest_total", category: "motive", title: "Ocean Crest: 6 payments, $18,400", detail: "Hale authorized six payments to Ocean Crest Supply between April and June, totalling $18,400.00." },
    { id: "ocean_crest_no_invoice", category: "motive", title: "No invoices for Ocean Crest", detail: "None of the Ocean Crest Supply payments has an invoice on file (invoice_ref is NULL)." },
  ],

  statementGrants: {
    "S-01": ["ledger_locked", "edith_flag"],
    "S-02": ["hale_statement"],
    "S-03": ["doyle_statement"],
    "S-04": ["barnes_drawer_open"],
    "S-05": ["ferrante_drawer"],
    "S-06": ["ashby_audit"],
    "S-07": [],
  },

  hints: [
    {
      title: "Start with the door",
      text: "Mrs. Marlowe locked the ledger away around ten past eight. Pull the register entries for the RECORDS ROOM that evening, after 20:00, and see who walked in.",
      sql: "SELECT person_id, direction, timestamp\nFROM access_logs\nWHERE location = 'RECORDS ROOM'\n  AND timestamp BETWEEN '1952-06-14 20:00:00' AND '1952-06-14 23:59:59';",
    },
    {
      title: "Put names to numbers",
      text: "The register only gives you badge numbers. JOIN access_logs to persons on person_id and you'll have a name next to every punch.",
    },
    {
      title: "Check their stories",
      text: "Line the clock up against what people told us. witness_statements has claimed_from and claimed_to for every witness. Somebody's story doesn't fit the clock, and the alley door is worth a look.",
    },
    {
      title: "Follow the money",
      text: "A man doesn't steal a ledger for the paper. Marlowe flagged payments to Ocean Crest Supply. Who authorized them, how many were there, and how much? GROUP BY and SUM will tell you.",
    },
    {
      title: "The whole evening",
      text: "If you're still lost, run this and read it top to bottom like a timeline:",
      sql: "SELECT p.full_name, a.location, a.direction, a.timestamp\nFROM access_logs AS a\nJOIN persons AS p ON p.person_id = a.person_id\nWHERE a.timestamp BETWEEN '1952-06-14 20:00:00' AND '1952-06-14 23:00:00'\nORDER BY a.timestamp;",
    },
  ],

  conclusion: {
    question: "When was the ledger taken from Cabinet 4?",
    windows: [
      { id: "w1", label: "Between 8:04 and 8:13 p.m." },
      { id: "w2", label: "Between 8:41 and 9:16 p.m." },
      { id: "w3", label: "Between 9:49 and 10:03 p.m." },
      { id: "w4", label: "Between 10:31 and 10:44 p.m." },
    ],
  },
};
