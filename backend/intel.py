from datetime import datetime, timezone
from email import policy
from email.parser import BytesParser
import re, time
import httpx

def parse_mail(data: bytes):
    if len(data)>512000 or data.lower().count(b"content-type:")>60:
        raise ValueError()
    msg=BytesParser(policy=policy.default).parsebytes(data)
    if not msg.get("From") or msg.defects:
        raise ValueError()
    body=msg.get_body(preferencelist=("plain","html"))
    headers="\n".join(f"{name}: {msg[name]}" for name in ("From","Reply-To","Subject","Authentication-Results") if msg[name])
    text=headers+"\n"+(body.get_content() if body else "")
    if len(text)>12000:
        raise ValueError()
    return text, [str(part.get_content_type())[:80] for part in msg.iter_attachments()][:20]

def additional(host,consent,key,rdap,transport=None):
    results=[]
    valid=re.fullmatch(r"(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}",host)
    for source,enabled in (("URLhaus",bool(key)),("Verisign RDAP",rdap and host.endswith((".com",".net")))):
        item=dict(source=source,status="unavailable")
        results.append(item)
        if not enabled:
            continue
        if not consent:
            item.update(status="consent required")
            continue
        if not valid or host.split(".")[-1] in {"internal","local","localhost","lan","home","test","invalid","example","arpa","onion"}:
            item.update(status="blocked")
            continue
        item["checkedAt"]=datetime.now(timezone.utc).isoformat()
        with httpx.Client(timeout=2,follow_redirects=False,trust_env=False,transport=transport) as client:
            for attempt in range(2):
                try:
                    if source=="URLhaus":
                        r=client.post("https://urlhaus-api.abuse.ch/v1/host/",data={"host":host},headers={"Auth-Key":key})
                    else:
                        domain=".".join(host.split(".")[-2:])
                        r=client.get(f"https://rdap.verisign.com/{domain.split('.')[-1]}/v1/domain/{domain}")
                    if r.status_code in (401,403):
                        item.update(status="access denied")
                        break
                    if source=="Verisign RDAP" and r.status_code==404:
                        item.update(status="no record")
                        break
                    if r.status_code==429:
                        item.update(status="quota exceeded")
                        break
                    r.raise_for_status()
                    obj=r.json()
                    if source=="URLhaus":
                        if obj["query_status"]=="no_results":
                            item.update(status="no record")
                        elif obj["query_status"]=="ok":
                            item.update(status="available",urlCount=int(obj["url_count"]))
                    else:
                        date=next((e["eventDate"] for e in obj["events"] if e["eventAction"]=="registration"),None)
                        item.update(status="available",registration=str(date)[:35] if date else None)
                    break
                except httpx.TimeoutException:
                    item.update(status="timed out")
                    break
                except (httpx.HTTPError,ValueError,KeyError,TypeError,OverflowError):
                    if not attempt:
                        time.sleep(.15)
    return results
