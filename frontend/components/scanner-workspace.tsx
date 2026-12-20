"use client";
import { labels, words, ReportTools } from "./report-tools";
import {useLanguage} from "./language";
import { Advisor } from "./advisor";

import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CircleHelp,
  Download,
  FileImage,
  FileText,
  Globe2,
  LoaderCircle,
  Mail,
  MessageSquareText,
  ScanSearch,
  ShieldCheck,
  Trash2,
  BriefcaseBusiness,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  analyzeInput,
  AnalysisApiError,
  type InvestigationReport,
  type ScanMode,
} from "@/lib/api";

interface ModeDefinition {
  id: ScanMode;
  label: string;
  description: string;
  placeholder?: string;
  Icon: LucideIcon;
}

const notices = {
  ur: {
    consent:"جانچ کے لیے صرف میزبان کا نام فعال سروسز VirusTotal، URLhaus اور Verisign RDAP سے شیئر کریں۔",
    privacy:"رازداری", send:"مواد بھیجنے پر تجزیے کی سروس کو ملتا ہے۔ اسے محفوظ رکھنے کی پالیسی اس سروس کی ہے۔",
    offline:"تجزیے کی سروس مقرر نہیں۔ مواد نہیں بھیجا جائے گا۔",
    choose:"فائل منتخب کریں", ready:"رپورٹ تیار ہے", invalid:"درج کردہ معلومات دیکھیں اور دوبارہ کوشش کریں۔",
    file:"درست فائل منتخب کریں (زیادہ سے زیادہ 10 MB، ای میل 500 KiB)۔",
    rate:"درخواستوں کی حد پوری ہو گئی۔ ایک منٹ بعد کوشش کریں۔", url:"مکمل پتہ http:// یا https:// سے شروع کریں۔",
    error:"تجزیہ مکمل نہیں ہوا۔ بعد میں دوبارہ کوشش کریں۔"
  },
  hi: {
    consent:"जाँच के लिए केवल होस्ट का नाम सक्रिय सेवाओं VirusTotal, URLhaus और Verisign RDAP से साझा करें।",
    privacy:"गोपनीयता", send:"भेजने पर सामग्री विश्लेषण सेवा को मिलती है। वही तय करती है कि इसे कितने समय तक रखा जाए।",
    offline:"विश्लेषण सेवा उपलब्ध नहीं है। सामग्री नहीं भेजी जाएगी।",
    choose:"फ़ाइल चुनें", ready:"रिपोर्ट तैयार है", invalid:"जानकारी जाँचें और फिर कोशिश करें।",
    file:"सही फ़ाइल चुनें (अधिकतम 10 MB, ईमेल 500 KiB)।",
    rate:"अनुरोध सीमा पूरी हुई। एक मिनट बाद फिर कोशिश करें।", url:"पूरा पता http:// या https:// से शुरू करें।",
    error:"विश्लेषण पूरा नहीं हुआ। बाद में फिर कोशिश करें।"
  },
  ar: {
    consent:"شارك اسم المضيف فقط مع الخدمات المفعّلة VirusTotal وURLhaus وVerisign RDAP للتحقق من سمعته.",
    privacy:"الخصوصية", send:"عند الإرسال تتلقى خدمة التحليل المحتوى وتحدد مدة الاحتفاظ به.",
    offline:"لم يتم إعداد خدمة التحليل. لن يُرسل المحتوى.",
    choose:"اختر ملفًا", ready:"التقرير جاهز", invalid:"تحقق من المدخلات وحاول مجددًا.",
    file:"اختر ملفًا صالحًا بحد أقصى 10 MB أو 500 KiB للبريد.",
    rate:"بلغت الحد الأقصى للطلبات. حاول بعد دقيقة.", url:"أدخل عنوانًا كاملاً يبدأ بـ http:// أو https://.",
    error:"تعذر إكمال التحليل. حاول لاحقًا."
  }
};

