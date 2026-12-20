# Hosting and release checklist

## Free hosting assessment

The default hosted profile runs browser extraction. [Render Free](https://render.com/docs/compute-plans) offers 512 MB and 0.1 CPU. [Railway Free](https://docs.railway.com/pricing/plans) offers 0.5 GB and 1 vCPU. [Railway usage](https://docs.railway.com/pricing/free-plan) stops when the monthly allowance runs out. A temporary higher trial limit cannot establish a sustainable fit.

On Windows, the Python process after importing the API used 153 MiB RSS. Sampling that process and its children every 40 ms during process_file calls measured 610 MiB for the synthetic scanned PDF and 818 MiB for the PDF and PNG together. Both scans completed. Summed RSS can count shared pages twice. These samples do not measure Linux cgroup memory, full HTTP overhead or worst-case uploads. The existing two-slot service lacks demonstrated headroom on either free tier.

The root Dockerfile uses a training stage and a separate minimal runtime. PDF.js and Tesseract.js assets are copied during npm run build. Only text, mode, extraction source and confidence are sent for browser file scans. Use Dockerfile.full for optional server OCR. The Free profile uses one API worker, a 530,000-byte multipart cap for EML, and 65,536 bytes for JSON. Set RAILWAY_INGRESS=true only behind Railway ingress with a trusted X-Real-IP. GLOBAL_RPM bounds aggregate requests even across client addresses. New Railway accounts can have a time-limited trial grant. Check the Free plan and redeploy when that grant ends. Do not enable billing.

## Web frontend

Use the frontend directory as the Vercel project root with the Next.js preset, npm ci and npm run build. Use a supported Node 22 release at least 22.18. Set NEXT_PUBLIC_API_BASE_URL to the HTTPS API origin before building. Keep credentials exclusively on the backend. Nonce-based CSP requires dynamic rendering. [Vercel Hobby](https://vercel.com/pricing) is for personal, non-commercial use. Review eligibility before enabling it.

## Python API

Use the repository root as Docker context and Dockerfile as the build file. Route to container port 8000, keep one Uvicorn process and use the lean image for the 512 MB target. Add ORIGIN with the exact HTTPS frontend origin and inject provider keys as runtime secrets. Enable RDAP only if desired. Check /api/v1/ready for both rules and sms set to true. The root build fails if the UCI archive changes or the expected evaluation matrices differ. The archive and training environment stay outside the final image.

| Option | Published limits or price | Fit |
|---|---|---|
| [Render Free](https://render.com/pricing) | 512 MB, [sleeps after 15 idle minutes](https://render.com/docs/free) | Cold starts and OCR memory make this unsuitable for reliable six-mode use. |
| [Railway Free](https://docs.railway.com/pricing/plans) | 0.5 GB RAM | Insufficient headroom for the measured worker and full API. |
| [Railway Hobby](https://docs.railway.com/pricing/plans) | USD 5 monthly minimum with included usage, then metered | Consider for light use with a memory limit and spending controls. Monthly total depends on runtime, memory, CPU and traffic. |
| [Render paid web service](https://render.com/pricing) | USD 25/month for 2 GB and one CPU | Predictable compute price. Load-test concurrent uploads before opening access. |

Prices can change. Check current terms, taxes, bandwidth and provider quotas before purchasing. No account or infrastructure is provisioned by this repository.

Local Windows measurements for synthetic fixtures reached 410 MiB for PNG and 424 MiB for a scanned PDF in the extraction process tree alone. Two simultaneous jobs could approach 848 MiB before FastAPI, Python ML libraries, model weights, request buffers and the OS. These are samples, not upper bounds. Model training runs at build time and needs separate build memory. Rehearse a clean Linux build and monitor full container peak memory for two concurrent requests, ten-page PDFs and cold starts. Keep the project local if there is no hosting budget.

## Before publication

1. Check the staged file list and run backend/check_release.py with local secrets and a fresh frontend build. Never upload environment files or the training archive.
2. Review the project license, PyMuPDF obligations, OCR redistribution and third-party API usage terms. [SMS attribution](../machine_learning/ATTRIBUTION.md) applies to the dataset.
3. After push authorization, verify GitHub Actions and both Docker health checks. Keep deployments separate from CI. Disable automatic deploys before connecting a hosting provider if releases require manual approval.
4. After staging authorization, validate ingress limits, TLS, CORS, logging, provider quotas and rollback using the [runbook](ARCHITECTURE.md). Obtain separate approval before public release.
