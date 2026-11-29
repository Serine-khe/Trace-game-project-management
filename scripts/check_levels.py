"""Seed data for TRACE levels 1-6, with every solving query checked in SQLite.

Run:  python scripts/check_levels.py
Each level builds its own in-memory database, runs the queries a player needs,
and checks the answer. The same rows go into src/game/cases/levelN/tables.ts
and into the SQL Query Service seed files.
"""
import sqlite3

FAILS = []


def check(level, label, db, sql, expected):
    rows = db.execute(sql).fetchall()
    ok = rows == expected
    print(f"  [{'OK' if ok else 'FAIL'}] {label}")
    if not ok:
        FAILS.append(f"L{level} {label}")
        print("     got:     ", rows)
        print("     expected:", expected)


def build(schema, data):
    db = sqlite3.connect(":memory:")
    db.executescript(schema)
    for table, rows in data.items():
        marks = ",".join("?" * len(rows[0]))
        db.executemany(f"INSERT INTO {table} VALUES ({marks})", rows)
    return db


def count_rows(db, tables):
    return {t: db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0] for t in tables}


# ---------------------------------------------------------------- LEVEL 1
# The Match Money. Oran, Friday 11 April 1986. 3 tables.
# New skill: comparing (<, >, <=, >=, BETWEEN) with AND. Small extra: ORDER BY.
# No JOIN or GROUP BY yet: names are written in every table.
L1_SCHEMA = """
CREATE TABLE club_staff (staff_id INTEGER PRIMARY KEY, name TEXT, job TEXT);
CREATE TABLE office_visits (visit_id INTEGER PRIMARY KEY, name TEXT, went_in TEXT, came_out TEXT);
CREATE TABLE loans (loan_id INTEGER PRIMARY KEY, name TEXT, lender TEXT, amount INTEGER, pay_back_on TEXT);
"""
L1 = {
    "club_staff": [
        (1, "Miloud A.", "Counts the money"),
        (2, "Abdelkader Z.", "Works in the club office"),
        (3, "Kheira M.", "Sells tickets"),
        (4, "Houari B.", "Washes the team clothes"),
    ],
    "office_visits": [
        (1, "Kheira M.", "11:40", "11:55"),
        (2, "Abdelkader Z.", "12:30", "13:10"),
        (3, "Houari B.", "13:15", "13:20"),
        (4, "Miloud A.", "14:30", "15:50"),
        (5, "Houari B.", "16:05", "16:08"),
        (6, "Kheira M.", "16:20", "16:24"),
        (7, "Abdelkader Z.", "16:29", "16:36"),
        (8, "Miloud A.", "16:50", "16:55"),
    ],
    "loans": [
        (1, "Miloud A.", "Bank BEA", 8000, "1987-01-01"),
        (2, "Abdelkader Z.", "Shop Benali", 3500, "1986-05-15"),
        (3, "Abdelkader Z.", "Hadj Brahim", 40000, "1986-04-11"),
        (4, "Kheira M.", "The club", 5000, "1986-09-30"),
        (5, "Houari B.", "His brother", 2000, "1986-06-01"),
    ],
}


def level1():
    print("Level 1 · The Match Money")
    db = build(L1_SCHEMA, L1)
    check(1, "who went in while the box was there (BETWEEN, ORDER BY)", db,
          "SELECT name, went_in, came_out FROM office_visits "
          "WHERE went_in BETWEEN '15:50' AND '16:50' ORDER BY went_in",
          [("Houari B.", "16:05", "16:08"), ("Kheira M.", "16:20", "16:24"),
           ("Abdelkader Z.", "16:29", "16:36"), ("Miloud A.", "16:50", "16:55")])
    # Kheira saw the box at 16:20, so Houari (16:05) is out. The penalty was at 16:31.
    check(1, "who was in the office at the penalty (AND, <=, >=)", db,
          "SELECT name FROM office_visits WHERE went_in <= '16:31' AND came_out >= '16:31'",
          [("Abdelkader Z.",)])
    check(1, "biggest loans first (ORDER BY ... DESC)", db,
          "SELECT name, lender, amount FROM loans ORDER BY amount DESC",
          [("Abdelkader Z.", "Hadj Brahim", 40000), ("Miloud A.", "Bank BEA", 8000), ("Kheira M.", "The club", 5000),
           ("Abdelkader Z.", "Shop Benali", 3500), ("Houari B.", "His brother", 2000)])
    check(1, "which loan must be paid today (WHERE =)", db,
          "SELECT name, lender, amount FROM loans WHERE pay_back_on = '1986-04-11'",
          [("Abdelkader Z.", "Hadj Brahim", 40000)])
    return db


