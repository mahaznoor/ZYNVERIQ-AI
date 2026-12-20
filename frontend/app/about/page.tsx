import type { Metadata } from "next";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import SiteFooter, { SiteHeader } from "@/components/site-chrome";

export const metadata: Metadata = {
  title: "About",
  description: "The mission and development status of ZYNVERIQ AI.",
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="legal-page">
        <article className="legal-content">
          <p className="eyebrow">About the project</p>
          <h1>Verify beyond trust.</h1>
          <p className="legal-lede">
            ZYNVERIQ AI is a planned fraud and threat intelligence platform
            focused on making digital risk easier to investigate, understand,
            and act on.
          </p>

          <h2>Our point of view</h2>
          <p>
            Security tools should make uncertainty visible. An assessment
            should be supported by evidence, recommendations should be
            understandable, and people should remain in control of their
            decisions.
          </p>

          <h2>Development status</h2>
          <p>
            The local API checks suspicious wording and website structure, reads screenshots and PDFs, and can apply an SMS spam model to messages. Results cannot verify identity or authenticity.
          </p>

          <div className="about-principles" aria-label="Project principles">
            <div>
              <ShieldCheck size={19} aria-hidden="true" />
              <strong>Privacy-conscious</strong>
              <span>No accounts or browser-side content archives.</span>
            </div>
            <div>
              <ArrowUpRight size={19} aria-hidden="true" />
              <strong>Evidence-led</strong>
              <span>Reports are rendered only from connected service responses.</span>
            </div>
          </div>

          <h2 id="contact">Created by</h2>
          <p>Muhammad Mahaz Noor</p>
          <p>
            <Link href="/">Return to the investigation workspace</Link>
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
