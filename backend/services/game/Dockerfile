# Build context: backend/
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PYTHONPATH=/app/shared CASE_DATA_DIR=/app/case-data
WORKDIR /app
COPY services/game/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY shared /app/shared
COPY case-data /app/case-data
COPY services/game/ .
RUN sed -i 's/\r$//' entrypoint.sh && chmod +x entrypoint.sh
EXPOSE 8002
CMD ["./entrypoint.sh"]
