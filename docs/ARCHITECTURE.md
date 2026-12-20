# Architecture and release runbook

## Request lifecycle
1. Next.js dynamically renders the page with a per-response CSP nonce. The public API origin is baked into the browser build. Browser state holds up to five reports and ten assistant exchanges. Downloads are user-controlled copies.
2. FastAPI accepts one allowed browser origin. The POST guard checks client quotas and counts bytes before parsing. JSON is capped at 65,536 bytes and multipart at 530,000 bytes for the lean service or 10,600,000 for the full service. The default 60 requests per minute is per peer and process. Additional workers multiply capacity and split counters.
3. Text rules run locally. Only message mode uses the optional SMS weights. EML parsing inspects sender metadata. Website analysis never navigates to the supplied URL. With consent, enabled adapters receive a hostname or registration domain.
4. The lean deployment uses local PDF.js and Tesseract.js browser workers. It rejects raw screenshot and PDF uploads. When server extraction is enabled, at most two extraction subprocesses run per API process. Each receives bytes over stdin and returns JSON. The parent enforces 24 seconds. Linux workers additionally limit CPU time and disable core dumps. The subprocess shares the service account and network. For stronger separation, use a dedicated network-denied worker with memory quotas. A process boundary alone cannot guarantee isolation.
5. Local retrieval selects trusted guidance. Groq can rank multiple fixed topic IDs. Failed ranking retains local guidance. The engine field distinguishes these paths.

## Production prerequisites
Use separate web and API origins with HTTPS. Set ORIGIN on the API to the precise web origin. Set NEXT_PUBLIC_API_BASE_URL to the API origin at web build time. For Docker Compose supply both via the shell or a private environment file. For separate hosting use frontend/vercel.json with frontend as root or the Node standalone image. Run the repository root Dockerfile on a persistent Linux container host with port 8000 and a 512 MB limit for the lean profile or at least 2 GiB for full server extraction. Inject server credentials at runtime. The release image trains in an intermediate stage. See [hosting options](HOSTING.md).

Keep the API private behind ingress. Enforce per-client quotas at ingress, strip client-supplied forwarding headers, disable body logs and disk buffering, and allow up to 10,600,000 bytes and at least 30 seconds. The Railway profile explicitly reads X-Real-IP. Other deployments default to the direct peer. The aggregate quota is process-wide. Size RPM accordingly and verify separate client quotas at ingress. Restrict outbound access to enabled providers. Keep HTML uncached across requests.

## Acceptance and rollback
- Check /api/v1/ready for rules and the expected sms flag. Probe / on port 3000. A healthy API can still have disabled providers.
- In authorized staging, exercise all six modes using synthetic fixtures. Confirm allowed and foreign origin behavior, 413 on oversized input, 429 with Retry-After, nonce rotation, assistant fallback and provider consent. Inspect logs for unintended request data.
- Monitor status counts, latency, memory and worker saturation. Stop rollout if checks fail. Restore the previous web and API image pair with matching public origin and server configuration, then repeat readiness checks. No database migration is required.