# ---------------------------------------------------------------- LEVEL 2
# The Ghost of Dar El Yasmine. Casbah, 16-24 June 1986. 3 tables.
# New skill: a first JOIN, of two tables. Small extra: LIKE.
# The door is written in key_book; subqueries wait until level 5.
L2_SCHEMA = """
CREATE TABLE house_people (person_id INTEGER PRIMARY KEY, name TEXT, job TEXT);
CREATE TABLE key_book (line INTEGER PRIMARY KEY, door TEXT, person_id INTEGER REFERENCES house_people, night TEXT, taken_at TEXT, given_back TEXT);
CREATE TABLE guard_notes (note_id INTEGER PRIMARY KEY, night TEXT, time TEXT, heard TEXT);
"""
L2 = {
    "house_people": [
        (1, "Mourad S.", "Architect, lives in Médéa"),
        (2, "Farid H.", "Cousin of the owner"),
        (3, "Nassim B.", "Wants to buy the house"),
        (4, "Tahar L.", "Night guard"),
    ],
    "key_book": [
        (1, "WORK ROOM", 2, "1986-06-16", "21:00", "07:30"),
        (2, "ROOF", 1, "1986-06-16", "22:40", "23:30"),
        (3, "WORK ROOM", 2, "1986-06-18", "21:10", "07:20"),
        (4, "ROOF", 1, "1986-06-18", "23:05", "23:50"),
        (5, "FRONT DOOR", 3, "1986-06-19", "09:00", "09:40"),
        (6, "WORK ROOM", 2, "1986-06-21", "20:55", "07:10"),
        (7, "ROOF", 1, "1986-06-21", "22:50", "23:35"),
        (8, "CELLAR", 4, "1986-06-22", "20:00", "20:20"),
        (9, "FRONT DOOR", 4, "1986-06-24", "19:00", "07:00"),
        (10, "ROOF", 1, "1986-06-24", "22:25", "00:10"),
    ],
    "guard_notes": [
        (1, "1986-06-16", "23:10", "footsteps on the roof"),
        (2, "1986-06-17", "01:00", "a cat on the stairs"),
        (3, "1986-06-18", "23:20", "footsteps again: eleven steps, a stop, three steps"),
        (4, "1986-06-20", "22:00", "only the wind"),
        (5, "1986-06-21", "23:15", "the same footsteps"),
        (6, "1986-06-24", "23:30", "a neighbour says: hammer noise"),
    ],
}


def level2():
    print("Level 2 · The Ghost of Dar El Yasmine")
    db = build(L2_SCHEMA, L2)
    check(2, "ghost nights (LIKE)", db,
          "SELECT night, time FROM guard_notes WHERE heard LIKE '%steps%'",
          [("1986-06-16", "23:10"), ("1986-06-18", "23:20"), ("1986-06-21", "23:15")])
    # The roof key was out on every ghost night (and on 24 June): compare the two lists by eye.
    check(2, "who took the roof key (JOIN of two tables)", db,
          "SELECT name, night, taken_at, given_back FROM key_book "
          "JOIN house_people ON house_people.person_id = key_book.person_id "
          "WHERE door = 'ROOF' ORDER BY night",
          [("Mourad S.", "1986-06-16", "22:40", "23:30"), ("Mourad S.", "1986-06-18", "23:05", "23:50"),
           ("Mourad S.", "1986-06-21", "22:50", "23:35"), ("Mourad S.", "1986-06-24", "22:25", "00:10")])
    check(2, "Farid is a wrong track: not there on 24 June (0 rows)", db,
          "SELECT * FROM key_book WHERE person_id = 2 AND night = '1986-06-24'",
          [])
    return db


