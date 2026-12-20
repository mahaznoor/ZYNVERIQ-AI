export type ScanMode =
  | "text"
  | "screenshot"
  | "website"
  | "email"
  | "pdf"
  | "job-offer";

export type RiskLevel = "low" | "moderate" | "high" | "critical" | "inconclusive";

export interface ReportFinding {
  title: string;
  severity: string;
  evidence: string;
  recommendation: string;
}

export interface InvestigationReport {
  scanId?: string; scanType?: string; processingMs?: number; modelVersion?: string;
  availableEngines?: string[]; attachmentTypes?: string[];
  reputation?: unknown;
  extractedText?: unknown;
  ocrConfidence?: unknown;
  riskLevel: RiskLevel;
  summary: string;
  findings: ReportFinding[];
  confidence: {
    score: number;
    explanation: string;
  };
  generatedAt: string;
}

export interface AnalysisInput {
  mode: ScanMode;
  content?: string;
  consent?: boolean;
  browser?: boolean;
  confidence?: number;
  file?: File;
}

export class AnalysisApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AnalysisApiError";
  }
}

const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRiskLevel(value: unknown): value is RiskLevel {
  return (
    value === "low" ||
    value === "moderate" ||
    value === "high" ||
    value === "critical" ||
    value === "inconclusive"
  );
}

function parseReport(value: unknown): InvestigationReport {
  if (!isRecord(value) || !isRecord(value.confidence) || !Array.isArray(value.findings)) {
    throw new AnalysisApiError("The analysis service returned an invalid report.");
  }

  const { riskLevel, summary, generatedAt } = value;
  const { score, explanation } = value.confidence;
  if (
    !isRiskLevel(riskLevel) ||
    typeof summary !== "string" ||
    typeof generatedAt !== "string" ||
    typeof score !== "number" ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 100 ||
    typeof explanation !== "string"
  ) {
    throw new AnalysisApiError("The analysis service returned an invalid report.");
  }

  const findings = value.findings.map((finding): ReportFinding => {
    if (
      !isRecord(finding) ||
      typeof finding.title !== "string" ||
      typeof finding.severity !== "string" ||
      typeof finding.evidence !== "string" ||
      typeof finding.recommendation !== "string"
    ) {
      throw new AnalysisApiError("The analysis service returned an invalid finding.");
    }

    return {
      ...finding,
      title: finding.title,
      severity: finding.severity,
      evidence: finding.evidence,
      recommendation: finding.recommendation,
    };
  });

  return {
    ...value,
    riskLevel,
    summary,
    findings,
    confidence: { score, explanation },
    generatedAt,
  };
}

export async function analyzeInput(input: AnalysisInput, signal?: AbortSignal): Promise<InvestigationReport> {
  if (!apiBaseUrl) {
    throw new AnalysisApiError(
      "Analysis is unavailable: no backend is configured. Your content was not sent or analyzed.",
    );
  }

  const body = new FormData();
  body.set("mode", input.mode);
  if (input.browser) body.set("extraction","browser");
  if (input.confidence !== undefined) body.set("confidence",String(input.confidence));
  if (input.consent) body.set("consent", "yes");
  if (input.content) body.set("content", input.content);
  if (input.file) body.set("file", input.file, input.file.name);

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 30_000);

  try {
    const response = await fetch(`${apiBaseUrl}/api/v1/analyze`, {
      method: "POST",
      body,
      signal: signal ? AbortSignal.any([signal, controller.signal]) : controller.signal,
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      if (response.status >= 500) {
        throw new AnalysisApiError("The analysis service is temporarily unavailable.");
      }
      throw new AnalysisApiError(
        `The analysis service could not process this request (HTTP ${response.status}).`,
      );
    }

    let responseBody: unknown;
    try {
      responseBody = await response.json();
    } catch {
      throw new AnalysisApiError("The analysis service returned an unreadable response.");
    }

    return parseReport(responseBody);
  } catch (error: unknown) {
    if (error instanceof AnalysisApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new AnalysisApiError("The analysis request timed out. Please try again.");
    }
    if (error instanceof TypeError) {
      throw new AnalysisApiError(
        "Could not reach the analysis service. Check the backend connection and try again.",
      );
    }
    throw new AnalysisApiError("The analysis request failed unexpectedly. Please try again.");
  } finally {
    window.clearTimeout(timeout);
  }
}
