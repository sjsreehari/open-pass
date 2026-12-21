import Link from "next/link";
import { BRAND } from "@/lib/config";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2.5 font-extrabold tracking-[-0.015em] ${light ? "text-white" : "text-cover"}`}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2.4" />
        <circle cx="16" cy="16" r="10.5" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="0.1 2.6" strokeLinecap="round" />
        <path d="M16 22V10m0 0l-5 5m5-5l5 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-xl">{BRAND}</span>
    </Link>
  );
}

export function SiteHeader({ light = false }: { light?: boolean }) {
  const hover = light ? "hover:text-white" : "hover:text-cover";
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
      <Logo light={light} />
      <nav className={`flex items-center gap-6 text-sm font-medium ${light ? "text-white/80" : "text-ink-soft"}`}>
        <Link href="/#how" className={`hidden sm:inline ${hover}`}>How it works</Link>
        <Link href="/travel-back" className={hover}>Travel Back</Link>
        <Link href="/studio" className={`hidden sm:inline ${hover}`}>For maintainers</Link>
        <Link href="/verify" className={hover}>Verify</Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="overflow-hidden border-b border-line bg-[#e8eaf4] py-5" aria-hidden>
        <p className="mrz mx-auto max-w-6xl px-5 text-[clamp(13px,2.2vw,22px)] whitespace-nowrap text-[#a3a8c4] sm:px-8">
          P&lt;UPS&lt;&lt;OPEN&lt;SOURCE&lt;PASSPORT&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
          <br />
          EVERY&lt;STAMP&lt;IS&lt;VERIFIABLE&lt;&lt;MERGED&lt;ON&lt;GITHUB&lt;&lt;&lt;
        </p>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Logo />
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

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="visa-paper min-h-dvh overflow-x-clip">
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}

export function Notice({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-xl px-5 pt-16 pb-28">
      <h1 className="text-4xl leading-[1.05] font-extrabold tracking-[-0.02em]">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">{body}</p>
      <div className="mt-8">{children}</div>
    </main>
  );
}
