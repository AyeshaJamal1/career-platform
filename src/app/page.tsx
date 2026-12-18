import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { config } from "@/lib/config";
import IntroScene from "@/components/IntroScene";

export const dynamic = "force-dynamic";

export default async function Intro() {
  const user = await currentUser().catch(() => null);
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-4 py-8">
      <div className="rise"><IntroScene /></div>
      <div className="rise-2 text-center">
        <h1 className="glow-text text-5xl font-extrabold tracking-tight text-white md:text-6xl">{config.appName}</h1>
        <p className="mt-2 text-base text-slate-500">Your career starts long before your first job. Start preparing today.</p>
      </div>
      <div className="rise-3 flex flex-wrap items-center justify-center gap-3">
        {user ? (
          <Link href="/dashboard" className="btn px-7 py-3 text-base">Go to my dashboard</Link>
        ) : (
          <>
            <Link href="/signup" className="btn px-7 py-3 text-base">Sign up</Link>
            <Link href="/login" className="btn-ghost px-7 py-3 text-base">Log in</Link>
          </>
        )}
        <Link href="/explore" className="px-3 py-3 text-sm font-medium text-brand-300 hover:text-white">Explore careers →</Link>
      </div>
    </div>
  );
}
