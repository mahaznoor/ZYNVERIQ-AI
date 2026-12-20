# ZYNVERIQ AI
**[Open ZYNVERIQ AI](https://zynveriq-ai.vercel.app)** &nbsp;|&nbsp; [API readiness](https://api-production-81a5f830.up.railway.app/api/v1/ready) &nbsp;|&nbsp; [Release verification](docs/PROJECT_STATUS.md)

This public demo runs on Vercel Hobby and a Railway service capped at 500 MB and one vCPU. Free hosting can sleep or stop when credits expire. Use synthetic examples and leave out sensitive details.

**Verify Beyond Trust.** Developed by Muhammad Mahaz Noor.

A no-login investigation workspace for messages, screenshots, URLs, emails, PDFs and job offers. The service highlights evidence for human review. A low score cannot establish safety or authenticate a document.

![Local desktop view](docs/home.png)

## What you can investigate

| Input | Evidence in the report |
|---|---|
| Text or SMS | Suspicious wording and an optional local spam classifier |
| Screenshot | OCR text, confidence when available and matching phrases |
| Website | URL structure and consent-based VirusTotal, URLhaus and RDAP results |
| Email or EML | Sender and reply address differences, reported authentication failures and attachment types |
| PDF | Embedded text or OCR for scanned pages |
| Job offer | Recruitment warnings such as advance fees |

Screenshots and PDF files are processed on your device by default. PDF.js reads embedded text, and Tesseract.js workers handle screenshots and scanned pages. Choose the matching scanner language before submitting. Review the extracted text, which is sent to the API with the mode and optional OCR confidence. EML imports still send the email file. To use server extraction, build the web client with NEXT_PUBLIC_EXTRACTION_MODE=server and use Dockerfile.full or a full local Python installation.

The scanner never opens submitted URLs. The security assistant retrieves cited guidance locally and can use Groq to rank fixed topic IDs. Reports stay in page memory unless you export JSON, CSV or a PDF. Check the extracted text before acting, especially for Arabic, Hindi and Urdu.

![Investigation report for a synthetic password request](docs/report.png)

<details>
<summary>Mobile scanner at 390 px</summary>

![Six scanner modes on a mobile screen](docs/mobile.png)

</details>

## Measured SMS evaluation

After normalization, 4,127 messages went into training and 1,032 into evaluation. Spam is the positive class.

| Classifier | Precision | Recall | F1 | False alarms | Missed spam |
|---|---:|---:|---:|---:|---:|
| Linear SVM | 97.50% | 91.41% | 94.35% | 3 | 11 |
| Balanced logistic regression | 88.15% | 92.97% | 90.49% | 16 | 9 |
| Multinomial naive Bayes | 100.00% | 60.16% | 75.12% | 0 | 51 |

The SVM avoided 13 false alarms compared with logistic regression while missing two additional spam messages. This split influenced model selection. Results apply to the SMS experiment only. The application combines separate evidence signals into risk points. See [metrics](machine_learning/metrics.json) and [dataset attribution](machine_learning/ATTRIBUTION.md).

## Start locally on Windows
Run commands from the repository root. Use Python 3.11 and Node 22.18+ with npm. For a clean checkout run once in PowerShell.

    python -m venv backend\.venv
    backend\.venv\Scripts\python -m pip install -r backend/requirements.txt
    npm.cmd ci --prefix frontend
    Copy-Item frontend/.env.example frontend/.env.local
    Copy-Item backend/.env.example backend/.env
    backend\.venv\Scripts\python machine_learning/train.py --download

Training is optional for local development. The script verifies the UCI archive SHA-256 before processing it. Without the trusted JSON artifact, SMS classification is disabled. Restart the API after training. Do not distribute private inputs or a local environment.

In one terminal run

    cd backend
    .\.venv\Scripts\python -m uvicorn main:app --host 127.0.0.1 --port 8000 --no-access-log

In another run

    cd frontend
    npm.cmd run dev

Open http://localhost:3000 and http://127.0.0.1:8000/docs. For a local optimized build replace the development command with npm.cmd run build followed by npm.cmd run start. Port 3000 must be available or change ORIGIN to match the exact browser origin.

## Release evidence
See [current results](docs/PROJECT_STATUS.md), [architecture and deployment](docs/ARCHITECTURE.md), [API](docs/API.md), [case study](docs/PORTFOLIO_CASE_STUDY.md) and [interview guide](docs/INTERVIEW_GUIDE.md). Use Node 22.18+ to satisfy the dependency engine requirements. Local testing used 22.14 with npm engine and peer warnings.

## Architecture

```mermaid
flowchart LR
  Browser[Next.js scanner and tab memory] --> API[FastAPI validation and limits]
  Browser --> Local[PDF.js and Tesseract.js workers]
  Local -->|Extracted text| API
  API --> Files[Optional server extraction]
  Files --> Rules[Local evidence rules]
  API --> Rules
  API --> SMS[Optional TF-IDF and linear SVM]
  API --> Mail[EML metadata]
  API --> Consent{Domain consent}
  Consent -->|Enabled| Providers[Fixed provider APIs]
  Rules --> Report[Risk points and findings]
  SMS --> Report
  Mail --> Report
  Providers --> Report
  Report --> Browser
  API --> KB[Local TF-IDF retrieval]
  KB -->|Optional topic IDs| Groq
```

See [API](docs/API.md), [security](SECURITY.md), [model results](machine_learning/metrics.json), [case study](docs/PORTFOLIO_CASE_STUDY.md), [interview guide](docs/INTERVIEW_GUIDE.md) and [remaining checks](docs/DEVELOPMENT_ROADMAP.md).

## Verification
Run from root in PowerShell. Playwright starts production Next.js on 3157 and Uvicorn on 8157. It rewrites browser API requests to that local server. Windows uses installed Edge. Other systems need Playwright Chromium.

    backend\.venv\Scripts\python backend/fixtures_browser.py
    cd backend
    .\.venv\Scripts\python -m pytest -q
    .\.venv\Scripts\python benchmark.py
    cd ../frontend
    npm.cmd run lint
    npx.cmd --no-install tsc --noEmit
    npm.cmd run build
    npx.cmd --no-install playwright test
    npm.cmd audit --audit-level=high

CI also checks the frozen Python requirements with pip-audit. Generated screenshots use synthetic submissions. Only review and publish screenshots generated from synthetic examples.

## Live provider validation
Set GROQ_API_KEY, VT_KEY and URLHAUS_KEY only in backend/.env or an API secret store. Use RDAP_ENABLED=true for the browser integration check. Leave NEXT_PUBLIC_API_BASE_URL as the only public API setting. Restart FastAPI after changing secrets. Never include the keys in shell arguments, screenshots or support tickets.

The normal browser suite clears provider settings. The following opt-in checks make live requests and consume quota. They use example.com and synthetic topic names. Run from the repository root after installing dependencies, building and generating browser fixtures.

    Push-Location backend
    .\.venv\Scripts\python.exe check_providers.py
    Pop-Location
    Push-Location frontend
    $env:LIVE_PROVIDERS = '1'
    try { .\node_modules\.bin\playwright.cmd test } finally { Remove-Item Env:LIVE_PROVIDERS }
    Pop-Location
    backend\.venv\Scripts\python.exe backend/check_release.py

The API diagnostic enables RDAP only in its test process. The browser check uses configured settings. The final command compares the three local credentials with candidate files, the Git index, static bundles, browser test artifacts and local project logs. Re-run after staging. This exact-match check cannot detect unknown or encoded secrets, historic Git objects or remote log retention.

## Containers and hosting
From the repository root, create backend/.env from backend/.env.example only if missing. The explicit env file supplies Compose substitutions. Never print expanded Compose configuration with real secrets.

    docker compose config --quiet
    docker compose --env-file backend/.env up --build --wait
    docker compose ps
    docker compose down

Compose binds to loopback. Linux CI checks both the full Compose deployment and the browser-only API under a hard 512 MB memory limit. The root Dockerfile trains from a verified UCI download during build. It checks the data split and confusion matrices, then copies the model and attribution into the runtime image. Build networking must reach UCI, Debian and PyPI. The backend-only Dockerfile remains a local option for prebuilt weights.

For Vercel select frontend as the Next.js root and set NEXT_PUBLIC_API_BASE_URL to the public HTTPS API origin **before building**. Backend is a separate long-running Python container with port 8000 and readiness path /api/v1/ready. For a private production-style host behind an HTTPS reverse proxy:

    docker build -t zynveriq-api .
    docker run --rm --name zynveriq-api --memory 512000000 --memory-swap 512000000 -p 127.0.0.1:8000:8000 --env-file backend/.env -e SERVER_EXTRACTION=false zynveriq-api

Create backend/.env from backend/.env.example first. Set ORIGIN to the exact HTTPS web origin without a trailing slash. Terminate TLS at the proxy, redirect HTTP, set request limits and per-client quotas there, disable request body logging and configure a timeout longer than 24 seconds. Verify proxy identity and rate limits before exposing traffic.

See [hosting options and memory limits](docs/HOSTING.md) before choosing a plan.

## Configuration
| Setting | Use |
|---|---|
| NEXT_PUBLIC_API_BASE_URL | Public API origin for frontend build and CSP |
| ORIGIN | Single allowed frontend origin |
| NEXT_PUBLIC_EXTRACTION_MODE | browser by default, or server for the full API |
| SERVER_EXTRACTION | false for the lean image, true for the optional full installation |
| RAILWAY_INGRESS | Trust X-Real-IP only at Railway ingress |
| GLOBAL_RPM | Single-process POST ceiling across clients, default 240 |
| RPM | Per-process requests per client per minute, default 60 |
| SPAM_WEIGHT | SMS signal points, default 30 |
| VT_KEY, URLHAUS_KEY | Optional server-only domain service keys |
| RDAP_ENABLED | Optional Verisign com/net queries, off by default |
| GROQ_API_KEY, GROQ_MODEL | Optional topic ranking, tested with openai/gpt-oss-20b |

## Data and third parties
Almeida, T. & Hidalgo, J. (2011). [SMS Spam Collection](https://doi.org/10.24432/C5CC84). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Normalized, deduplicated and converted into TF-IDF features. No SMS messages are committed. Three original short guidance summaries link to FTC pages in backend/guidance.py. Frontend dependencies are locked in frontend/package-lock.json. Python versions are in backend/requirements.txt. Review PyMuPDF licensing, RapidOCR model redistribution and provider terms before distribution or hosting. No project license has been chosen here.
