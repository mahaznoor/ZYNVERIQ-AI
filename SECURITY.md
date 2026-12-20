# Security policy
Please use a private repository security advisory when enabled or contact the maintainer privately. Include the affected version and a minimal synthetic reproduction. Never include personal messages, real credentials, provider keys or live malware in reports.

## Trust boundaries
All submissions, MIME headers, OCR output, email headers and URLs are untrusted. Local checks do not resolve or open submitted links. Optional domain queries use fixed HTTPS hosts and disabled redirects. Do not submit internal hostnames. Consent permits disclosure of a hostname to configured services. Topic ranking sends only a small set of fixed guidance IDs to Groq. Browser history here means five reports in React state. Downloaded files can expose extracted text and evidence.

POST requests are bounded and rate limited in process memory. Browser OCR and PDF text are untrusted. Website and email content still go to the API. The optional server extraction mode uses a short-lived child process with restricted inherited environment, a 24-second timeout, two worker slots per API process and page and pixel checks. The multipart spool threshold covers the largest allowed request. Recheck it after Starlette upgrades. Reverse proxies can still buffer uploads to disk. This is not an OS sandbox. Disable core dumps and use ephemeral storage, a non-root user, memory and CPU quotas, and outbound restrictions in hosting. Restrict egress to configured providers. Prevent request logging in proxies and tracing.

## Release review
- Confirm image provenance and library and model license terms. Keep keys in the host secret manager.
- Test malformed content and high concurrency with host limits. Review API docs exposure, TLS, CORS and quotas behind the real proxy. Per-process limits do not provide distributed protection.
- Check that each HTML response has a fresh nonce and shared caches cannot replay it. Inline style attributes remain enabled for UI positioning. Review the [OWASP guidance](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html).
- Run the CI checks, review audit findings and validate actual provider responses using non-sensitive fixtures. Mock tests do not establish production availability.

## Before GitHub publication
Run the local credential comparison described in README after staging and inspect the proposed file list. CI rejects indexed environment and private key files except .env.example. Keep live integration tests outside untrusted pull requests. Do not upload real request traces or publish browser test outputs. Restrict access to container inspection and host logs. Rotate any exposed credential at its provider before removing leaked copies.
