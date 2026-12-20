from fastapi.testclient import TestClient
from main import app
import pytest

client = TestClient(app)

@pytest.mark.parametrize("mode,route,msg",[
 ("text","text","share your OTP"),
 ("website","url","https://bank.example@fake.example"),
 ("job-offer","job","Job offer without interview"),
 ("email","email","From: x@a.example\nReply-To: b@b.example")])
def test_both(mode,route,msg):
    a = client.post("/api/v1/analyze",files={"mode":(None,mode),"content":(None,msg)})
    b = client.post("/api/v1/scan/"+route,json={"content":msg})
    assert a.json()["findings"] == b.json()["findings"] != []

def test_limits():
    assert client.post("/api/v1/analyze",content="a"*70000).status_code==413
    assert client.post("/api/v1/scan/url",json={"content":"javascript:abc"}).status_code==422
    assert client.post("/api/v1/scan/text",json={"content":" "}).status_code==422
    assert client.get("/api/v1/ready").json()["rules"]

def test_reputation():
    import httpx
    from reputation import lookup
    calls=[]
    def respond(req):
        calls.append(req)
        return httpx.Response(429)
    transport=httpx.MockTransport(respond)
    for host in ("127.0.0.1","10.1.1.1","169.254.169.254","[::1]","metadata.google.internal","localhost"):
        assert lookup(host,True,"key",transport)["status"]=="blocked"
    assert lookup("example.com",False,"key",transport)["status"]=="consent required"
    assert not calls
    assert lookup("https://example.com/private?secret",True,"key",transport)["status"]=="quota exceeded"
    assert str(calls[0].url)=="https://www.virustotal.com/api/v3/domains/example.com"
    for code,status in [(302,"unavailable"),(200,"available")]:
        def provider(req):
            return httpx.Response(code,headers={"location":"http://localhost"},json={"data":{"attributes":{"last_analysis_stats":{"malicious":1,"suspicious":0}}}})
        assert lookup("example.com",True,"key",httpx.MockTransport(provider))["status"]==status
