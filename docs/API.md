# HTTP contract
Base prefix /api/v1. All submissions require a content length. No login. Avoid sending actual secrets. Interactive schema at /docs. The following examples cover multipart body fields that are parsed directly.

| Method | Path | Body |
|---|---|---|
| GET | /health or /ready | None. Returns rules and SMS availability |
| POST | /analyze | Multipart mode plus content or file. Optional consent=yes for website |
| POST | /scan/text, /scan/job, /scan/email, /scan/url | JSON content string and optional boolean consent |
| POST | /scan/screenshot, /scan/document | Multipart file on full installations, or browser extraction fields |
| POST | /assistant/chat, /report/explain | JSON question, optional categories array |

Modes are text, job-offer, website, email, screenshot and pdf. Use email mode and file for EML. PNG, JPEG, WebP and PDF uploads are limited to 10 MiB. EML accepts 500 KiB. Text and extracted content accept up to 12000 characters. JSON limit is 65536 bytes. Multipart including framing is limited to 530,000 bytes in the public profile or 10,600,000 with server extraction.

For screenshot and PDF browser scans, submit mode, extraction=browser and content. Add confidence between 0 and 1 for OCR. It is required for screenshots. The report includes extractionSource=browser. Extracted text and confidence are untrusted client input. The hosted API rejects direct PDF and screenshot uploads. EML upload remains available.

    Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8000/api/v1/scan/text -ContentType application/json -Body '{"content":"Share your password"}'
    curl.exe -F mode=email -F "file=@sample.eml;type=message/rfc822" http://127.0.0.1:8000/api/v1/analyze

Reports include scanId, scanType, riskScore, riskLevel, findings, modelVersion, processingMs, availableEngines, unavailableEngines, generatedAt and partial status. confidence.score mirrors heuristic risk points for compatibility. Zero evidence means inconclusive. Files may include extractedText and ocrConfidence. SMTP authentication headers are untrusted claims. Reputation includes provider status, checkedAt when attempted and provider-specific evidence. No record does not imply safety.

Assistant input accepts 1–600 characters and up to 30 category strings. Only recognized rule labels are used for explanations. Responses include answer, source and engine. Generic fallback has no citation.

Invalid requests return 400 or 422. Missing length or body overflow returns 413. Rate limiting returns 429. Worker saturation returns 503 and extraction timeout returns 504. Provider errors degrade to partial reports.

## Website reputation
Send consent=yes as a form field on /api/v1/analyze or boolean consent=true on /api/v1/scan/url. Without consent the scanner performs local checks only. The reputation object contains domain, source and status for VirusTotal, optional vote counts and checkedAt, and a sources array with URLhaus urlCount and Verisign RDAP registration where supplied. RDAP supports .com and .net and reports the registration domain.

Successful checks with available or no record status appear in availableEngines. Other outcomes include unavailable, blocked, consent required, quota exceeded, timed out and access denied. A missing record does not establish safety. Positive URLhaus history adds 45 points and positive VirusTotal malicious votes add 60, capped with all other signals at 100. RDAP dates and suspicious vote counts are informational. Scores are heuristic. Other checks remain usable during a single-provider failure.
