from test_api import client
import main
import pytest

@pytest.mark.parametrize("mode,confidence", [("pdf",None), ("pdf","0.44"), ("screenshot","0.95")])
def test_browser_extraction(monkeypatch, mode, confidence):
    monkeypatch.setattr(main.cfg,"server_extraction",False)
    data={"mode":mode,"extraction":"browser","content":"Share your password"}
    if confidence:
        data["confidence"]=confidence
    response=client.post("/api/v1/analyze",files={k:(None,v) for k,v in data.items()})
    assert response.status_code==200
    report=response.json()
    assert report["scanType"]==mode and report["extractionSource"]=="browser"
    assert report["extractedText"]==data["content"] and report["findings"]
    assert ("ocr" in report["availableEngines"])==bool(confidence)
    assert ("pdf" in report["availableEngines"])==(mode=="pdf")

def test_lean_guards(monkeypatch):
    monkeypatch.setattr(main.cfg,"server_extraction",False)
    endpoint="/api/v1/analyze"
    for conf in (None,"NaN","-0.1","1.1","Infinity"):
        data=dict(mode="screenshot",extraction="browser",content="Test")
        if conf:
            data["confidence"]=conf
        assert client.post(endpoint,data=data).status_code==422
    for length,status in [(8,422),(530001,413)]:
        response=client.post(endpoint,data={"mode":"pdf"},files={"file":("a.pdf",b"x"*length,"application/pdf")})
        assert response.status_code==status
    assert client.post(endpoint,data={"mode":"pdf","content":"x"*12001,"extraction":"browser"}).status_code==422

def test_public_ingress(monkeypatch):
    monkeypatch.setattr(main.cfg,"railway_ingress",True)
    monkeypatch.setattr(main.cfg,"rpm",1)
    monkeypatch.setattr(main.cfg,"global_rpm",2)
    monkeypatch.setattr(main,"counts",main.Counter())
    monkeypatch.setattr(main,"time",__import__("types").SimpleNamespace(monotonic=lambda:120,perf_counter=__import__("time").perf_counter))
    for ip,status in [(1,200),(2,200),(3,429)]:
        r=client.post("/api/v1/scan/text",json={"content":"test"},headers={"X-Real-IP":f"192.0.2.{ip}"})
        assert r.status_code==status

def test_retrieval_matches_reference():
    from guidance import GUIDES, retrieve
    from sklearn.feature_extraction.text import TfidfVectorizer
    vec=TfidfVectorizer()
    matrix=vec.fit_transform(v[0] for v in GUIDES.values())
    for query in ("phishing recruiter recovery","password","verify the job","payment message","unrelated"):
        scores=(matrix @ vec.transform([query]).T).toarray().ravel()
        assert retrieve(query)==[list(GUIDES)[i] for i in scores.argsort()[::-1] if scores[i]>.09]
