
# syntax=docker/dockerfile:1

FROM python:3.11-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN pip install --default-timeout=120 --retries 10 --upgrade pip

# Install CPU-only PyTorch first so Docker can reuse this layer
RUN pip install \
    --default-timeout=120 \
    --retries 10 \
    --index-url https://download.pytorch.org/whl/cpu \
    torch

# Copy requirements after PyTorch to preserve its cached layer
COPY requirements.txt .

RUN pip install \
    --default-timeout=120 \
    --retries 10 \
    -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