# ---------------------------------------------------------------- LEVEL 3
# The Jewels of Ath Yenni. Tizi Ouzou, Thursday 11 September 1986. 5 tables.
# New skill: COUNT, SUM, GROUP BY. Recap: JOIN, comparing.
L3_SCHEMA = """
CREATE TABLE shop_people (person_id INTEGER PRIMARY KEY, name TEXT, job TEXT);
CREATE TABLE safe_room (entry_id INTEGER PRIMARY KEY, person_id INTEGER REFERENCES shop_people, went_in TEXT, came_out TEXT);
CREATE TABLE stolen_jewels (code TEXT PRIMARY KEY, name TEXT, price INTEGER);
CREATE TABLE algiers_sales (sale_id INTEGER PRIMARY KEY, code TEXT REFERENCES stolen_jewels, sale_date TEXT, signed TEXT);
CREATE TABLE days_off (off_id INTEGER PRIMARY KEY, person_id INTEGER REFERENCES shop_people, day TEXT);
"""
L3 = {
    "shop_people": [
        (1, "Mokrane S.", "The boss"),
        (2, "Lyes S.", "Son of the boss"),
        (3, "Ourida H.", "Does the accounts"),
        (4, "Belkacem B.", "Repairs locks"),
        (5, "Arezki O.", "Makes jewels"),
    ],
    "safe_room": [
        (1, 1, "08:30", "08:45"),
        (2, 3, "09:10", "09:30"),
        (3, 2, "12:00", "12:10"),
        (4, 1, "17:55", "18:10"),
        (5, 2, "20:15", "20:37"),
        (6, 3, "21:12", "21:14"),
    ],
    "stolen_jewels": [
        ("TF-01", "crown", 32000), ("TF-02", "belt", 28000), ("TF-03", "necklace", 22000),
        ("TF-04", "brooch", 14000), ("TF-05", "bracelet", 12000), ("TF-06", "earrings", 9000),
        ("TF-07", "fibula", 7000), ("TF-08", "ring", 6000),
    ],
    "algiers_sales": [
        (1, "TF-03", "1986-03-18", "Arezki O."),
        (2, "TF-05", "1986-04-15", "Arezki O."),
        (3, "TF-01", "1986-05-20", "Arezki O."),
        (4, "TF-04", "1986-07-01", "Arezki O."),
        (5, "TF-02", "1986-08-12", "Arezki O."),
    ],
    "days_off": [
        (1, 2, "1986-03-18"), (2, 3, "1986-04-15"), (3, 2, "1986-04-15"), (4, 2, "1986-05-20"),
        (5, 3, "1986-06-10"), (6, 2, "1986-07-01"), (7, 1, "1986-07-22"), (8, 2, "1986-08-12"),
    ],
}


def level3():
    print("Level 3 · The Jewels of Ath Yenni")
    db = build(L3_SCHEMA, L3)
    check(3, "who was in the safe room in the evening", db,
          "SELECT name, went_in, came_out FROM safe_room JOIN shop_people ON shop_people.person_id = safe_room.person_id "
          "WHERE went_in > '18:10' ORDER BY went_in",
          [("Lyes S.", "20:15", "20:37"), ("Ourida H.", "21:12", "21:14")])
    check(3, "stolen jewels already sold (JOIN)", db,
          "SELECT stolen_jewels.name, sale_date FROM stolen_jewels JOIN algiers_sales ON algiers_sales.code = stolen_jewels.code ORDER BY sale_date",
          [("necklace", "1986-03-18"), ("bracelet", "1986-04-15"), ("crown", "1986-05-20"),
           ("brooch", "1986-07-01"), ("belt", "1986-08-12")])
    check(3, "how many and how much (COUNT, SUM)", db,
          "SELECT COUNT(*), SUM(price) FROM stolen_jewels JOIN algiers_sales ON algiers_sales.code = stolen_jewels.code",
          [(5, 108000)])
    check(3, "who was off on sale days (GROUP BY)", db,
          "SELECT person_id, COUNT(*) FROM days_off JOIN algiers_sales ON algiers_sales.sale_date = days_off.day GROUP BY person_id",
          [(2, 5), (3, 1)])
    check(3, "Belkacem never went in", db,
          "SELECT COUNT(*) FROM safe_room WHERE person_id = 4", [(0,)])
    return db


