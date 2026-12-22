import Link from "next/link";
import { BRAND } from "@/lib/config";
import { Cover } from "./Cover";
import { SoundButton } from "./SoundButton";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 font-semibold ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="0.1 2.6" strokeLinecap="round" />
        <path d="M16 22V10m0 0l-5 5m5-5l5 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="display text-[21px] leading-none">{BRAND}</span>
    </Link>
  );
}

export function SiteHeader({ light = false, sound = false }: { light?: boolean; sound?: boolean }) {
  const hover = light ? "hover:text-white" : "hover:text-cover";
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
      <Logo light={light} />
      <nav className={`flex items-center gap-4 whitespace-nowrap text-[15px] font-semibold sm:gap-7 ${light ? "text-white/80" : "text-ink-soft"}`}>
        <Link href="/#how" className={`hidden sm:inline ${hover}`}>How it works</Link>
        <Link href="/travel-back" className={hover}>Travel Back</Link>
        <Link href="/studio" className={`hidden sm:inline ${hover}`}>For maintainers</Link>
        <Link href="/verify" className={hover}>Verify</Link>
        {sound && <SoundButton />}
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="dark border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Logo light />
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/verify" className="hover:text-cover">Verify a stamp</Link>
          <Link href="/.well-known/upstream-keys.json" className="hover:text-cover">Public signing key</Link>
          <Link href="/studio" className="hover:text-cover">For maintainers</Link>
          <Link href="/travel-back" className="hover:text-cover">Travel Back</Link>
        </div>
        <p>Reads public GitHub data only.</p>
      </div>
    </footer>
  );
}

/** `over` puts the header on top of a dark picture that starts the page. `sound` is for pages that make any. */
export function Shell({ children, over = false, sound = false }: { children: React.ReactNode; over?: boolean; sound?: boolean }) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-paper">
      <div className={over ? "absolute inset-x-0 top-0 z-20" : ""}><SiteHeader light={over} sound={sound} /></div>
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </div>
  );
}

/** A passport and a way forward, for anything we can't show. */
export function Notice({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <main className="mx-auto grid max-w-6xl items-center gap-x-12 gap-y-4 px-4 pt-4 pb-24 sm:px-8 lg:min-h-[70dvh] lg:grid-cols-2">
      <Cover login="guest" id="nt" className="mx-auto w-[min(70%,400px)] lg:order-2" />
      <div>
        <h1 className="text-[clamp(2.3rem,4.6vw,3.7rem)] leading-[1] text-balance">{title}</h1>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-ink-soft">{body}</p>
        <div className="mt-8">{children}</div>
      </div>
    </main>
  );
}
