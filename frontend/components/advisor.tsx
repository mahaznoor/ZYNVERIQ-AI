import {useLanguage} from "./language";
import { useState } from "react";
import type { InvestigationReport } from "../lib/api";

type Reply = { question:string; answer:string; source?:string; engine:string };
export function Advisor({report,l}:{l:string[];report:InvestigationReport|null}) {
  const {translated}=useLanguage();
  const [messages,setMessages]=useState<Reply[]>([]);
  const [busy,setBusy]=useState(false);
  async function ask(question:string, explain=false) {
    if(!question.trim() || busy) return;
    setBusy(true);
    try {
      const base=process.env.NEXT_PUBLIC_API_BASE_URL;
      if(!base) throw Error();
      const res=await fetch(base.replace(/\/$/,"")+"/api/v1/"+(explain?"report/explain":"assistant/chat"),{
        method:"POST", headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(16000),
        body:JSON.stringify({question,categories:explain?report?.findings.slice(0,30).map(f=>f.title):[]})
      });
      if(!res.ok) throw Error();
      const data=await res.json();
      setMessages(prev=>[...prev.slice(-9),{...data,question}]);
    } catch {
      setMessages(prev=>[...prev.slice(-9),{question,answer:"Guidance unavailable. Try again later.",engine:"Offline"}]);
    } finally {setBusy(false);}
  }
  return <aside className="advisor" aria-label="Security assistant">
    <h3>{l[8]}</h3>
    <p>{translated?.chat ?? "Ask about phishing, job offers or account recovery. Leave out personal details. Optional Groq ranking receives topic names only."}</p>
    <div aria-live="polite">{messages.map((m,i)=><article key={i}><strong>{m.question}</strong><p>{m.answer}</p>
      <small>{m.engine} {m.source?.startsWith("https://consumer.ftc.gov/") && <a href={m.source} target="_blank" rel="noreferrer">FTC guidance ↗</a>}</small></article>)}</div>
    <form onSubmit={e=>{e.preventDefault(); const f=e.currentTarget; void ask(String(new FormData(f).get("question"))); f.reset();}}>
      <input name="question" aria-label="Security question" maxLength={600} required placeholder="How can I verify a recruiter?" />
      <button disabled={busy}>{busy?"Checking…":l[9]}</button>
      {report && <button type="button" disabled={busy} onClick={()=>ask("Explain my report",true)}>{l[10]}</button>}
      <button type="button" disabled={busy} onClick={()=>setMessages([])}>{l[11]}</button>
    </form>
  </aside>;
}