# ---------------------------------------------------------------- LEVEL 4
# Table 9. Port of Annaba, Tuesday 4 November 1986. 5 tables.
# New skill: NULL (IS NULL). Small extras: LIMIT, joins on text columns (car, address).
# Recap: JOIN, GROUP BY with SUM.
L4_SCHEMA = """
CREATE TABLE contacts (person_id INTEGER PRIMARY KEY, name TEXT, job TEXT, address TEXT, account TEXT);
CREATE TABLE port_gate (gate_id INTEGER PRIMARY KEY, car TEXT, time_in TEXT, time_out TEXT);
CREATE TABLE taxi_calls (car TEXT PRIMARY KEY, called_from TEXT, driver TEXT);
CREATE TABLE office_phone (call_id INTEGER PRIMARY KEY, from_phone TEXT, to_phone TEXT, time TEXT, answered TEXT);
CREATE TABLE company_payments (pay_id INTEGER PRIMARY KEY, account TEXT, amount INTEGER, signed_by TEXT, receipt TEXT);
"""
L4 = {
    "contacts": [
        (1, "Kamel H.", "His brother", "HOTEL ROOM 214", "ACC-12"),
        (2, "Samia G.", "Secretary", "HOTEL ROOM 215", "ACC-31"),
        (3, "Leïla H.", "His wife, does the accounts", "VILLA HADDAD", "ACC-77"),
        (4, "Toufik S.", "Lost his job at the port", "RUE GAMBETTA", "ACC-50"),
    ],
    "port_gate": [
        (1, "TRUCK 08", "19:30", "19:45"),
        (2, "TAXI 17", "20:58", "21:14"),
        (3, "TAXI 41", "21:54", "22:13"),
    ],
    "taxi_calls": [("TAXI 17", "VILLA HADDAD", "Ali"), ("TAXI 41", "HOTEL ROOM 214", "Mustapha")],
    "office_phone": [
        (1, "OFFICE", "BANK", "14:10", "YES"),
        (2, "OFFICE", "BANK", "15:20", "YES"),
        (3, "BANK", "OFFICE", "16:05", "YES"),
        (4, "OFFICE", "PORT", "17:30", "YES"),
        (5, "OFFICE", "HOUSE", "20:40", "YES"),
        (6, "HOUSE", "OFFICE", "22:16", "NO"),
        (7, "HOTEL", "OFFICE", "22:48", "NO"),
    ],
    "company_payments": [
        (1, "ACC-90", 45000, "Abdelhamid H.", "R-201"), (2, "ACC-77", 80000, "Kamel H.", None),
        (3, "ACC-91", 12000, "Abdelhamid H.", "R-202"), (4, "ACC-90", 30000, "Kamel H.", "R-203"),
        (5, "ACC-77", 52000, "Kamel H.", None), (6, "ACC-92", 8000, "Abdelhamid H.", "R-204"),
        (7, "ACC-91", 15000, "Kamel H.", "R-205"), (8, "ACC-50", 6000, "Abdelhamid H.", None),
        (9, "ACC-77", 70000, "Kamel H.", None), (10, "ACC-93", 22000, "Abdelhamid H.", "R-206"),
        (11, "ACC-90", 40000, "Abdelhamid H.", "R-207"), (12, "ACC-92", 9500, "Kamel H.", "R-208"),
        (13, "ACC-77", 48000, "Kamel H.", None), (14, "ACC-93", 18000, "Abdelhamid H.", "R-209"),
        (15, "ACC-91", 11000, "Kamel H.", "R-210"), (16, "ACC-90", 52000, "Abdelhamid H.", "R-211"),
        (17, "ACC-77", 62000, "Kamel H.", None), (18, "ACC-92", 7000, "Abdelhamid H.", "R-212"),
        (19, "ACC-93", 26000, "Kamel H.", "R-213"), (20, "ACC-90", 35000, "Abdelhamid H.", "R-214"),
    ],
}


