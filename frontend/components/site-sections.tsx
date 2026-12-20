import {
  ArrowUpRight,
  BrainCircuit,
  FileSearch2,
  Fingerprint,
  Network,
  Plus,
} from "lucide-react";
import Link from "next/link";

const processSteps = [
  {
    number: "01",
    title: "Extract what matters",
    description:
      "Optical character recognition can turn text in submitted screenshots and documents into searchable material for review.",
    Icon: FileSearch2,
  },
  {
    number: "02",
    title: "Look for patterns",
    description:
      "Machine-learning models can help identify language, formatting, and behavior patterns associated with deceptive content.",
    Icon: BrainCircuit,
  },
  {
    number: "03",
    title: "Add relevant context",
    description:
      "Threat-intelligence sources can provide context about reported domains, senders, and known scam techniques when available.",
    Icon: Network,
  },
  {
    number: "04",
    title: "Explain the evidence",
    description:
      "An investigation should show the signals behind its assessment, its limitations, and practical next steps—not just a score.",
    Icon: Fingerprint,
  },
];

const threatTypes = [
  {title:"QR code redirection",signs:"A sticker covers the original code or a payment screen asks for unrelated credentials.",action:"Check the destination with staff and use the official app."},
  {title:"Recovery scams",signs:"Someone promises to recover losses for an advance fee.",action:"Contact your payment provider directly and keep receipts."},
  {
    title: "Phishing & credential theft",
    signs: "Unexpected sign-in prompts, urgent account warnings, unfamiliar sender domains, or links that do not match the claimed organization.",
    action: "Open the organization’s official app or type its known address yourself. Never share passwords or one-time codes through a message link.",
  },
  {
    title: "Impersonation & payment requests",
    signs: "A familiar name paired with a new number, unusual urgency, secrecy, or changed payment instructions.",
    action: "Verify the request using a separate, previously trusted contact method before sending money or changing payment details.",
  },
  {
    title: "Investment & crypto schemes",
    signs: "Guaranteed returns, pressure to act immediately, celebrity endorsements without proof, or requests to transfer funds to a personal wallet.",
    action: "Check the relevant financial regulator’s public records and seek independent advice. Treat guaranteed returns as a warning sign.",
  },
  {
    title: "Job & recruitment scams",
    signs: "Up-front fees, checks to deposit, interviews only over chat, requests for sensitive identity details too early, or implausible pay.",
    action: "Confirm the opening on the employer’s official careers page. Do not pay for equipment, training, or access to a job.",
  },
  {
    title: "Marketplace & delivery scams",
    signs: "Overpayment stories, requests to move off-platform, fake courier links, or pressure to pay outside a protected checkout.",
    action: "Keep messages and payments on the marketplace’s official platform, and check delivery details directly with the carrier.",
  },
  {
    title: "Malicious files & downloads",
    signs: "Unexpected attachments, mismatched file types, macro prompts, or software offered through an unofficial download page.",
    action: "Do not open an unexpected file. Confirm with its sender through another channel and use the software publisher’s official source.",
  },
];

export function HowItWorks() {
  return (
    <section className="content-section" id="how-it-works" aria-labelledby="process-heading">
      <div className="section-wrap">
        <div className="content-heading">
          <div>
            <p className="eyebrow">A clearer investigation</p>
            <h2 id="process-heading">From raw signal to reasoned next step.</h2>
          </div>
          <p>
            A useful fraud investigation is more than a verdict. It combines
            relevant signals, context, and transparent limitations so people can
            decide what to do next.
          </p>
        </div>
        <div className="process-list">
          {processSteps.map(({ number, title, description, Icon }) => (
            <article className="process-step" key={number}>
              <span className="process-number">{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="process-icon" aria-hidden="true">
                <Icon size={15} />
              </span>
            </article>
          ))}
        </div>
        <p className="section-caption">
          Coverage depends on the configured service. Review the limitations in each report.
        </p>
      </div>
    </section>
  );
}

export function ThreatLibrary() {
  return (
    <section
      className="content-section threat-section"
      id="threat-library"
      aria-labelledby="threat-heading"
    >
      <div className="section-wrap threat-layout">
        <div className="threat-intro">
          <p className="eyebrow">Threat library</p>
          <h2 id="threat-heading">Know the pattern. Keep your footing.</h2>
          <p>
            Practical, general guidance to help you recognize common approaches.
            No single signal proves that a message is fraudulent.
          </p>
          <Link className="text-link" href="/privacy">
            How we handle your data <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>
        <div className="threat-list">
          {threatTypes.map((threat, index) => (
            <details className="threat-item" key={threat.title}>
              <summary>
                <span className="threat-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="threat-title">{threat.title}</span>
                <Plus size={15} aria-hidden="true" />
              </summary>
              <div className="threat-details">
                <p>
                  <strong>Signals to notice</strong>
                  {threat.signs}
                </p>
                <p>
                  <strong>A safer next step</strong>
                  {threat.action}
                </p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
