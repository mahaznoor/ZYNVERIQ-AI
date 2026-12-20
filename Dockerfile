FROM python:3.11-slim AS training
ENV OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
COPY backend/requirements-training.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt
COPY machine_learning/ /training/
RUN python /training/train.py --download --output-dir /artifacts && python /training/verify.py /artifacts

FROM python:3.11-slim
WORKDIR /srv
COPY backend/requirements-runtime.txt requirements.txt
RUN pip install --no-cache-dir --no-compile -r requirements.txt && pip check && useradd -m scanner
COPY backend/main.py backend/engine.py backend/intel.py backend/languages.py backend/guidance.py backend/reputation.py ./
COPY --from=training /artifacts/svm-model.json ./
COPY machine_learning/ATTRIBUTION.md ./SMS-ATTRIBUTION.md
USER scanner
ENV PYTHONDONTWRITEBYTECODE=1 SERVER_EXTRACTION=false PORT=8000
EXPOSE 8000
CMD ["sh","-c","exec python -m uvicorn main:app --host 0.0.0.0 --port \"$PORT\" --workers 1 --limit-concurrency 16 --no-access-log --no-proxy-headers"]
