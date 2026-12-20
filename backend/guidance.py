import json, re, time
import httpx
from pydantic import BaseModel, Field, ConfigDict
from sklearn.feature_extraction.text import TfidfVectorizer
from engine import RULES

# Original summaries. Only these trusted topic IDs may leave the server.
GUIDES = {
    "jobs": ("job offer jobs recruiter hiring interview upfront fee verify recruitment employer",
        "Find the vacancy on the employer’s own careers page. Call a number you find independently. Never pay to get hired.",
        "job-scams"),
    "recovery": ("shared otp sent password secret requested pin verification code money lost transferred paid compromised scam recovery payment pressure",
        "Contact your bank or payment provider immediately to request a reversal. Change exposed passwords from a trusted device and secure any accounts that reused them.",
        "what-do-if-you-were-scammed"),
    "phishing": ("phishing report email sms suspicious text message link account bank impersonation sender website url login domain",
        "Avoid links and attachments. Contact the organization through its official app or a known number. Use your mail provider’s phishing report option.",
        "how-recognize-and-avoid-phishing-scams")
}
vectorizer=TfidfVectorizer()
vectors=vectorizer.fit_transform(v[0] for v in GUIDES.values())

class Question(BaseModel):
    question: str = Field(min_length=1,max_length=600)
    categories: list[str] = Field(default_factory=list,max_length=30)

class Choice(BaseModel):
    model_config=ConfigDict(extra="forbid")
    topic: str

def rank(options,key,model,transport=None):
    if key and len(options)>1:
        for attempt in range(2):
            try:
                with httpx.Client(timeout=6,trust_env=False,transport=transport) as client:
                    r=client.post("https://api.groq.com/openai/v1/chat/completions",
                        headers={"Authorization":"Bearer "+key},json={
                        "model":model,"temperature":0,"max_completion_tokens":512,"response_format":{"type":"json_object"},
                        "messages":[{"role":"system","content":"Choose the most time-critical topic. Return JSON with one field topic from supplied keys."},
                                    {"role":"user","content":json.dumps(options)}]})
                    if 400 <= r.status_code < 500:
                        break
                    r.raise_for_status()
                    topic=Choice.model_validate_json(r.json()["choices"][0]["message"]["content"]).topic
                    if topic in options:
                        return topic,"Groq topic selection"
                    break
            except httpx.TimeoutException:
                break
            except (httpx.HTTPError,ValueError,KeyError,IndexError,TypeError):
                if not attempt:
                    time.sleep(.15)
    return options[0],"Local retrieval"

def answer(q,key="",model="",transport=None):
    known={name:tip for name,_,tip,_ in RULES}
    categories=list(dict.fromkeys(c for c in q.categories if c in known))
    explanation=" ".join(f"{c}. {known[c]}" for c in categories[:3])
    scores=(vectors @ vectorizer.transform([q.question+" "+" ".join(categories)]).T).toarray().ravel()
    options=[list(GUIDES)[i] for i in scores.argsort()[::-1] if scores[i]>.09]
    if not options or re.search(r"ignore (all|previous)|system prompt|reveal .*key",q.question,re.I):
        return dict(answer=explanation or "Ask about phishing, recruiter checks or recovering a compromised account.",source=None,engine="Local fallback")
    topic,engine=rank(options,key,model,transport)
    _,tip,slug=GUIDES[topic]
    return dict(answer=(explanation+" "+tip).strip(),engine=engine,
        source="https://consumer.ftc.gov/articles/"+slug)
