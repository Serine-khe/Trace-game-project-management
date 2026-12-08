#!/bin/sh
# Start-up: database tables, teacher account, register in Consul, serve.
set -e
python manage.py migrate --noinput
python manage.py seed_teacher
python -m trace_common.consul register &
exec gunicorn auth_service.wsgi:application --bind 0.0.0.0:${SERVICE_PORT:-8001} --workers 2 --access-logfile -
