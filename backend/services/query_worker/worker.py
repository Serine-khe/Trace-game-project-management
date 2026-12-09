"""TRACE query worker.

Takes "run this SQL" jobs from RabbitMQ (queue trace.sql.jobs), checks the
query with SQLGlot (one read-only statement), runs it on the case's SQLite
database with a time limit, recognises clues, and replies on the job's
reply_to queue (RPC pattern). Several workers can share the queue.

Player SQL is untrusted input, so it runs here, away from the API and its
database: the worker has no access to user data at all.
"""
from __future__ import annotations

import json
import os
import signal
import sqlite3
import sys
import time

import pika
import sqlglot
from sqlglot import exp
from sqlglot.errors import ParseError

from trace_common import consul
from trace_common.cases import all_cases
from trace_common.rules import detect_clues

RABBITMQ_URL = os.environ.get("RABBITMQ_URL", "amqp://trace:trace@rabbitmq:5672/%2F")
JOBS_QUEUE = "trace.sql.jobs"
ROW_LIMIT = 500
TIME_LIMIT_S = 2.0

READ_ONLY_ROOTS = tuple(t for t in (getattr(exp, "Select", None), getattr(exp, "SetOperation", None), getattr(exp, "Union", None)) if t)
FORBIDDEN_NODES = tuple(
    t
    for t in (
        getattr(exp, n, None)
        for n in ("Insert", "Update", "Delete", "Drop", "Create", "Alter", "AlterTable", "Command", "Pragma", "Attach", "Detach", "Merge", "TruncateTable")
    )
    if t
)


# ---- case databases --------------------------------------------------------

def build_database(tables: list[dict]) -> sqlite3.Connection:
    # no statement cache: the badge authorizer must see every query when it is prepared
    db = sqlite3.connect(":memory:", check_same_thread=False, cached_statements=0)
    for t in tables:
        cols = ", ".join(f'"{c["name"]}" {c["type"]}' + (" PRIMARY KEY" if c.get("key") == "PK" else "") for c in t["columns"])
        db.execute(f'CREATE TABLE "{t["name"]}" ({cols})')
        marks = ", ".join("?" for _ in t["columns"])
        db.executemany(f'INSERT INTO "{t["name"]}" VALUES ({marks})', t["rows"])
    db.commit()
    db.execute("PRAGMA query_only = ON")
    db.set_authorizer(authorizer)
    return db


# ---- badges (level 6) ----------------------------------------------------------
# SQLite asks the authorizer before reading any table, so a locked table is
# refused however the query names it (alias, subquery, CTE...). It is set once
# per database and reads the running job's locks (one job at a time per worker;
# set_authorizer(None) does not clear it before Python 3.11).
JOB_LOCKS: dict[str, str] = {}
JOB_DENIED: list[str] = []


def authorizer(action, arg1, _arg2, _db, _trigger):
    if JOB_LOCKS and action == sqlite3.SQLITE_READ and arg1 and arg1.lower() in JOB_LOCKS:
        JOB_DENIED.append(arg1)
        return sqlite3.SQLITE_DENY
    return sqlite3.SQLITE_OK


DATABASES: dict[tuple[str, str], sqlite3.Connection] = {}


def load_databases() -> None:
    for case_id, case in all_cases().items():
        for lang, tables in case["tables"].items():
            DATABASES[(case_id, lang)] = build_database(tables)
    print(f"[worker] loaded {len(DATABASES)} case databases: {sorted({k[0] for k in DATABASES})}", flush=True)


# ---- validation (SQLGlot) ------------------------------------------------------

def fail(kind: str, code: str, hint: str | None = None, **vars: str) -> dict:
    """An error the browser shows in the player's language (codes match i18n.ts)."""
    return {"ok": False, "kind": kind, "code": code, "hintCode": hint, "vars": vars}


def validate(sql: str) -> dict | None:
    """None if the query may run; otherwise an error."""
    if not sql.strip():
        return fail("forbidden", "errEmpty", "errEmptyHint")
    try:
        trees = [t for t in sqlglot.parse(sql, read="sqlite") if t is not None]
    except ParseError:
        trees = None  # not valid SQL: SQLite gives the player a clearer message
    except Exception:
        trees = None
    if trees is not None:
        if not trees:
            return fail("forbidden", "errEmpty", "errEmptyHint")
        if len(trees) > 1:
            return fail("forbidden", "errOne")
        root = trees[0]
        if not isinstance(root, READ_ONLY_ROOTS) or any(isinstance(n, FORBIDDEN_NODES) for n in root.walk()):
            return fail("forbidden", "errReadOnly", "errEmptyHint")
        return None
    # Unparseable: allow only something that at least starts like a read query.
    first = sql.strip().split(None, 1)[0].upper() if sql.strip() else ""
    if first not in ("SELECT", "WITH"):
        return fail("forbidden", "errReadOnly", "errEmptyHint")
    return None


