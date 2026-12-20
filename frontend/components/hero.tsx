"use client";

import {useLanguage} from "./language";
import dynamic from "next/dynamic";
import { ArrowDown, ArrowUpRight, ScanLine, ShieldCheck } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const ShieldScene = dynamic(()=>import("./shield-scene"), {ssr:false, loading:ShieldFallback});

function ShieldFallback() {
  return (
    <svg
      className="hero-fallback"
      viewBox="0 0 240 280"
      role="img"
      aria-label="A luminous shield symbol representing digital protection"
    >
      <defs>
        <linearGradient id="shield-fill" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#173b5b" />
          <stop offset="1" stopColor="#071320" />
        </linearGradient>
      </defs>
      <path
        d="M120 16 210 52l-12 93c-7 54-41 91-78 111-37-20-71-57-78-111L30 52z"
        fill="url(#shield-fill)"
        stroke="#44d9ee"
        strokeOpacity=".78"
        strokeWidth="2"
      />
      <circle cx="120" cy="133" r="44" fill="#0d1d2f" stroke="#22d3ee" />
      <circle cx="120" cy="133" r="21" fill="none" stroke="#83f3ff" strokeWidth="2" />
      <circle cx="120" cy="133" r="7" fill="#b5f8ff" />
    </svg>
  );
}

export default function Hero() {
  const {lang,translated,dir}=useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const [canRender3d, setCanRender3d] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 741px)");
    const update = () => setCanRender3d(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-copy" lang={lang} dir={dir}>
        <p className="eyebrow">Digital trust, investigated</p>
        <h1 id="hero-title">
          {translated?.title[0] ?? "Verify beyond"} <span>{translated?.title[1] ?? "what you see."}</span>
        </h1>
        <p className="hero-description">
          {translated?.intro ?? "Examine suspicious messages, websites, documents and offers. See what triggered each warning."}
        </p>
        <div className="hero-actions">
          <a className="button-primary" href="#scanner">
            {translated?.nav[4] ?? "Open the scanner"} <ArrowUpRight size={15} aria-hidden="true" />
          </a>
          <a className="button-secondary" href="#how-it-works">
            {translated?.nav[2] ?? "How it works"} <ArrowDown size={14} aria-hidden="true" />
          </a>
        </div>
        <p className="hero-note">
          <ShieldCheck size={14} aria-hidden="true" />
          {translated?.note ?? "No account required. Content stays in your session until you submit."}
        </p>
      </div>
      <div
        className="hero-visual"
        aria-label="Holographic shield illustration"
        role="img"
      >
        {canRender3d && (
          <div className="hero-canvas" aria-hidden="true">
            <ShieldScene prefersReducedMotion={Boolean(prefersReducedMotion)} />
          </div>
        )}
        <ShieldFallback />
        {!prefersReducedMotion && (
          <>
            <div className="hero-orbit" aria-hidden="true" />
            <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
          </>
        )}
        <span className="visual-label visual-label-top">
          <ScanLine size={12} aria-hidden="true" />
          ANALYSIS, MADE EXPLAINABLE
        </span>
        <span className="visual-label visual-label-bottom">
          <ShieldCheck size={12} aria-hidden="true" />
          VERIFY BEYOND TRUST
        </span>
      </div>
    </section>
  );
}
