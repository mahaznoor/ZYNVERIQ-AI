import { defineConfig } from "@playwright/test";
export default defineConfig({
  testMatch: "scanner.spec.ts", workers: 1, timeout: 90000,
  use: { baseURL: "http://localhost:3157", channel: process.platform === "win32" ? "msedge" : undefined },
  webServer: [
    { command: (process.platform === "win32" ? ".venv\\Scripts\\python.exe" : "python") + " -m uvicorn main:app --port 8157 --no-access-log", env: {SERVER_EXTRACTION:"false", ...(process.env.LIVE_PROVIDERS === "1" ? {} : {GROQ_API_KEY:"", VT_KEY:"", URLHAUS_KEY:"", RDAP_ENABLED:"false"}), ORIGIN:"http://localhost:3157"}, cwd: "../backend", url:"http://127.0.0.1:8157/api/v1/ready" },
    { command:"npm run start -- -p 3157", url:"http://localhost:3157" }
  ]
});
