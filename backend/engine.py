import re
import unicodedata
from languages import local_hits
import ipaddress
from urllib.parse import urlsplit

RULES = [
    ("Upfront fee", r"\b(pay|send|deposit)\b.{0,45}\b(fee|deposit|advance|upfront)\b", "Payment is requested before delivery. Verify the recipient independently.", 45),
    ("Recruitment pressure", r"\b(hired|job offer|selected)\b.{0,65}(no interview|without interview|pay |fee\b)", "Check the vacancy through the employer's official careers page.", 40),
    ("Secret requested", r"\b(send|share|enter|confirm|provide|reply with)\b.{0,35}\b(otp|password|pin|verification code)\b", "A secret could grant account access. Do not disclose it.", 70),
    ("Payment pressure", r"\b(buy|transfer|send|pay)\b.{0,40}(gift cards?|crypto|bitcoin|wire transfer)", "These payments can be hard to reverse. Pause the transaction.", 55),
    ("Time pressure", r"(act now|within \d+ (minutes|hours)|immediate action|urgent.{0,30}required)", "Short deadlines discourage checking. Take time to verify.", 15),
    ("Reward claim", r"(won|claim|guaranteed).{0,35}(prize|lottery|\$\d|returns)", "Confirm the promotion before responding.", 35),
    ("Account lure", r"(bank|support|account).{0,65}(suspended|verify|click|locked)", "The sender may be impersonating support. Open the official app independently.", 35),
    ("Link request", r"(click|follow|open).{0,25}(link|https?://).{0,40}(verify|login|sign in)", "Avoid signing in through supplied links.", 30),
]

def inspect_url(raw: str) -> list[tuple[str,str,str,int]]:
    parts = urlsplit(raw if "://" in raw else "https://" + raw)
    host = parts.hostname
    if not host or parts.scheme not in ("http","https") or re.search(r"[\s\\]", raw) or parts.port == 0:
        raise ValueError()
    out = []
    if host in {"bit.ly","tinyurl.com","t.co","is.gd"}:
        out.append(("Shortened link",host,"The final destination is hidden. Request a direct link.",20))
    if len(raw)>300 or raw.count("%")>5 or "//" in parts.path:
        out.append(("Obscured destination",host,"Inspect unusual encoding and redirects before proceeding.",20))
    if "@" in parts.netloc:
        out.append(("Embedded user information", "@", "The destination follows the @ sign. Check the actual hostname.", 55))
    try:
        ipaddress.ip_address(host)
    except ValueError:
        ascii_host = host.encode("idna").decode()
        if "." not in ascii_host or not re.fullmatch(r"[a-zA-Z0-9.-]+", ascii_host):
            raise ValueError()
        if "xn--" in ascii_host or host.count(".") >= 4:
            out.append(("Unusual domain", ascii_host, "Check domain spelling and ownership independently.", 20))
    else:
        out.append(("Numeric host", host, "A numeric address obscures the organization. Verify ownership.", 25))
    return out

def detect(mode: str, content: str) -> list[tuple[str,str,str,int]]:
    if mode == "website":
        return inspect_url(content)
    content=unicodedata.normalize('NFKC',content)
    hits = list(local_hits(content))
    for name, pattern, tip, weight in RULES:
        match = re.search(pattern, content, re.I)
        if match and not re.search(r"(never|do not|don't)\s*$", content[:match.start()], re.I):
            hits.append((name, match.group(), tip, weight))
    if mode == "email":
        from email.utils import parseaddr
        sender = re.search(r"^From:[ \t]*([^\r\n]{1,320})",content,re.I|re.M)
        if sender:
            name,address=parseaddr(sender.group(1))
            if "@" in name and name.casefold()!=address.casefold():
                hits.append(("Sender display mismatch",sender.group(1),"The displayed address differs from the mailbox. Verify the sender independently.",40))
            if "@" not in address:
                hits.append(("Incomplete sender",sender.group(1),"The From header lacks a complete mailbox. Check the original email.",15))
        for auth in re.findall(r"^Authentication-Results:.*?((?:spf|dkim|dmarc)=fail)", content,re.I|re.M):
            hits.append(("Reported authentication failure",auth,"Headers can be forged. Confirm with your mail provider.",25))
        domains = {k.lower(): v.lower() for k,v in re.findall(r"^(From|Reply-To):[^\n@]*@([\w.-]+)", content, re.I|re.M)}
        if len(domains)==2 and len(set(domains.values()))>1:
            hits.append(("Reply address mismatch", str(domains), "Replies go to another domain. Verify the sender separately.", 35))
    for link in re.findall(r"https?://\S+", content)[:10]:
        try:
            for hit in inspect_url(link):
                if hit not in hits:
                    hits.append(hit)
        except ValueError:
            continue
    return hits
