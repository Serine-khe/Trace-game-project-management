# Build context: backend/  (so the shared package and case data can be copied)
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PYTHONPATH=/app/shared CASE_DATA_DIR=/app/case-data
WORKDIR /app
COPY services/query_worker/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY shared /app/shared
COPY case-data /app/case-data
COPY services/query_worker/worker.py .
CMD ["python", "worker.py"]
