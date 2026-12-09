"""Sends "run this SQL" jobs to the query workers through RabbitMQ and waits for
the answer (RPC over a message queue: request on trace.sql.jobs, reply on a
private queue matched by correlation id)."""
from __future__ import annotations

import json
import time
import uuid

import pika
from django.conf import settings

JOBS_QUEUE = "trace.sql.jobs"


class WorkerUnavailable(Exception):
    pass


def run_query(case_id: str, lang: str, sql: str, access: dict | None = None) -> dict:
    try:
        conn = pika.BlockingConnection(pika.URLParameters(settings.RABBITMQ_URL))
    except pika.exceptions.AMQPError as e:
        raise WorkerUnavailable("message broker unreachable") from e
    try:
        ch = conn.channel()
        ch.queue_declare(queue=JOBS_QUEUE, durable=True)
        reply_queue = ch.queue_declare(queue="", exclusive=True).method.queue
        correlation_id = str(uuid.uuid4())
        answer: dict = {}

        def on_reply(_ch, _method, props, body):
            if props.correlation_id == correlation_id:
                answer["body"] = json.loads(body)

        ch.basic_consume(queue=reply_queue, on_message_callback=on_reply, auto_ack=True)
        ch.basic_publish(
            exchange="",
            routing_key=JOBS_QUEUE,
            properties=pika.BasicProperties(
                reply_to=reply_queue,
                correlation_id=correlation_id,
                content_type="application/json",
                # a job nobody picks up in time is dropped, not run late
                expiration=str(int(settings.QUERY_TIMEOUT_S * 1000)),
            ),
            body=json.dumps({"caseId": case_id, "lang": lang, "sql": sql, "access": access}),
        )
        deadline = time.monotonic() + settings.QUERY_TIMEOUT_S
        while "body" not in answer and time.monotonic() < deadline:
            conn.process_data_events(time_limit=0.1)
        if "body" not in answer:
            raise WorkerUnavailable("no query worker answered in time")
        return answer["body"]
    finally:
        try:
            conn.close()
        except Exception:
            pass
