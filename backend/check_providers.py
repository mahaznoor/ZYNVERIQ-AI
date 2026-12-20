"""Opt-in verification with a fixed public example and synthetic question."""
import logging
from fastapi.testclient import TestClient

def check():
    from main import app, cfg
    keys = (cfg.vt_key, cfg.urlhaus_key, cfg.groq_api_key)
    print("Configured VT, URLhaus, Groq, RDAP", *map(bool, keys), cfg.rdap_enabled)
    cfg.rdap_enabled = True  # process-local test of optional adapter
    with TestClient(app, raise_server_exceptions=False) as client:
        scan = client.post("/api/v1/analyze", data={
            "mode":"website", "content":"https://example.com/", "consent":"yes"})
        chat = client.post("/api/v1/assistant/chat", json={"question":"phishing recruiter recovery"})
        if any(k and (k in scan.text or k in chat.text) for k in keys):
            raise RuntimeError("sensitive response")
        print("Scan and assistant HTTP", scan.status_code, chat.status_code)
        reputation = scan.json()["reputation"]
        rows = [reputation, *reputation["sources"]]
        for row in rows:
            print(row["source"], row["status"], "included", row["source"] in scan.json()["availableEngines"])
        print("VT votes", reputation.get("malicious"), reputation.get("suspicious"),
              "URLhaus count", rows[1].get("urlCount"), "registration supplied", bool(rows[2].get("registration")))
        ranked = chat.json()["engine"] == "Groq topic selection" and bool(chat.json()["source"])
        print("Groq ranked with citation", ranked)
        return ranked and all(keys) and all(row["status"] in ("available","no record")
            and row["source"] in scan.json()["availableEngines"] for row in rows)

if __name__ == "__main__":
    logging.disable(logging.CRITICAL)
    try:
        raise SystemExit(0 if check() else 1)
    except Exception as exc:
        print("Check failed", type(exc).__name__)
        raise SystemExit(1)
