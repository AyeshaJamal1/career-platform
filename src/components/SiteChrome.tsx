"use client";
import { usePathname } from "next/navigation";

/** Shows the navigation bar and footer everywhere except the full-screen intro page. */
export default function SiteChrome({ nav, footer, children }: { nav: React.ReactNode; footer: React.ReactNode; children: React.ReactNode }) {
  const path = usePathname();
  if (path === "/") return <>{children}</>;
  return (
    <>
      {nav}
      <main className="mx-auto min-h-[70vh] max-w-6xl px-4 py-8">{children}</main>
      {footer}
    </>
  );
}
