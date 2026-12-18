import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { config } from "@/lib/config";
import LogoutButton from "./LogoutButton";

export default async function Nav() {
  const user = await currentUser().catch(() => null);
  const links = [
    { href: "/explore", label: "Home" },
    { href: "/careers", label: "Careers" },
    { href: "/resources", label: "Resources" },
    { href: "/insights", label: "Industry tracker" },
    ...(user ? [
      { href: "/dashboard", label: "Dashboard" },
      { href: "/advisor", label: "AI advisor" },
      { href: "/skill-gap", label: "Skill gap" },
      { href: "/portfolio", label: "Portfolio" },
    ] : []),
    ...(user?.role === "admin" ? [{ href: "/admin", label: "Admin" }] : []),
  ];
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-black/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href={user ? "/dashboard" : "/explore"} className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-white">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 font-mono text-sm text-brand-300 shadow-[0_0_14px_-2px_rgba(181,72,143,0.8)]">01</span>
          <span className="glow-text">{config.appName}</span>
        </Link>
        <nav className="flex flex-1 flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-slate-600">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-brand-300">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2 text-sm">
          {user ? (
            <>
              <span className="hidden text-slate-500 sm:inline">Hi, {user.name.split(" ")[0]}</span>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Log in</Link>
              <Link href="/signup" className="btn">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
