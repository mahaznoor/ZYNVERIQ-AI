from types import SimpleNamespace
import time
from test_api import client
from main import cfg,counts

def test_privacy_and_origin():
    endpoint="/api/v1/assistant/chat"
    r=client.post(endpoint,json={"question":{"secret":"hidden"}},headers={"origin":"https://foreign.invalid"})
    assert r.status_code==422 and "hidden" not in r.text
    assert "access-control-allow-origin" not in r.headers
    assert r.headers["cache-control"]=="no-store"
    preflight=client.options(endpoint,headers={"Origin":cfg.origin,"Access-Control-Request-Method":"POST"})
    assert preflight.headers["access-control-allow-origin"]==cfg.origin

def test_rate(monkeypatch):
    counts.clear()
    monkeypatch.setattr("main.time", SimpleNamespace(monotonic=lambda:120,perf_counter=time.perf_counter))
    monkeypatch.setattr(cfg,"rpm",1)
    for status in (200,429):
        r=client.post("/api/v1/scan/text",json={"content":"test"},headers={"X-Forwarded-For":str(status)})
        assert r.status_code==status
        assert r.headers["cache-control"]=="no-store"
        if status==429:
            assert 1<=int(r.headers["retry-after"])<=60
    counts.clear()

def test_large_upload_stays_in_memory(monkeypatch):
    from starlette.datastructures import UploadFile
    read = UploadFile.read
    observed = []

    async def checked_read(upload, *args, **kwargs):
        observed.append(upload.file._rolled)
        return await read(upload, *args, **kwargs)

    monkeypatch.setattr(UploadFile, "read", checked_read)
    response = client.post("/api/v1/scan/document", files={
        "file": ("synthetic.pdf", b"x" * 1500000, "application/pdf")
    })
    assert observed == [False]
    assert response.status_code == 422
    assert response.headers["cache-control"] == "no-store"
