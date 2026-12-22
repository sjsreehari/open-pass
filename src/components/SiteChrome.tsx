import Link from "next/link";
import { BRAND } from "@/lib/config";
import { BRAND_INK, BRANCH_PATH, COMMIT, SEAL_PATH, STROKE } from "@/lib/logo";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { Cover } from "./Cover";
import { SoundButton } from "./SoundButton";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`logo inline-flex items-center gap-2.5 font-semibold ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 64 64" className="logo-mark size-9" aria-hidden>
        <path d={SEAL_PATH} fill={BRAND_INK.seal} className="logo-seal" />
        <g transform="translate(-1.2 .8)">
          <path d={BRANCH_PATH} pathLength={1} fill="none" stroke={BRAND_INK.branch} strokeWidth={STROKE} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={COMMIT.x} cy={COMMIT.y} r={COMMIT.r} fill={BRAND_INK.commit} />
        </g>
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
        <Link href="/how-it-works" className={`hidden md:inline ${hover}`}>How it works</Link>
        <Link href="/readme-badges" className={hover}><span className="hidden sm:inline">README badges</span><span className="sm:hidden">Badges</span></Link>
        <Link href="/travel-back" className={hover}>Travel Back</Link>
        <Link href="/studio" className={`hidden md:inline ${hover}`}>For maintainers</Link>
        <Link href="/verify" className={`hidden sm:inline ${hover}`}>Verify</Link>
        {sound && <SoundButton />}
      </nav>
    </header>
  );
}

const FOOT: [string, [string, string][]][] = [
  ["Your work", [["/readme-badges", "GitHub README badges"], ["/github-profile-readme", "Profile README guide"], ["/travel-back", `Travel Back ${TRAVEL_YEAR}`], ["/@demo", "Sample passport"]]],
  ["Trust", [["/how-it-works", "How it works"], ["/verify", "Verify a stamp"], ["/.well-known/upstream-keys.json", "Public signing key"]]],
  ["Build", [["/studio", "Stamps for maintainers"], ["/llms.txt", "For AI assistants"]]],
];

export function SiteFooter() {
  return (
    <footer className="dark border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-x-16 gap-y-10 px-5 py-12 sm:px-8 md:flex-row md:justify-between">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-ink-soft">GitHub README badges and a passport from the pull requests other projects merged. Reads public GitHub data only.</p>
        </div>
        <nav aria-label="Site" className="grid grid-cols-2 gap-x-14 gap-y-8 text-[15px] sm:grid-cols-3">
          {FOOT.map(([name, links]) => (
            <div key={name}>
              <p className="font-bold text-ink">{name}</p>
              <ul className="mt-3 grid gap-2.5 text-ink-soft">
                {links.map(([href, label]) => <li key={href}>{/\.\w+$/.test(href) ? <a href={href} className="hover:text-white">{label}</a> : <Link href={href} className="hover:text-white">{label}</Link>}</li>)}
              </ul>
            </div>
          ))}
        </nav>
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
