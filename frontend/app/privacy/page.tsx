import type { Metadata } from "next";
import SiteFooter, { SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How the ZYNVERIQ AI frontend handles submitted content.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal-page">
        <article className="legal-content">
          <p className="eyebrow">Privacy, by design</p>
          <h1>Your content is yours.</h1>
          <p className="legal-lede">
            There is no account,
            authentication, or permanent archive. Up to five reports and recent chat messages stay in page memory until you clear data or reload. Downloaded reports remain on your device.
          </p>

          <h2>Before you submit</h2>
          <p>
            Text and selected files are held in page memory while you use the
            scanner. The interface does not write them to browser storage. If no
            analysis API is configured, submitting shows an unavailable message
            and does not transmit the input.
          </p>

          <h2>When an analysis API is configured</h2>
          <p>
            In browser extraction mode, screenshots and PDFs are read on this device. Submitting sends extracted text and OCR confidence to the API. In server extraction mode, the API receives those files. Other scans send the selected text or EML file to the API address
            configured by the operator. The local API processes uploads temporarily and keeps no submission database. Hosting operators may have separate logging policies. Website checks can share the hostname with configured VirusTotal, URLhaus and Verisign RDAP services only if you opt in and the operator has enabled the service. RDAP requires no key. The assistant sends your question to the API. Optional Groq ranking receives only predefined topic identifiers.
          </p>

          <h2>Files and report exports</h2>
          <p>
            The browser checks file type and size locally. Image previews use
            temporary in-memory object URLs that are revoked when the selection
            changes or the page closes. Export creates a local JSON download of
            the report, including evidence and extracted text. Review it before sharing.
          </p>

          <h2>Credentials and analytics</h2>
          <p>
            No API credentials are included in the frontend. The project does
            not add analytics, advertising, authentication, or account-based
            dashboards.
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
