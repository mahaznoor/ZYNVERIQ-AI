from intel import additional
from test_api import client
import httpx

def test_sources():
    def mock(req):
        assert req.url.host in ("rdap.verisign.com","urlhaus-api.abuse.ch")
        return httpx.Response(200,json={"events":[],"query_status":"ok","url_count":"2"})
    assert additional("a.com",True,"test",True,httpx.MockTransport(mock))[0]["urlCount"]==2
    assert additional("127.0.0.1",True,"test",True)[0]["status"]=="blocked"
    assert additional("a.com",False,"test",True)[1]["status"]=="consent required"

def test_sender():
    msg='From: "support@example.org" <other@example.net>\n\nHello'
    r=client.post("/api/v1/scan/email",json={"content":msg})
    assert r.json()["findings"][0]["title"]=="Sender display mismatch"

def test_mail():
    data=b"From: Alice <a@x.org>\nReply-To: b@y.org\nAuthentication-Results: mx; spf=fail\n\nShare your password"
    r=client.post("/api/v1/analyze",data={"mode":"email"},files={"file":("mail.eml",data,"message/rfc822")})
    assert len(r.json()["findings"])>=3
    assert client.post("/api/v1/analyze",data={"mode":"email"},files={"file":("a.eml",b"bad","message/rfc822")}).status_code==422

def test_provider_failures_and_redaction(monkeypatch, caplog):
    import main
    from reputation import lookup
    import logging
    caplog.set_level(logging.INFO)
    secret = "fixture-credential-for-tests"
    for key in ("vt_key","urlhaus_key","groq_api_key"):
        monkeypatch.setattr(main.cfg,key,secret)
    assert secret not in repr(main.cfg)
    def timeout(request):
        raise httpx.ReadTimeout("synthetic timeout")
    for code,status in [(429,"quota exceeded"),(403,"access denied"),(None,"timed out"),(502,"unavailable")]:
        calls = []
        def respond(request):
            calls.append(request.url.host)
            return timeout(request) if code is None else httpx.Response(code)
        transport = httpx.MockTransport(respond)
        assert lookup("https://example.com",True,secret,transport)["status"]==status
        assert all(x["status"]==status for x in additional("example.com",True,secret,True,transport))
        assert len(calls)==(6 if code==502 else 3)
    assert secret not in caplog.text

def test_partial_report(monkeypatch, caplog):
    import main
    import logging
    caplog.set_level(logging.INFO)
    monkeypatch.setattr(main,"lookup",lambda *args:dict(domain="example.com", source="VirusTotal",status="quota exceeded"))
    monkeypatch.setattr(main,"additional",lambda *args:[
        dict(source="URLhaus", status="available", urlCount=6),
        dict(source="Verisign RDAP", status="timed out")])
    response=client.post("/api/v1/scan/url",json={"content":"https://example.com/private-synthetic-path","consent":True})
    report=response.json()
    assert "URLhaus" in report["availableEngines"]
    assert "VirusTotal" not in report["availableEngines"]
    assert any(hit["title"]=="URLhaus history" for hit in report["findings"])
    assert "private-synthetic-path" not in caplog.text
