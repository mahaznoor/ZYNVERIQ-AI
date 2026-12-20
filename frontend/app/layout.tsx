import type { Metadata } from "next";
import "./globals.css";
import {LanguageProvider} from "@/components/language";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    default: "ZYNVERIQ AI — Verify Beyond Trust",
    template: "%s — ZYNVERIQ AI",
  },
  description:
    "A clear, privacy-conscious workspace for investigating suspicious messages, websites, documents, and offers.",
  applicationName: "ZYNVERIQ AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body><LanguageProvider>{children}</LanguageProvider></body>
    </html>
  );
}
