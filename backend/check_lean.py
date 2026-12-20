"""Smoke test the browser-only API on an isolated loopback port, without credentials."""
from concurrent.futures import ThreadPoolExecutor
from time import sleep
import httpx

with httpx.Client(base_url="http://127.0.0.1:8160",trust_env=False,timeout=15) as client:
    for i in range(40):
        try:
            response=client.get("/api/v1/ready")
            response.raise_for_status()
            assert response.json()["sms"] and response.json()["rules"]
            break
        except httpx.TransportError:
            if i==39:
                raise
            sleep(.5)
    assert client.get("/api/v1/health").status_code==200
    endpoint="/api/v1/analyze"
    def scan(mode):
        data={"mode":mode,"content":"https://example.com" if mode=="website" else "Share your password"}
        if mode in ("screenshot","pdf"):
            data.update(extraction="browser",confidence="0.95")
        result=client.post(endpoint,files={name:(None,value) for name,value in data.items()})
        assert result.status_code==200,result.status_code
        assert result.json()["scanType"]==mode
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(scan,["text","website","screenshot","pdf","email","job-offer"]*4))
    assert client.post("/api/v1/assistant/chat",json={"question":"recruiter"}).json()["source"]
    assert client.post(endpoint,files={"file":("test.pdf",b"x"*530001,"application/pdf")}).status_code==413
    # A fixed-minute window can roll over just before the final probe.
    for _ in range(27):
        if client.post(endpoint,json={}).status_code==429:
            break
    else:
        raise AssertionError("Quota was not enforced")
    print("Health, SVM readiness, 24 scans, guidance, request size and quota passed")
