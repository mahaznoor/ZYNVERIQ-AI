"use client";
import {useLanguage} from "./language";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

const links = [
  { href: "/#scanner", label: "Scanner" },
  { href: "/#threat-library", label: "Threat Library" },
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/#about", label: "About" },
];

export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="ZYNVERIQ AI home">
      <span className="brand-symbol" aria-hidden="true">
        <ShieldCheck size={30} strokeWidth={1.5} />
      </span>
      <span className="brand-copy">
        <span className="brand-name">ZYNVERIQ AI</span>
        <span className="brand-tagline">Verify Beyond Trust.</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const {lang,translated}=useLanguage();
  return (
    <header lang={lang} className="site-header">
      <div className="header-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link,index) => (
            <Link key={link.href} href={link.href}>
              {translated?.nav[index] ?? link.label}
            </Link>
          ))}
        </nav>
        <Link className="header-cta" href="/#scanner">
          {translated?.nav[4] ?? "Start scanning"} <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
        <details className="mobile-menu">
          <summary aria-label="Open navigation menu">
            <span className="menu-glyph" aria-hidden="true">
              <span />
              <span />
            </span>
          </summary>
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {links.map((link,index) => (
              <Link key={link.href} href={link.href}>
                {translated?.nav[index] ?? link.label}
              </Link>
            ))}
            <Link href="/#scanner">{translated?.nav[4] ?? "Start scanning"}</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}

export default function SiteFooter() {
  const {lang,translated}=useLanguage();
  return (
    <footer lang={lang} className="site-footer">
      <div className="footer-inner">
        <Brand />
        <div className="footer-bottom">
          <span>© ZYNVERIQ AI</span>
          <nav className="footer-links" aria-label="Footer navigation">
            <Link href="/privacy">{translated?.nav[5] ?? "Privacy"}</Link>
            <Link href="/about">{translated?.nav[3] ?? "About"}</Link>
            <Link href="/about#contact">{translated?.nav[6] ?? "Contact"}</Link>
          </nav>
          <span>Built by Muhammad Mahaz Noor</span>
        </div>
      </div>
    </footer>
  );
}
