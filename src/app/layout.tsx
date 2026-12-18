import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import Nav from "@/components/Nav";
import { config } from "@/lib/config";

export const metadata: Metadata = {
  title: `${config.appName} — prepare for your career early`,
  description: "Career roadmaps, curated free resources, live industry skill demand and an AI advisor for students aged 15–23.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">{children}</main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-4 py-6 text-sm text-slate-500">
            <span>© {new Date().getFullYear()} {config.appName} · Final semester project</span>
            <span className="flex gap-4">
              <Link href="/privacy" className="hover:text-brand-600">Privacy & terms</Link>
              <Link href="/api-docs" className="hover:text-brand-600">API docs</Link>
              <a href="/api/health" className="hover:text-brand-600">Status</a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