def friendly(message: str, tables: list[str]) -> dict:
    after = ":".join(message.split(":")[1:]).strip()
    low = message.lower()
    if "no such table" in low:
        return fail("runtime", "errTable", "errTableHint", x=after, list=", ".join(tables))
    if "no such column" in low:
        return fail("runtime", "errColumn", "errColumnHint", x=after)
    if "ambiguous column" in low:
        return fail("runtime", "errAmbiguous", "errAmbiguousHint")
    if "incomplete input" in low or "unrecognized token" in low:
        return fail("syntax", "errIncomplete", "errIncompleteHint")
    if "interrupted" in low:
        return fail("runtime", "errTimeout")
    if "syntax error" in low:
        near = message.split('near "')[1].split('"')[0] if 'near "' in message else "?"
        return fail("syntax", "errSyntax", "errSyntaxHint", x=near)
    return fail("runtime", "errOther", x=message)


# ---- the job --------------------------------------------------------------------

def run_job(job: dict) -> dict:
    case_id, lang, sql = job.get("caseId"), job.get("lang", "en"), job.get("sql", "")
    case = all_cases().get(case_id)
    db = DATABASES.get((case_id, lang)) or DATABASES.get((case_id, "en"))
    if not case or not db:
        return fail("unavailable", "errOther", x=f"unknown case {case_id}")

    problem = validate(sql)
    if problem:
        return problem

    access = job.get("access") or None
    JOB_LOCKS.clear()
    JOB_DENIED.clear()
    if access and access.get("locked"):
        JOB_LOCKS.update({k.lower(): v for k, v in access["locked"].items()})

    started = time.monotonic()
    db.set_progress_handler(lambda: 1 if time.monotonic() - started > TIME_LIMIT_S else 0, 10_000)
    try:
        cur = db.execute(sql)
        columns = [d[0] for d in cur.description or []]
        rows = [list(r) for r in cur.fetchmany(ROW_LIMIT + 1)]
    except sqlite3.Error as e:
        if JOB_DENIED:
            table = JOB_DENIED[0]
            return fail("forbidden", "errAccess", "errAccessHint", badge=access["badge"], x=table, need=access["locked"].get(table, "?"))
        return friendly(str(e), [t["name"] for t in case["tables"]["en"]])
    finally:
        db.set_progress_handler(None, 0)
        JOB_LOCKS.clear()
    truncated = len(rows) > ROW_LIMIT
    rows = rows[:ROW_LIMIT]
    elapsed_ms = (time.monotonic() - started) * 1000

    found = detect_clues(columns, rows, sql, case["rules"]["query"])
    return {
        "ok": True,
        "columns": columns,
        "rows": rows,
        "rowCount": len(rows),
        "truncated": truncated,
        "elapsedMs": round(elapsed_ms, 2),
        "discoveries": found["clueIds"],
        "highlightRows": found["highlightRows"],
        "noisy": found["noisy"],
        "hints": found["hints"],
        "worker": consul.service_id(),
    }


def on_message(ch, method, props, body) -> None:
    try:
        reply = run_job(json.loads(body))
    except Exception as e:  # never leave the API waiting
        reply = fail("runtime", "errOther", x=str(e))
    if props.reply_to:
        ch.basic_publish(
            exchange="",
            routing_key=props.reply_to,
            properties=pika.BasicProperties(correlation_id=props.correlation_id, content_type="application/json"),
            body=json.dumps(reply),
        )
    ch.basic_ack(delivery_tag=method.delivery_tag)


def connect() -> pika.BlockingConnection:
    for attempt in range(60):
        try:
            return pika.BlockingConnection(pika.URLParameters(RABBITMQ_URL))
        except pika.exceptions.AMQPError as e:
            print(f"[worker] RabbitMQ not ready ({e.__class__.__name__}); retry {attempt + 1}", flush=True)
            time.sleep(2)
    raise RuntimeError("could not reach RabbitMQ")


def main() -> None:
    load_databases()
    sid = consul.register("query-worker", int(os.environ.get("SERVICE_PORT", "0")), ttl=True, tags=["worker", "rabbitmq"])
    consul.heartbeat(sid)

    def stop(*_):
        consul.deregister(sid)
        sys.exit(0)

    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)

    conn = connect()
    ch = conn.channel()
    ch.queue_declare(queue=JOBS_QUEUE, durable=True)
    ch.basic_qos(prefetch_count=1)  # one job at a time per worker: fair sharing
    ch.basic_consume(queue=JOBS_QUEUE, on_message_callback=on_message)
    print(f"[worker] {sid} waiting for jobs on {JOBS_QUEUE}", flush=True)
    ch.start_consuming()


if __name__ == "__main__":
    main()