def level4():
    print("Level 4 · Table 9")
    db = build(L4_SCHEMA, L4)
    check(4, "wrong track: cars at the port around 22:00", db,
          "SELECT car FROM port_gate WHERE time_out > '21:52' AND time_in < '22:16'", [("TAXI 41",)])
    check(4, "the surprise: no call at 21:52", db,
          "SELECT to_phone, time FROM office_phone WHERE from_phone = 'OFFICE' ORDER BY time DESC LIMIT 1",
          [("HOUSE", "20:40")])
    check(4, "who came to the port (joins on text)", db,
          "SELECT name, time_in, time_out FROM port_gate JOIN taxi_calls ON taxi_calls.car = port_gate.car "
          "JOIN contacts ON contacts.address = taxi_calls.called_from ORDER BY time_in",
          [("Leïla H.", "20:58", "21:14"), ("Kamel H.", "21:54", "22:13")])
    check(4, "payments with no receipt (NULL, GROUP BY)", db,
          "SELECT account, COUNT(*), SUM(amount) FROM company_payments WHERE receipt IS NULL GROUP BY account ORDER BY SUM(amount) DESC",
          [("ACC-77", 5, 312000), ("ACC-50", 1, 6000)])
    check(4, "whose account is ACC-77", db,
          "SELECT name FROM contacts WHERE account = 'ACC-77'", [("Leïla H.",)])
    assert len(L4["company_payments"]) == 20
    return db


# ---------------------------------------------------------------- LEVEL 5
# The False List. Algiers, night of 13-14 December 1986. 4 tables.
# New skill: subqueries (IN / NOT IN, = (SELECT ...)). Small extra: <>.
# Also: gaps in numbers, full date-times.
L5_SCHEMA = """
CREATE TABLE people (person_id INTEGER PRIMARY KEY, name TEXT, job TEXT, home_phone TEXT);
CREATE TABLE entry_book (line_no INTEGER PRIMARY KEY, person_id INTEGER REFERENCES people, direction TEXT, at TEXT);
CREATE TABLE computer_log (session_id INTEGER PRIMARY KEY, computer INTEGER, code TEXT, start_at TEXT, end_at TEXT, note TEXT);
CREATE TABLE nassima_notes (note_id INTEGER PRIMARY KEY, list_name TEXT, photo_name TEXT);
"""
L5 = {
    "people": [
        (1, "Mahfoud R.", "Was in prison", "54 20 07"),
        (2, "Hafid Z.", "Uses computer 3, code OP2", "61 33 90"),
        (3, "Rabah F.", "Cleaner", "58 12 44"),
        (4, "Adel M.", "Worked at the Blida mill in 1983", "63 41 18"),
        (5, "Slimane M.", "Types the lists, keeps the codes", "63 41 18"),
        (6, "Nassima K.", "Journalist", "60 08 25"),
        (7, "Saïd G.", "Night guard", "57 70 31"),
    ],
    "entry_book": [
        (40, 6, "IN", "1986-12-13 08:30"), (41, 2, "IN", "1986-12-13 08:45"),
        (42, 5, "IN", "1986-12-13 09:00"), (43, 3, "IN", "1986-12-13 14:00"),
        (44, 5, "OUT", "1986-12-13 17:30"), (45, 2, "OUT", "1986-12-13 18:05"),
        (46, 7, "IN", "1986-12-13 19:00"), (47, 6, "OUT", "1986-12-13 19:15"),
        # 48 removed: Slimane IN 19:40
        (49, 6, "IN", "1986-12-13 19:55"), (50, 3, "OUT", "1986-12-13 22:40"),
        (51, 1, "IN", "1986-12-13 20:17"),  # written after 22:40: false
        # 52 removed: Slimane OUT
        (53, 1, "OUT", "1986-12-13 21:05"),  # false
        (54, 3, "IN", "1986-12-14 08:00"), (55, 2, "IN", "1986-12-14 08:40"),
    ],
    "computer_log": [
        (1, 3, "OP2", "1986-12-13 09:10", "1986-12-13 17:55", None),
        (2, 2, "OP4", "1986-12-13 10:00", "1986-12-13 12:00", None),
        (3, 1, "NK", "1986-12-13 20:00", "1986-12-13 22:20", "closed from computer 3"),
        (4, 3, "OP2", "1986-12-13 22:18", "1986-12-13 22:25", None),
        (5, 3, "OP2", "1986-12-13 23:41", "1986-12-13 23:58", None),
        (6, 3, "OP2", "1986-12-14 07:52", "1986-12-14 07:58", None),
    ],
    "nassima_notes": [
        (1, "Karim D.", "Karim D."), (2, "Mahfoud R.", "Adel M."),
        (3, "Yacine B.", "Yacine B."), (4, "Omar L.", "Omar L."),
    ],
}


