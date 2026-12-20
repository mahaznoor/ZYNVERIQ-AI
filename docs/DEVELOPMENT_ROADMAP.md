# Delivery gates
- [x] Phase 2 · Reproducible SMS comparison, calibration and local integration
- [x] Phase 3 · Six browser modes, extraction, cleanup, concurrency and limits tested locally
- [x] Phase 4 · EML import, domain adapters and consent tests. Live RDAP succeeded
- [x] Phase 5 · Local cited guidance and constrained optional model ranking
- [ ] Phase 6. Navigation, hero, privacy notices and mode guidance expanded. Finish remaining English copy and native review. The four-script OCR probe matched English only. Validate a suitable OCR engine and larger reference set before claiming multilingual support.
- [ ] Phase 7. Automated axe checks, script nonces, upload memory limits, Linux worker limits and CI Compose health checks implemented. Verify Linux execution, remote CI, network isolation, accessibility manually and gateway quotas. Review inline style attributes.
- [ ] Phase 8. [Runbook](ARCHITECTURE.md) and local checks ready. Validate staging only with authorization. No public release.

## Final local validation
25 pytest passed. Edge passed 8 tests with live services and 7 with provider keys disabled. All six modes, the consent path, per-source results and Groq citation were verified. Lint, TypeScript, production build, npm audit, pip-audit, pip check and Compose validation passed. All three credentials are configured. RDAP enabled. No exact credential matches found by the local release scan. GitHub Actions now rejects tracked environment and private key files except templates. See [current evidence](PROJECT_STATUS.md).

Docker Desktop Linux engine is unavailable. Before public launch, verify images and health checks, execute hosted CI, test staging ingress and quotas, review licensing and repeat the credential check after staging. Local staging and commit authorized. No push or deployment authorized. The deployment build now verifies training inputs and output metrics. See [hosting comparison](HOSTING.md).

## Chronological local checks
- Phase 2–3 checkpoint. 11 pytest passed, 6 Edge scans passed in 33.8s using isolated real API and synthetic PNG and scanned PDF. Encrypted, unsupported, oversized and concurrent checks passed. Two extraction slots per process. SVM chosen for 3 FP and 11 FN versus logistic 16 FP and 9 FN. Five-fold sigmoid Brier scores 0.01087 versus 0.01626. Deployed local JSON SVM uses raw decision sign only. Test set reused for selection, independent external validation pending.
- Phase 4 checkpoint. 8 API and intelligence tests passed. EML multipart import, reported auth failure, attachment metadata, URLhaus and com/net RDAP adapters added. No live provider verification. Mock responses only.
- Phase 5 checkpoint. 2 guidance tests passed and frontend type check clean. Local sparse TF-IDF retrieval over three original FTC-based summaries. Groq only selects between trusted topics. Mocked schema and injection tests passed, no live Groq test.
- Phase 6 checkpoint. Four paired language rule tests passed and tsc passed. Localized scanner controls only, not the full site. Browser print PDF, CSV, 5-report history and threat education added. No verified multilingual OCR or accuracy benchmark.
- Phase 7 checkpoint. 21 pytest passed with one Starlette TestClient deprecation warning. Lint, tsc, production build, npm audit and pip-audit pinned requirements passed. Compose config valid. Linux engine unavailable even outside sandbox. CI unrun. Split 3D scene, reduced DPR and added security headers. CSP still permits inline scripts. Measured classifier 0.0122 ms mean, 100 local calls 4 threads 18.37 ms, PNG 6.60 s 410 MiB, scanned PDF 7.38 s 424 MiB including child workers. No hosting verification.
- Phase 8 checkpoint. 6 Edge tests passed in 42.1 s including EML, PNG, scanned PDF, consent-free URL analysis, chat, CSV, CSP, RTL and clearing data. One-page PDF checked for branding. 11 OpenAPI paths. Workflow YAML and Vercel JSON parsed. README, API, SECURITY, portfolio, interview guide and three screenshots ready. CI, hosting and containers unverified.
