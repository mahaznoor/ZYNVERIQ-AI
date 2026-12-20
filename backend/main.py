import logging, os, ipaddress
from fastapi.exceptions import RequestValidationError
import subprocess, sys, json, re, math, time, uuid
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic_settings import BaseSettings
from pydantic import Field
from engine import detect
from intel import parse_mail, additional
from reputation import lookup

class Settings(BaseSettings):
    urlhaus_key: str = Field('', repr=False)
    model_config = {"hide_input_in_errors": True}
    rdap_enabled: bool = False
    groq_api_key: str = Field('', repr=False)
    groq_model: str = "openai/gpt-oss-20b"
    vt_key: str = Field('', repr=False)
    origin: str = "http://localhost:3000"
    server_extraction: bool = True
    railway_ingress: bool = False
    global_rpm: int = Field(240, gt=0)
    rpm: int = Field(60, gt=0)
    spam_weight: int = Field(30, ge=0, le=100)

cfg = Settings(_env_file=".env")
path = Path(__file__).with_name("svm-model.json")
if not path.exists():
    path = path.with_name("model.json")
model = json.loads(path.read_text()) if path.exists() else None
app = FastAPI()
from guidance import Question, answer
from starlette.formparsers import MultiPartParser

# Keep uploads in memory up to the enforced request cap.
MultiPartParser.spool_max_size = 10600000

@app.post("/api/v1/assistant/chat")
@app.post("/api/v1/report/explain")
def assistant(payload: Question):
    return answer(payload,cfg.groq_api_key,cfg.groq_model)

@app.exception_handler(RequestValidationError)
async def validation_error(request, exc):
    return JSONResponse({"detail":"Invalid request"},422)

counts = Counter()
minute = 0

@app.middleware("http")
async def guard(request: Request, call_next):
    response = await enforce_limits(request, call_next)
    if cfg.origin.startswith("https://"):
        response.headers["Strict-Transport-Security"] = "max-age=31536000"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers['Cache-Control'] = 'no-store'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Referrer-Policy'] = 'no-referrer'
    return response

async def enforce_limits(request, call_next):
    global minute
    if request.method == "POST":
        multipart = request.headers.get("content-type","").lower().startswith("multipart/form-data")
        limit = (10600000 if cfg.server_extraction else 530000) if multipart else 65536
        now = int(time.monotonic()/60)
        if now != minute:
            counts.clear()
            minute = now
        key = request.client.host if request.client else "unknown"
        if cfg.railway_ingress:
            try:
                key = str(ipaddress.ip_address(request.headers.get("x-real-ip","")))
            except ValueError:
                pass
        counts[None] += 1
        if counts[None] <= cfg.global_rpm:
            counts[key] += 1
        if counts[None] > cfg.global_rpm or counts[key] > cfg.rpm:
            return JSONResponse({"detail":"Rate limit exceeded"},429,headers={"Retry-After":str(60-int(time.monotonic())%60)})
        size = request.headers.get("content-length","")
        if not size.isdecimal() or len(size)>8 or int(size)>limit:
            return JSONResponse({"detail":"Request exceeds limit or missing length"},413)
        data = bytearray()
        async for chunk in request.stream():
            data.extend(chunk)
            if len(data)>limit:
                return JSONResponse({"detail":"Request exceeds limit"},413)
        request._body = bytes(data)
    response = await call_next(request)
    logging.getLogger("uvicorn.error").info(json.dumps({"event":"response","status":response.status_code,"method":request.method}))
    return response

app.add_middleware(CORSMiddleware,allow_origins=[cfg.origin],allow_methods=["GET","POST"],allow_headers=["Content-Type"])

@app.get("/api/v1/health")
@app.get("/api/v1/ready")
def health():
    return {"rules":True,"sms":model is not None}

def spam(content: str) -> bool:
    bias, weights = model
    counts = Counter(re.findall(r"\b\w\w+\b", content.lower()))
    values = [(n*weights[w][0],weights[w][1]) for w,n in counts.items() if w in weights]
    norm = math.sqrt(sum(x*x for x,_ in values))
    return bool(norm and bias+sum(x*w for x,w in values)/norm>0)