def level5():
    print("Level 5 · The False List")
    db = build(L5_SCHEMA, L5)
    check(5, "the list has holes", db,
          "SELECT line_no FROM entry_book WHERE line_no + 1 NOT IN (SELECT line_no FROM entry_book) AND line_no < 55",
          [(47,), (51,)])
    check(5, "Mahfoud's lines come after 22:40", db,
          "SELECT line_no, at FROM entry_book WHERE person_id = 1 ORDER BY line_no",
          [(51, "1986-12-13 20:17"), (53, "1986-12-13 21:05")])
    check(5, "OP2 used after Hafid left (subquery)", db,
          "SELECT start_at FROM computer_log WHERE code = 'OP2' AND start_at > "
          "(SELECT at FROM entry_book WHERE person_id = 2 AND direction = 'OUT')",
          [("1986-12-13 22:18",), ("1986-12-13 23:41",), ("1986-12-14 07:52",)])
    check(5, "the two lists disagree (<>)", db,
          "SELECT list_name, photo_name FROM nassima_notes WHERE list_name <> photo_name",
          [("Mahfoud R.", "Adel M.")])
    check(5, "who has the number 63 41 18", db,
          "SELECT name FROM people WHERE home_phone = (SELECT home_phone FROM people WHERE name = 'Adel M.')",
          [("Adel M.",), ("Slimane M.",)])
    return db


# ---------------------------------------------------------------- LEVEL 6
# The Rhumel File. Banque du Rhumel (fictional), Constantine, Tuesday 23 December 1986. 6 tables,
# opened by badge: TRAINEE -> INSPECTOR -> DIRECTOR.
# New skill: permission errors and time windows (granted_at < read_at < revoked_at).
# Final exam: uses every earlier skill.
L6_SCHEMA = """
CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, name TEXT, job TEXT, user_name TEXT);
CREATE TABLE leave_requests (leave_id INTEGER PRIMARY KEY, emp_id INTEGER REFERENCES employees, first_day TEXT, last_day TEXT, place TEXT);
CREATE TABLE terminals (terminal TEXT PRIMARY KEY, room TEXT);
CREATE TABLE access_log (log_id INTEGER PRIMARY KEY, user_name TEXT, terminal TEXT REFERENCES terminals, action TEXT, file_id INTEGER, at TEXT);
CREATE TABLE permissions (perm_id INTEGER PRIMARY KEY, user_name TEXT, can_read TEXT, granted_by TEXT, granted_at TEXT, revoked_at TEXT);
CREATE TABLE loan_files (file_id INTEGER PRIMARY KEY, client TEXT, amount INTEGER, status TEXT, guarantor TEXT);
"""
BADGES = {
    "TRAINEE": ["employees", "leave_requests", "terminals"],
    "INSPECTOR": ["employees", "leave_requests", "terminals", "access_log", "permissions"],
    "DIRECTOR": ["employees", "leave_requests", "terminals", "access_log", "permissions", "loan_files"],
}
L6 = {
    "employees": [
        (1, "Bouzid T.", "Counter clerk", "BOUZID"),
        (2, "Rachid K.", "Deputy manager", "RACHID"),
        (3, "Yasmina A.", "Computer room chief", "YASMINA"),
        (4, "Hocine L.", "Night guard", None),
        (5, "Naïma B.", "Secretary of the manager", "NAIMA"),
    ],
    "leave_requests": [
        (1, 4, "1986-11-10", "1986-11-14", "Batna"),
        (2, 5, "1986-12-01", "1986-12-03", "Constantine"),
        (3, 1, "1986-12-20", "1986-12-27", "Biskra"),
        (4, 3, "1987-01-05", "1987-01-09", "Annaba"),
    ],
    "terminals": [
        ("T1", "COUNTER"), ("T2", "COUNTER"), ("T3", "COMPUTER ROOM"),
        ("T4", "DEPUTY MANAGER OFFICE"), ("T5", "MANAGER OFFICE"),
    ],
    "access_log": [
        (1, "NAIMA", "T5", "LOGIN", None, "1986-12-23 08:30"),
        (2, "YASMINA", "T3", "LOGIN", None, "1986-12-23 08:40"),
        (3, "RACHID", "T4", "LOGIN", None, "1986-12-23 09:00"),
        (4, "RACHID", "T4", "READ", 3, "1986-12-23 11:20"),
        (5, "NAIMA", "T5", "LOGOUT", None, "1986-12-23 17:00"),
        (6, "YASMINA", "T3", "LOGOUT", None, "1986-12-23 19:30"),
        (7, "RACHID", "T4", "LOGOUT", None, "1986-12-23 20:00"),
        (8, "BOUZID", "T4", "LOGIN", None, "1986-12-23 23:05"),
        (9, "BOUZID", "T4", "READ", 1, "1986-12-23 23:10"),
        (10, "BOUZID", "T4", "LOGOUT", None, "1986-12-23 23:20"),
    ],
    "permissions": [
        (1, "BOUZID", "accounts", "YASMINA", "1985-03-01 09:00", None),
        (2, "RACHID", "loan_files", "YASMINA", "1984-06-10 10:00", None),
        (3, "NAIMA", "letters", "YASMINA", "1985-09-15 09:00", None),
        (4, "YASMINA", "everything", "MANAGER", "1983-01-02 08:00", None),
        (5, "BOUZID", "loan_files", "RACHID", "1986-12-23 22:58", "1986-12-23 23:40"),
    ],
    "loan_files": [
        (1, "Hadj Benali, building company", 9500000, "SECRET", "none"),
        (2, "Bouchama bakery", 120000, "OPEN", "none"),
        (3, "Kaci Transport", 4200000, "WAITING", "Rachid K."),
        (4, "Ferhat textile", 800000, "OPEN", "none"),
    ],
}


