import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Nav from "@/components/Nav";
import SiteChrome from "@/components/SiteChrome";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: `${config.appName} — prepare for your career early`,
  description: "Career roadmaps, curated free resources, live industry skill demand and an AI advisor for students aged 15–23.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const footer = (
    <footer className="border-t border-slate-200 bg-black/40">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 text-sm text-slate-500">
        <span>© {new Date().getFullYear()} {config.appName} · Final semester project</span>
        <span className="flex gap-4">
          <Link href="/privacy" className="hover:text-brand-300">Privacy & terms</Link>
          <Link href="/api-docs" className="hover:text-brand-300">API docs</Link>
          <a href="/api/health" className="hover:text-brand-300">Status</a>
        </span>
      </div>
    </footer>
  );
  return (
    <html lang="en">
      <body>
        <SiteChrome nav={<Nav />} footer={footer}>{children}</SiteChrome>
      </body>
    </html>
  );
}