const instructions = {
  ur: ["پیغام یہاں لکھیں", "اسکرین شاٹ منتخب کریں", "مکمل ویب پتہ درج کریں", "بھیجنے والے سمیت ای میل درج کریں", "پی ڈی ایف منتخب کریں", "ملازمت کی پیشکش درج کریں"],
  hi: ["संदेश यहाँ लिखें", "स्क्रीनशॉट चुनें", "पूरा वेब पता डालें", "प्रेषक सहित ईमेल डालें", "पीडीएफ चुनें", "नौकरी का प्रस्ताव डालें"],
  ar: ["أدخل الرسالة", "اختر لقطة شاشة", "أدخل عنوان الموقع كاملاً", "أدخل البريد مع بيانات المرسل", "اختر ملف PDF", "أدخل عرض العمل"],
};

const modes: ModeDefinition[] = [
  {
    id: "text",
    label: "Text & messages",
    description: "Paste a suspicious message or conversation.",
    placeholder: "Paste the message you want to examine…",
    Icon: MessageSquareText,
  },
  {
    id: "screenshot",
    label: "Screenshots",
    description: "Add an image of a suspicious message or page.",
    Icon: FileImage,
  },
  {
    id: "website",
    label: "Website URLs",
    description: "Enter the complete web address to investigate.",
    placeholder: "https://example.com",
    Icon: Globe2,
  },
  {
    id: "email",
    label: "Emails",
    description: "Paste an email, including sender and message headers if available.",
    placeholder: "From: sender@example.com\nSubject: …\n\nPaste the email content…",
    Icon: Mail,
  },
  {
    id: "pdf",
    label: "PDF documents",
    description: "Upload one PDF document, up to 10 MB.",
    Icon: FileText,
  },
  {
    id: "job-offer",
    label: "Job offers",
    description: "Share the job listing or recruiter message you received.",
    placeholder: "Paste the job offer, recruiter message, or listing details…",
    Icon: BriefcaseBusiness,
  },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const RISK_LABELS: Record<InvestigationReport["riskLevel"], string> = {
  low: "Low risk",
  moderate: "Moderate risk",
  high: "High risk",
  critical: "Critical risk",
  inconclusive: "Inconclusive",
};

function validateFile(file: File, mode: ScanMode): string | null {
  if (file.size === 0) return "This file is empty. Choose another file.";
  if (file.size > MAX_FILE_SIZE) return "Files must be 10 MB or smaller.";

  if (mode === "screenshot") {
    const extension = file.name.split(".").pop()?.toLowerCase();
    const allowedExtension = ["jpg", "jpeg", "png", "webp"].includes(extension ?? "");
    if (!IMAGE_TYPES.has(file.type) || !allowedExtension) {
      return "Choose a JPG, PNG, or WebP screenshot.";
    }
  }

  if (mode === "pdf") {
    if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
      return "Choose a PDF document.";
    }
  }

  return null;
}

function formatBytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadReport(report: InvestigationReport) {
  const blob = new Blob([JSON.stringify(report, null, 2)], {
    type: "application/json",
  });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `zynveriq-investigation-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
}

function DomainReputation({value}: {value: unknown}) {
  if (!value || typeof value !== "object") return null;
  const domain = value as Record<string, unknown>;
  const rows: unknown[] = [domain, ...(Array.isArray(domain.sources) ? domain.sources : [])];
  return (
    <details open className="domain-reputation">
      <summary>Domain reputation</summary>
      {typeof domain.domain === "string" && <p style={{overflowWrap:"anywhere"}}>{domain.domain}</p>}
      <ul>
        {rows.map((row, index) => {
          if (!row || typeof row !== "object") return null;
          const item = row as Record<string, unknown>;
          if (typeof item.source !== "string" || typeof item.status !== "string") return null;
          return <li key={index}>
            <strong>{item.source}</strong> &middot; {item.status}
            {typeof item.malicious === "number" && <span> &middot; {item.malicious} malicious votes</span>}
            {typeof item.suspicious === "number" && <span> &middot; {item.suspicious} suspicious votes</span>}
            {typeof item.urlCount === "number" && <span> &middot; {item.urlCount} recorded malware URLs</span>}
            {typeof item.registration === "string" && <span> &middot; Registered {item.registration.slice(0,10)}</span>}
            {typeof item.checkedAt === "string" && <small> &middot; Checked {new Date(item.checkedAt).toLocaleString()}</small>}
          </li>;
        })}
      </ul>
      <p>Missing records and zero detections do not establish safety.</p>
    </details>
  );
}

function ReportPanel({ report, title, l }: { l:string[]; title:string; report: InvestigationReport | null }) {
  return (
    <section className="report-panel" aria-labelledby="report-heading">
      <div className="report-header">
        <div>
          <h3 id="report-heading">{title}</h3>
          <p>Evidence and recommendations returned by the configured analysis service.</p>
        </div>
        <button
          className="export-button"
          type="button"
          onClick={() => report && downloadReport(report)}
          disabled={!report}
        >
          <Download size={13} aria-hidden="true" />
          {l[5]}
        </button>
      </div>
      {!report ? (
        <div className="report-empty" aria-live="polite">
          <ScanSearch size={25} aria-hidden="true" />
          <strong>No analysis report yet</strong>
          <p>
            Reports are provided only by a connected backend. No example results
            or fabricated risk scores are shown.
          </p>
        </div>
      ) : (
        <>
          <ReportTools l={l} report={report}/>
          <p className="report-summary-text">{report.summary}</p>
          {report.reputation != null && <DomainReputation value={report.reputation} />}
          {typeof report.extractedText === "string" && (
            <details>
              <summary>Extracted text {typeof report.ocrConfidence === "number" && "(OCR confidence " + Math.round(report.ocrConfidence * 100) + "%)"}</summary>
              <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{report.extractedText}</p>
            </details>
          )}
          <div className="report-summary">
            <div className="report-metric">
              <span>{l[1]}</span>
              <strong>{RISK_LABELS[report.riskLevel]}</strong>
            </div>
            <div className="report-metric">
              <span>{l[2]}</span>
              <strong>{report.confidence.score}/100</strong>
            </div>
            <div className="report-metric">
              <span>{l[3]}</span>
              <strong>
                {Number.isNaN(Date.parse(report.generatedAt))
                  ? report.generatedAt
                  : new Date(report.generatedAt).toLocaleString()}
              </strong>
            </div>
          </div>
          <p className="confidence-explanation">{report.confidence.explanation}</p>
          <div className="report-findings">
            <h4>{l[4]}</h4>
            {report.findings.length === 0 ? (
              <p className="empty-findings">No findings were returned by the analysis service.</p>
            ) : (
              report.findings.map((finding, index) => (
                <article className="finding-row" key={`${finding.title}-${index}`}>
                  <div>
                    <strong>{finding.title}</strong>
                    <br />
                    <span className="finding-severity">{finding.severity}</span>
                  </div>
                  <span>{finding.evidence}</span>
                  <span>
                    <strong>Next step: </strong>
                    {finding.recommendation}
                  </span>
                </article>
              ))
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default function ScannerWorkspace() {
  const {lang,setLang}=useLanguage();
  const t=words[lang];
  const notice = lang === "en" ? null : notices[lang];
  const l=labels[lang];
  const [history,setHistory]=useState<InvestigationReport[]>([]);
  const [revision,resetChat]=useState(0);
  const [mode, setMode] = useState<ScanMode>("text");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress,setProgress]=useState({label:"Preparing file",percent:0});
  const browser = process.env.NEXT_PUBLIC_EXTRACTION_MODE !== "server";
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<InvestigationReport | null>(null);
  const [status, setStatus] = useState<{ message: string; kind: "error" | "success" } | null>(
    null,
  );
  const fileInput = useRef<HTMLInputElement>(null);
  const selectedMode = modes.find((entry) => entry.id === mode) ?? modes[0];
  const instruction = lang === "en" ? selectedMode.description : instructions[lang][modes.indexOf(selectedMode)];
  const isFileMode = mode === "screenshot" || mode === "pdf";
  const apiConfigured = Boolean(process.env.NEXT_PUBLIC_API_BASE_URL);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), []);
  function cancelScan() {
    pending.current?.abort();
    setIsLoading(false);
    setReport(null);
    setStatus(null);
  }

  function chooseMode(nextMode: ScanMode) {
    cancelScan();
    setMode(nextMode);
    setFile(null);
    setPreviewUrl(null);
    setContent("");
    setReport(null);
    setStatus(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  function acceptFile(nextFile: File | undefined) {
    if (!nextFile) return;
    cancelScan();
    const error = validateFile(nextFile, mode);
    if (error) {
      setFile(null);
      setPreviewUrl(null);
      setReport(null);
      setStatus({ message: error, kind: "error" });
      if (fileInput.current) fileInput.current.value = "";
      return;
    }
    setFile(nextFile);
    setPreviewUrl(
      mode === "screenshot" && IMAGE_TYPES.has(nextFile.type)
        ? URL.createObjectURL(nextFile)
        : null,
    );
    setReport(null);
    setStatus(null);
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  }

  async function submitAnalysis(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);
    setReport(null);

    if (isFileMode && !file) {
      setStatus({ message: "Choose a file before starting an investigation.", kind: "error" });
      return;
    }
    if (!isFileMode && !file && !content.trim()) {
      setStatus({ message: "Add content before starting an investigation.", kind: "error" });
      return;
    }
    if (mode === "website") {
      try {
        const url = new URL(content.trim());
        if (url.protocol !== "https:" && url.protocol !== "http:") {
          throw new Error("Unsupported protocol");
        }
      } catch {
        setStatus({
          message: "Enter a complete website address beginning with https:// or http://.",
          kind: "error",
        });
        return;
      }
    }
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    setProgress({label:"Preparing file",percent:0});
    setIsLoading(true);
    const consent = mode==="website" && new FormData(event.currentTarget).has("consent");
    try {
      const local = browser && file && (mode==="screenshot" || mode==="pdf")
        ? await (await import("../lib/extract")).extract(file,mode,lang,request.signal,
            (label,percent)=>setProgress({label,percent}))
        : undefined;
      request.signal.throwIfAborted();
      if (local) setProgress({label:"Analyzing text",percent:100});
      const nextReport = await analyzeInput({
        mode,
        consent, browser:!!local, confidence:local?.confidence,
        file: local ? undefined : file ?? undefined,
        content: local?.content ?? (isFileMode ? undefined : content.trim()),
      }, request.signal);
      if (request.signal.aborted) return;
      setReport(nextReport);
      setHistory(prev=>[nextReport,...prev.slice(0,4)]);
      setStatus({ message: "Analysis report received from the configured backend.", kind: "success" });
    } catch (error: unknown) {
      if (request.signal.aborted) return;
      const message =
        error instanceof AnalysisApiError
          ? error.message
          : "The analysis request failed. Please try again.";
      setStatus({ message, kind: "error" });
    } finally {
      if (!request.signal.aborted) setIsLoading(false);
    }
  }

  return (
    <section lang={lang} dir={lang==="ar"||lang==="ur"?"rtl":"ltr"} className="scanner-section" id="scanner" aria-labelledby="scanner-heading">
      <div className="section-wrap">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Universal investigation</p>
            <h2 id="scanner-heading">{t[0]}</h2>
          </div>
          <p>
            {l[12]}
          </p>
        </div>

        <div className="report-tools">
          <select aria-label="Scanner language" value={lang} onChange={e=>setLang(e.target.value as keyof typeof words)}>
            <option value="en">English</option><option value="ur">اردو</option><option value="hi">हिन्दी</option><option value="ar">العربية</option>
          </select>
          <button onClick={()=>{chooseMode(mode);setHistory([]);resetChat(n=>n+1);}}>{t[8]}</button>
          {history.length>0 && <span>{t[9]}</span>}
          {history.map((r,i)=><button key={r.scanId??i} onClick={()=>{cancelScan();setReport(r);}}>{new Date(r.generatedAt).toLocaleTimeString()} · {r.scanType} · {r.riskLevel}</button>)}
        </div>
        <div className="scanner-shell">
          <div className="scanner-topline">
            <div className="scanner-title">
              <ScanSearch size={15} aria-hidden="true" />
              {l[0]}
            </div>
            <span className="privacy-note">
              <ShieldCheck size={13} aria-hidden="true" />
              {l[13]}
            </span>
          </div>

          <div className="mode-tabs" role="group" aria-label="Choose investigation type">
            {modes.map(({ id, Icon }, index) => (
              <button
                className="mode-tab"
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => chooseMode(id)}
              >
                <Icon size={16} aria-hidden="true" />
                <span>{t[index+1]}</span>
              </button>
            ))}
          </div>

          <form onSubmit={submitAnalysis} noValidate>
            <div className="scanner-body" aria-busy={isLoading}>
              <div className="input-column">
                <label className="input-label" htmlFor="investigation-input">
                  {t[modes.findIndex(entry=>entry.id===mode)+1]}
                </label>
                {isFileMode ? (
                  <div
                    className="upload-zone"
                    data-dragging={isDragging}
                    onDragEnter={(event) => {
                      event.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragOver={(event) => event.preventDefault()}
                    onDragLeave={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                        setIsDragging(false);
                      }
                    }}
                    onDrop={handleDrop}
                  >
                    {file ? (
                      <div className="file-preview">
                                        {previewUrl ? (
                                          <Image
                                            src={previewUrl}
                                            alt={`Preview of ${file.name}`}
                                            width={68}
                                            height={68}
                                            unoptimized
                                          />
                        ) : (
                          <span className="file-preview-icon" aria-hidden="true">
                            <FileText size={22} />
                          </span>
                        )}
                        <div className="file-details">
                          <strong>{file.name}</strong>
                          <span>{formatBytes(file.size)}</span>
                        </div>
                        <button
                          className="remove-file"
                          type="button"
                          aria-label={`Remove ${file.name}`}
                          onClick={() => {
                            cancelScan();
                            setFile(null);
                            setPreviewUrl(null);
                            setStatus(null);
                            if (fileInput.current) fileInput.current.value = "";
                          }}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <div className="upload-zone-content">
                        <span className="upload-icon" aria-hidden="true">
                          <FileImage size={17} />
                        </span>
                        <strong>{notice ? instruction : `Drop your ${mode === "pdf" ? "PDF" : "screenshot"} here`}</strong>
                        <p>
                          {!notice && "or "}
                          <label className="upload-pick" htmlFor="investigation-input">
                            {notice?.choose ?? "choose a file"}
                          </label>
                        </p>
                        <p>{mode === "pdf" ? "PDF" : "JPG, PNG, or WebP"} · up to 10 MB</p>
                      </div>
                    )}
                    <input
                      ref={fileInput}
                      className="file-input"
                      id="investigation-input"
                      type="file"
                      accept={mode === "pdf" ? "application/pdf,.pdf" : "image/jpeg,image/png,image/webp"}
                      aria-describedby="upload-help"
                      onChange={(event) => acceptFile(event.currentTarget.files?.[0])}
                    />
                    <span id="upload-help" className="sr-only">
                      Maximum file size 10 megabytes.
                    </span>
                  </div>
                ) : mode === "website" ? (
                  <input
                    className="scanner-input"
                    id="investigation-input"
                    type="url"
                    autoComplete="url"
                    placeholder={notice ? instruction : selectedMode.placeholder}
                    value={content}
                    onChange={(event) => {
                      cancelScan();
                      setContent(event.target.value);
                      setReport(null);
                      setStatus(null);
                    }}
                  />
                ) : (
                  <>
                  {mode === "email" && <label>Import EML (500 KiB)
                    <input key={revision} type="file" accept=".eml" onChange={e=>{cancelScan(); const next=e.target.files?.[0];
                    if(next && next.size>512000){e.target.value="";setFile(null);setStatus({kind:"error",message:"EML exceeds 500 KiB."});return;}
                    setFile(next ?? null); setContent("");}} />
                  </label>}
                  <textarea disabled={!!file}
                    className="scanner-textarea"
                    id="investigation-input"
                    placeholder={notice ? instruction : selectedMode.placeholder}
                    value={content}
                    onChange={(event) => {
                      cancelScan();
                      setContent(event.target.value);
                      setReport(null);
                      setStatus(null);
                    }}
                    rows={6}
                  />
                  </>
                )}
              </div>

              <aside className="scanner-aside" aria-label="Privacy and submission details">
                <div>
                  <div className="privacy-panel">
                    <div className="privacy-panel-title">
                      <ShieldCheck size={14} aria-hidden="true" />
                      {notice?.privacy ?? "Private by design"}
                    </div>
                    <p>
                      {notice ? (apiConfigured ? notice.send : notice.offline) : <>Your input stays in this page&apos;s memory until submitted.{" "}
                      {apiConfigured
                        ? "On submission it is sent to the configured analysis API; server-side retention is controlled by that service."
                        : "No analysis backend is configured, so submitting will not transmit or analyze your content."}</>}
                    </p>
                  </div>
                  <p className="mode-note">
                    <CircleHelp size={12} aria-hidden="true" />
                    {instruction}
                  </p>
                </div>
                {mode === "website" && (
                  <label key={content}>
                    <input name="consent" type="checkbox" onChange={cancelScan} />
                    {notice?.consent ?? "Share only the hostname with VirusTotal, URLhaus and Verisign RDAP for a reputation check if configured."}
                  </label>
                )}
                {browser && isFileMode && <p className="mode-note">This device reads the file. Only extracted text and OCR confidence go to the API.</p>}
                {isLoading && isFileMode && <div className="file-progress">
                  {browser && <>
                    <span role="status">{progress.label} {progress.percent}%</span>
                    <progress aria-label="File extraction" value={progress.percent} max={100} />
                  </>}
                  <button type="button" onClick={cancelScan}>Cancel scan</button>
                </div>}
                <button className="scan-button" type="submit" disabled={isLoading}>
                  <span className="scan-button-inner">
                    {isLoading ? (
                      <LoaderCircle className="spinner-icon" size={14} aria-hidden="true" />
                    ) : (
                      <ScanSearch size={14} aria-hidden="true" />
                    )}
                    {isLoading ? t[11] : t[7]}
                  </span>
                  {!isLoading && <ArrowUpRight size={14} aria-hidden="true" />}
                </button>
              </aside>
            </div>
            {status && (
              <p
                className="scanner-status"
                data-kind={status.kind}
                role={status.kind === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                {status.kind === "error" ? (
                  <AlertCircle size={13} aria-hidden="true" />
                ) : (
                  <Check size={13} aria-hidden="true" />
                )}{" "}
                {!notice ? status.message : status.kind === "success" ? notice.ready
                  : status.message.includes("429") ? notice.rate
                  : status.message.includes("https://") ? notice.url
                  : /file|EML|PDF|screenshot/i.test(status.message) ? notice.file
                  : status.message.startsWith("Add content") ? notice.invalid
                  : apiConfigured ? notice.error : notice.offline}
              </p>
            )}
          </form>
        </div>
        <ReportPanel l={l} title={t[10]} report={report} />
        <Advisor l={l} key={revision} report={report} />
      </div>
    </section>
  );
}
