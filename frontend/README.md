# ZYNVERIQ AI web client

Use Node 22.18+ and npm ci. Copy .env.example to .env.local if absent. Set NEXT_PUBLIC_API_BASE_URL before building. Never place a provider key in this directory. See the [root setup](../README.md) for FastAPI, fixture generation and test commands.

Run npm run dev or npm run build followed by npm run start. Dynamic rendering supplies a fresh CSP nonce. Host on a Next.js server with proxy support. Static export is unsuitable.

The six modes use FastAPI. Reports and chat live in page memory. Browser extraction is the default. Set NEXT_PUBLIC_EXTRACTION_MODE=server at build time for the optional full server profile. Provider integrations run on the server. Run node ocr-check.mjs from this directory with the backend environment and Edge on Windows or Playwright Chromium on Linux. This legacy server diagnostic reports mismatches without failing CI.