def analyze(mode: str, content: str, consent: bool=False):
    start = time.perf_counter()
    if mode in ("pdf","screenshot"):
        raise HTTPException(503,"File extraction unavailable")
    if mode not in ("text","website","email","job-offer") or not isinstance(content,str) or not 1<=len(content.strip())<=12000:
        raise HTTPException(422,"Invalid mode or content")
    try:
        hits = detect(mode,content.strip())
    except ValueError:
        raise HTTPException(422,"Invalid URL") from None
    reputation = lookup(content.strip(), consent, cfg.vt_key) if mode=="website" else None
    completed = []
    if reputation:
        reputation["sources"]=additional(reputation["domain"],consent,cfg.urlhaus_key,cfg.rdap_enabled)
        completed = [row["source"] for row in [reputation, *reputation["sources"]]
                     if row["status"] in ("available", "no record")]
        if reputation["sources"][0].get("urlCount",0)>0:
            hits.append(("URLhaus history","URLhaus recorded URL history for this host. Current activity is unverified.","Avoid the link pending investigation.",45))
    if reputation and reputation.get("malicious"):
        hits.append(("Domain reputation",f"VirusTotal malicious votes: {reputation['malicious']}","Avoid interacting pending independent review.",60))
    use = mode=="text" and model is not None
    if use and spam(content):
        hits.append(("SMS spam pattern","Positive SMS classifier signal","Check the sender through another channel.",cfg.spam_weight))
    score = min(100,sum(h[3] for h in hits))
    level = "critical" if score>=85 else "high" if score>=55 else "moderate" if score>=25 else "low" if score else "inconclusive"
    findings = [dict(title=name,category=name,evidence=e[:180],recommendation=tip,explanation=tip,
                     severity="high" if weight>=45 else "moderate") for name,e,tip,weight in hits]
    return dict(reputation=reputation,scanId=str(uuid.uuid4()),scanType=mode,status="partial",riskScore=score,riskLevel=level,
        summary=f"{len(hits)} indicator{'s' if len(hits)!=1 else ''} found. Coverage is partial. Sender authentication is unverified.",
        findings=findings,availableEngines=["rules","url"]+completed+(["sms"] if use else []),
        unavailableEngines=["ocr","pdf"]+([] if completed else ["reputation"])+([] if use else ["sms"]),
        modelVersion=("uci-sms-svm-v1" if path.name.startswith("svm") else "uci-sms-lr-v1") if use else None,
        confidence=dict(score=score,explanation="Heuristic risk points out of 100. This is not a probability or a guarantee of safety."),
        generatedAt=datetime.now(timezone.utc),processingMs=round((time.perf_counter()-start)*1000,3))

@app.post("/api/v1/analyze")
@app.post("/api/v1/scan/screenshot")
@app.post("/api/v1/scan/document")
async def submit(request: Request):
    async with request.form(max_files=1,max_fields=4) as form:
        mode = {"document":"pdf","screenshot":"screenshot"}.get(request.url.path.split("/")[-1], form.get("mode"))
        if mode=="email" and "file" in form:
            file=form["file"]
            if getattr(file,"content_type",None) not in ("message/rfc822","application/octet-stream","text/plain") or file.size>512000:
                raise HTTPException(422,"Invalid email")
            try:
                text,attachments=parse_mail(await file.read())
            except (ValueError,LookupError,TypeError,RecursionError,AttributeError,IndexError):
                raise HTTPException(422,"Invalid email")
            report=analyze(mode,text)
            report["attachmentTypes"]=attachments
            return report
        if mode not in ("pdf","screenshot"):
            from starlette.concurrency import run_in_threadpool
            return await run_in_threadpool(analyze,mode,form.get("content"),form.get("consent")=="yes")
        if form.get("extraction") == "browser":
            if "file" in form:
                raise HTTPException(422,"Unexpected file")
            try:
                confidence = float(form["confidence"]) if "confidence" in form else None
                if (mode=="screenshot" and confidence is None) or (confidence is not None and not 0 <= confidence <= 1):
                    raise ValueError
            except (TypeError, ValueError):
                raise HTTPException(422,"Invalid OCR confidence") from None
            return file_report(mode,form.get("content"),confidence,time.perf_counter(),"browser")
        if not cfg.server_extraction:
            raise HTTPException(422,"Extract files in the browser")
        file = form.get("file")
        allowed = ["application/pdf"] if mode=="pdf" else ["image/png","image/jpeg","image/webp"]
        if getattr(file,"content_type",None) not in allowed or file.size>10485760:
            raise HTTPException(422,"Invalid upload")
        from starlette.concurrency import run_in_threadpool
        return await run_in_threadpool(process_file,mode,file.content_type,await file.read())

from threading import BoundedSemaphore
slots = BoundedSemaphore(2)

def process_file(mode: str, mime: str, data: bytes):
    if not slots.acquire(blocking=False):
        raise HTTPException(503,"Extraction capacity reached")
    try:
        return extract_report(mode,mime,data)
    finally:
        slots.release()

def extract_report(mode: str, mime: str, data: bytes):
    start = time.perf_counter()
    try:
        result = subprocess.run([sys.executable,"-I",str(path.with_name("extract.py")),mime],
            input=data,capture_output=True,timeout=24,check=True,
            env={k:v for k,v in os.environ.items() if k.upper() in {"PATH","SYSTEMROOT","WINDIR","TEMP","TMP","HOME","USERPROFILE","LOCALAPPDATA","APPDATA","LANG"}})
        text, confidence = json.loads(result.stdout)
    except subprocess.TimeoutExpired:
        raise HTTPException(504,"Extraction timed out")
    except (ValueError,subprocess.CalledProcessError):
        raise HTTPException(422,"Unreadable, encrypted or unsupported file")
    return file_report(mode,text,confidence,start,"server")

def file_report(mode, text, confidence, start, source):
    report = analyze("email",text)
    report["extractionSource"] = source
    report.update(scanType=mode,extractedText=text,ocrConfidence=confidence,
                  processingMs=round((time.perf_counter()-start)*1000,2))
    for name in (["pdf"] if mode=="pdf" else []) + (["ocr"] if confidence is not None else []):
        report["availableEngines"].append(name)
        report["unavailableEngines"].remove(name)
    report["summary"] += " Extraction can miss content. Authenticity was not verified."
    if confidence is not None and confidence<0.8:
        report["summary"] += " Low OCR confidence. Check the extracted text."
    return report

def register(route: str, mode: str):
    @app.post("/api/v1/scan/"+route)
    def scan(payload: dict):
        return analyze(mode,payload.get("content"),payload.get("consent") is True)

for route,mode in zip(["text","url","email","job"],["text","website","email","job-offer"]):
    register(route,mode)
