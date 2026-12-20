import Hero from "@/components/hero";
import SiteFooter, { SiteHeader } from "@/components/site-chrome";
import ScannerWorkspace from "@/components/scanner-workspace";
import { HowItWorks, ThreatLibrary } from "@/components/site-sections";

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main-content">
        <Hero />
        <ScannerWorkspace />
        <HowItWorks />
        <ThreatLibrary />
        <section className="closing-section" id="about">
          <div className="closing-copy">
            <p className="eyebrow">ABOUT ZYNVERIQ</p>
            <h2>Confidence starts with asking better questions.</h2>
            <p>
              ZYNVERIQ AI is being built to make digital risk easier to
              investigate and explain. Check the evidence behind each warning before acting.
            </p>
            <a className="text-link" href="/about">
              Meet the project <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="closing-mark" aria-hidden="true">
            <span>VERIFY</span>
            <span>BEYOND</span>
            <span className="closing-mark-accent">TRUST.</span>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
