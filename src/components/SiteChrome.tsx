import Link from "next/link";
import { BRAND } from "@/lib/config";
import { CHECK_PATH, HEX_PATH, MARK_INK, MARK_WIDTH } from "@/lib/logo";
import { REPO_URL } from "@/lib/seo";
import { TRAVEL_YEAR } from "@/lib/travel/trip";
import { Cover } from "./Cover";
import { SoundButton } from "./SoundButton";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`logo inline-flex items-center gap-2 sm:gap-2.5 font-semibold ${light ? "text-white" : "text-ink"}`}>
      <svg viewBox="0 0 64 64" className="size-9" fill="none" strokeWidth={MARK_WIDTH} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d={HEX_PATH} stroke={MARK_INK.hex} />
        <path d={CHECK_PATH} stroke={MARK_INK.check} pathLength={1} className="logo-check" />
      </svg>
      <span className="display whitespace-nowrap text-[18px] leading-none sm:text-[21px]">{BRAND}</span>
    </Link>
  );
}

const GITHUB = "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z";

export function SiteHeader({ light = false, sound = false }: { light?: boolean; sound?: boolean }) {
  const hover = light ? "hover:text-white" : "hover:text-cover";
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-5 sm:px-8">
      <Logo light={light} />
      <nav className={`flex items-center gap-3 whitespace-nowrap text-[14px] sm:text-[15px] font-semibold sm:gap-7 ${light ? "text-white/80" : "text-ink-soft"}`}>
        <Link href="/how-it-works" className={`hidden lg:inline ${hover}`}>How it works</Link>
        <Link href="/readme-badges" className={hover}><span className="hidden sm:inline">README badges</span><span className="sm:hidden">Badges</span></Link>
        <Link href="/travel-back" className={`max-[350px]:hidden ${hover}`}>Travel Back</Link>
        <Link href="/studio" className={`hidden lg:inline ${hover}`}>For maintainers</Link>
        <Link href="/verify" className={`hidden sm:inline ${hover}`}>Verify</Link>
        <a href={REPO_URL} aria-label={`${BRAND} on GitHub`} title="Source code on GitHub" className={`-mx-1 grid size-8 place-items-center ${sound ? "max-sm:hidden" : "max-[375px]:hidden"} ${hover}`}>
          <svg viewBox="0 0 16 16" className="size-[21px]" fill="currentColor" aria-hidden><path d={GITHUB} /></svg>
        </a>
        {sound && <SoundButton />}
      </nav>
    </header>
  );
}

const FOOT: [string, [string, string][]][] = [
  ["Your work", [["/readme-badges", "GitHub README badges"], ["/github-profile-readme", "Profile README guide"], ["/travel-back", `Travel Back ${TRAVEL_YEAR}`], ["/@demo", "Sample passport"]]],
  ["Trust", [["/how-it-works", "How it works"], ["/verify", "Verify a stamp"], ["/.well-known/open-pass-keys.json", "Public signing key"]]],
  ["Build", [["/studio", "Stamps for maintainers"], ["/llms.txt", "For AI assistants"], [REPO_URL, "Source code on GitHub"]]],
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
                {links.map(([href, label]) => <li key={href}>{/^https|\.\w+$/.test(href) ? <a href={href} className="hover:text-white">{label}</a> : <Link href={href} className="hover:text-white">{label}</Link>}</li>)}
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
