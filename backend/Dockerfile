FROM python:3.11-slim

WORKDIR /app

RUN useradd --create-home --shell /bin/bash appuser

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY gridwise ./gridwise

USER appuser

EXPOSE 8000

CMD ["uvicorn", "gridwise.app.main:app", "--host", "0.0.0.0", "--port", "8000"]
