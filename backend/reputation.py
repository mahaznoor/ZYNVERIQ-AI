import re, time, httpx
from datetime import datetime, timezone
from urllib.parse import urlsplit

def lookup(url: str, consent: bool, key: str, transport=None):
    host = urlsplit(url if "://" in url else "https://"+url).hostname.encode("idna").decode().lower()
    report = dict(domain=host, source="VirusTotal", status="unavailable")
    if not key:
        return report
    if not consent:
        return dict(report,status="consent required")
    if (not re.fullmatch(r"(?:[a-z0-9][a-z0-9-]{0,62}\.)+[a-z]{2,63}",host)
            or host.split(".")[-1] in {"internal","local","localhost","lan","home","test","invalid","example","arpa"}
            or host.endswith("metadata.google.internal")):
        return dict(report,status="blocked")
    # The submitted host is only a path segment. Never resolve or connect to it.
    report["checkedAt"] = datetime.now(timezone.utc).isoformat()
    try:
        with httpx.Client(transport=transport, follow_redirects=False, trust_env=False,timeout=3) as client:
            for attempt in range(2):
                response=client.get("https://www.virustotal.com/api/v3/domains/"+host,headers={"x-apikey":key})
                if response.status_code in (401, 403):
                    return dict(report,status="access denied")
                if response.status_code==404:
                    return dict(report,status="no record")
                if response.status_code==429:
                    return dict(report,status="quota exceeded")
                if response.status_code>=500 and not attempt:
                    time.sleep(.2)
                    continue
                response.raise_for_status()
                stats=response.json()["data"]["attributes"]["last_analysis_stats"]
                return dict(report,status="available",malicious=int(stats["malicious"]),suspicious=int(stats["suspicious"]))
    except httpx.TimeoutException:
        return dict(report,status="timed out")
    except (httpx.HTTPError,KeyError,TypeError,ValueError,OverflowError):
        return report
