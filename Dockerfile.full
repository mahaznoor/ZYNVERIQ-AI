FROM python:3.11-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 libgomp1 ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /srv
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && useradd -m scanner
ENV PYTHONDONTWRITEBYTECODE=1 OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1

FROM base AS training
COPY machine_learning/ /training/
RUN python /training/train.py --download --output-dir /artifacts && python /training/verify.py /artifacts

FROM base
COPY backend/ ./
COPY --from=training /artifacts/svm-model.json ./
COPY machine_learning/ATTRIBUTION.md ./SMS-ATTRIBUTION.md
USER scanner
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=5s CMD python -c "import json, urllib.request; assert json.load(urllib.request.urlopen('http://127.0.0.1:8000/api/v1/ready',timeout=4))['sms']"
CMD ["python","-m","uvicorn","main:app","--host","0.0.0.0","--port","8000","--no-access-log","--no-proxy-headers"]
