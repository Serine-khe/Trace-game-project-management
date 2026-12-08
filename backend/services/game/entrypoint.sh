#!/bin/sh
# Start-up: database tables, case list, register in Consul, serve.
set -e
python manage.py migrate --noinput
python manage.py load_cases
python -m trace_common.consul register &
exec gunicorn game_service.wsgi:application --bind 0.0.0.0:${SERVICE_PORT:-8002} --workers 3 --timeout 30 --access-logfile -
