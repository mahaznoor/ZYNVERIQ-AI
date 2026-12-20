# ZYNVERIQ AI · current local status

Run and reproduce from [README](../README.md). See [API contract](API.md), [security policy](../SECURITY.md) and [portfolio](PORTFOLIO_CASE_STUDY.md). Local publication preparation only. Hosted CI, Linux image execution and public deployment remain unverified. See [hosting options](HOSTING.md).

## Publication checks

A fresh UCI download passed the pinned hash check. Isolated training reproduced all three confusion matrices and produced the same SVM file byte for byte on Windows. Linux builds verify matrices and model structure. The release Dockerfile trains in a separate stage. The revised workflow passed actionlint 1.7.12. Compose configuration, ESLint, TypeScript, Next production build and 25 backend tests passed again. Browser results below are from the preceding release validation.

## Phase 8 follow-up, 2026-12-20

Local release candidate. No push, public deployment, paid resources or hosted CI run. See [deployment runbook](ARCHITECTURE.md).

| Check | Observed result |
|---|---|
| Backend | 25 passed in 22.28 s, one Starlette TestClient/httpx deprecation warning. pip check passed. Mock failures covered quotas, timeouts, denied access, upstream errors and partial results. |
| Web | ESLint, TypeScript noEmit and optimized Next build passed. npm audit and pip-audit of pinned requirements reported no known vulnerabilities. Use Node 22.18+. |
| Browser | 8 Edge tests passed in 44.2 s with live integrations. 7 passed in 32.1 s with credentials disabled. Production Next frontend routed to a real local FastAPI test server. |
| Modes | Text, screenshot PNG, website without consent, email including EML, scanned PDF and job offer all returned findings. Assistant citation, CSV, print generation and clearing tested. |
| Layout | Width checks at 1280, 390 and 360 px, including translated home page checks at 390. Axe WCAG 2 A/AA and 2.1 AA tags passed on home, About and Privacy. Manual assistive technology and physical devices remain untested. |
| Privacy | CORS rejection, masked validation, 413, 429 with Retry-After, no-store, fake forwarded header, saturated workers and in-memory 1.5 MB upload tested. Two page responses rotated CSP nonces. Inline style attributes remain enabled. |
| Credentials | Git ignores backend/.env, frontend/.env.local and root .env.production. Local release scan checked 95 files for the three configured credentials with zero exact matches. No indexed blobs. Repeat after staging. |
| Live Groq | FastAPI assistant returned 200. Browser confirmed Groq topic selection using openai/gpt-oss-20b and a citation. No raw question sent to Groq. |
| Intelligence | All keys configured and RDAP enabled. Consented example.com API check returned VirusTotal 0 malicious and 0 suspicious votes, URLhaus 6 recorded URLs and a Verisign RDAP registration event. Browser confirmed the three live results. No submitted link was opened. Counts are time-specific and do not prove current safety or harm. |
| OCR | From frontend run node ocr-check.mjs. English exact, Urdu, Hindi and Arabic mismatches, one synthetic image each. Check extracted text manually or paste text directly. No language accuracy estimate. |
| Delivery | Compose config passed with and without backend/.env. Workflow YAML and Vercel JSON parsed. Docker Desktop Linux engine absent even outside sandbox. Image builds, container health, Linux worker limits, actual proxy quotas and hosted CI unverified. |

Removed unused Drei, GSAP, Recharts and five unused starter SVG files. Explicit Three.js types and axe added. Navigation, hero, scanner instructions, notices and assistant introduction have additional translations. Remaining English includes education, legal and report copy, some validation and assistant text. No independent SMS evaluation in this run.

## Earlier checkpoints

11 pytest passed, 6 Edge scans passed in 33.8s using isolated real API and synthetic PNG and scanned PDF. Encrypted, unsupported, oversized and concurrent checks passed. Two extraction slots per process. SVM chosen for 3 FP and 11 FN versus logistic 16 FP and 9 FN. Five-fold sigmoid Brier scores 0.01087 versus 0.01626. Deployed local JSON SVM uses raw decision sign only. Test set reused for selection, independent external validation pending.
8 API and intelligence tests passed. EML multipart import, reported auth failure, attachment metadata, URLhaus and com/net RDAP adapters added. At that checkpoint all providers were simulated. See latest verification above. Mock responses only.
2 guidance tests passed and frontend type check clean. Local sparse TF-IDF retrieval over three original FTC-based summaries. Groq only selects between trusted topics. Mocked schema and injection tests passed, no live Groq test.
Four paired language rule tests passed and tsc passed. Localized scanner controls only, not the full site. Browser print PDF, CSV, 5-report history and threat education added. No verified multilingual OCR or accuracy benchmark.
21 pytest passed with one Starlette TestClient deprecation warning. Lint, tsc, production build, npm audit and pip-audit pinned requirements passed. Compose config valid. Linux engine unavailable even outside sandbox. CI unrun. Split 3D scene, reduced DPR and added security headers. CSP still permits inline scripts. Measured classifier 0.0122 ms mean, 100 local calls 4 threads 18.37 ms, PNG 6.60 s 410 MiB, scanned PDF 7.38 s 424 MiB including child workers. No hosting verification.
6 Edge tests passed in 42.1 s including EML, PNG, scanned PDF, consent-free URL analysis, chat, CSV, CSP, RTL and clearing data. One-page PDF checked for branding. 11 OpenAPI paths. Workflow YAML and Vercel JSON parsed. README, API, SECURITY, portfolio, interview guide and three screenshots ready. CI, hosting and containers unverified.

## Browser extraction validation
31 backend tests and 9 Edge tests passed with synthetic files and live provider checks. With a 390 px touch viewport on Windows, submission through report display took 1,528 ms for PNG, 2,248 ms for a scanned PDF and 476 ms for embedded PDF text in one run. All three reproduced the English fixture exactly. These are emulation results, with no physical handset or representative OCR accuracy claim. The earlier server OCR measurements apply only to the optional server profile.