def level6():
    print("Level 6 · The Rhumel File")
    db = build(L6_SCHEMA, L6)
    check(6, "TRAINEE: Bouzid was on leave on 23 Dec", db,
          "SELECT name, place FROM leave_requests JOIN employees ON employees.emp_id = leave_requests.emp_id "
          "WHERE '1986-12-23' BETWEEN first_day AND last_day",
          [("Bouzid T.", "Biskra")])
    check(6, "INSPECTOR: who gave Bouzid access to loan files", db,
          "SELECT granted_by, granted_at, revoked_at FROM permissions WHERE user_name = 'BOUZID' AND can_read = 'loan_files'",
          [("RACHID", "1986-12-23 22:58", "1986-12-23 23:40")])
    check(6, "INSPECTOR: the read fits the time window, from which room", db,
          "SELECT access_log.at, room FROM access_log JOIN terminals ON terminals.terminal = access_log.terminal "
          "JOIN permissions ON permissions.user_name = access_log.user_name AND permissions.can_read = 'loan_files' "
          "WHERE access_log.user_name = 'BOUZID' AND action = 'READ' "
          "AND access_log.at BETWEEN permissions.granted_at AND permissions.revoked_at",
          [("1986-12-23 23:10", "DEPUTY MANAGER OFFICE")])
    check(6, "DIRECTOR: why (guarantor of the rival)", db,
          "SELECT client, status FROM loan_files WHERE guarantor = 'Rachid K.'",
          [("Kaci Transport", "WAITING")])
    check(6, "DIRECTOR: which file was read at 23:10", db,
          "SELECT client FROM loan_files WHERE file_id = (SELECT file_id FROM access_log WHERE at = '1986-12-23 23:10')",
          [("Hadj Benali, building company",)])
    return db


if __name__ == "__main__":
    for fn, data in [(level1, L1), (level2, L2), (level3, L3), (level4, L4), (level5, L5), (level6, L6)]:
        db = fn()
        sizes = count_rows(db, data.keys())
        too_big = {t: n for t, n in sizes.items() if n > 22}
        print("    tables:", sizes)
        if too_big:
            FAILS.append(f"{fn.__name__} too many rows {too_big}")
    print()
    print("ALL OK" if not FAILS else "FAILED: " + ", ".join(FAILS))
