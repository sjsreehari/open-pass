import Link from "next/link";
import { HeroPassport, type HeroStamp } from "@/components/HeroPassport";
import { renderStamp } from "@/lib/stamp/render";
import type { Tier } from "@/lib/passport";
import { Stamp } from "@/components/Stamp";
import { UsernameForm } from "@/components/UsernameForm";
import { SiteHeader, SiteFooter } from "@/components/SiteChrome";
import { BRAND } from "@/lib/config";

// Fictional projects, struck onto the visa page one after another
const heroStamps: HeroStamp[] = [
  { repo: "orbital-labs/flightdeck", tier: "entry", date: "2026-02-11", pr: 1187, x: 3, y: 7, w: 56, delay: 0.7 },
  { repo: "tidewater/tide", tier: "visa", date: "2026-04-09", pr: 4410, x: 42, y: 26, w: 56, delay: 1.15 },
  { repo: "quill-js/quill-core", tier: "entry", date: "2026-03-02", pr: 2231, x: 1, y: 52, w: 50, delay: 1.6 },
  { repo: "lumen-org/lumen", tier: "resident", date: "2026-07-07", pr: 902, x: 44, y: 62, w: 54, delay: 2.05 },
].map((s, i) => ({
  html: renderStamp({ repo: s.repo, tier: s.tier as Tier, date: s.date, pr: s.pr, uid: `hero${i}` }),
  tier: s.tier,
  x: s.x,
  y: s.y,
  w: s.w,
  delay: s.delay,
}));

export default function Home() {
  return (
    <div className="visa-paper overflow-x-clip">
      <SiteHeader />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-28 sm:px-8 lg:pt-14">
        <HeroPassport stamps={heroStamps} />
      </section>

      {/* How it works: a real sequence, so it's numbered */}
      <section id="how" className="border-y border-line bg-[#f4f4ee]/70">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
          <h2 className="max-w-2xl text-4xl font-bold tracking-[-0.025em] text-cover">Three steps, under a minute.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              ["Type your username", "No account, no OAuth pop-up, no install. We only read what's already public on GitHub."],
              ["Open your passport", "Every project that merged your pull requests becomes a stamp. Keep contributing and stamps level up from ink to enamel."],
              ["Share it", "A Wrapped story for Instagram, a card for LinkedIn and X, a badge for your README. Each one links back to proof."],
            ].map(([t, d], i) => (
              <li key={t} className="relative pl-14">
                <span className="absolute top-0 left-0 grid size-10 place-items-center rounded-full border-2 border-cover text-lg font-bold text-cover">
                  {i + 1}
                </span>
                <h3 className="text-xl font-bold text-ink">{t}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Tiers */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <h2 className="max-w-xl text-4xl font-bold tracking-[-0.025em] text-cover">Stamps level up the more you ship.</h2>
          <p className="max-w-sm text-ink-soft">Each project gets its own stamp design, generated from its name. Same project, same stamp, on everyone&apos;s passport.</p>
        </div>
        <div className="mt-12 grid grid-cols-2 gap-8 md:grid-cols-4">
          {(
            [
              ["entry", "Entry stamp", "Your first merge"],
              ["visa", "Visa", "3 merges"],
              ["resident", "Resident", "10 merges"],
              ["citizen", "Citizen", "25 merges"],
            ] as const
          ).map(([tier, name, rule]) => (
            <figure key={tier} className="flex flex-col items-center text-center">
              <Stamp repo="your-org/your-project" tier={tier} date="2026-12-21" pr={128} size="min(100%, 240px)" uid={`t${tier}`} />
              <figcaption className="mt-4">
                <div className="font-bold text-ink">{name}</div>
                <div className="text-sm text-ink-soft">{rule}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Trust */}
      <section id="trust" className="cover-leather text-white">
        <div className="mx-auto grid max-w-6xl gap-14 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="text-4xl font-bold tracking-[-0.025em]">A badge is an image. A stamp is proof.</h2>
            <p className="mt-5 max-w-md leading-relaxed text-white/75">
              Anyone can fake a PNG. Every {BRAND} stamp links to a page that re-checks it live, and the credential can be
              verified in your own browser without trusting us.
            </p>
            <p className="mt-5 max-w-md leading-relaxed text-white/75">
              Maintainers don&apos;t have to do anything. If you got a pull request merged into NASA&apos;s code, your NASA
              stamp is real whether or not NASA has heard of us.
            </p>
          </div>
          <ul className="space-y-4">
            {[
              ["Signed", "Each stamp is an Open Badges 3.0 credential signed with Ed25519. Change one character and the signature breaks."],
              ["Checked live against GitHub", "The verification page asks GitHub right now: is this pull request merged, and did this person write it?"],
              ["Sealed by GitHub itself", "When a maintainer merges on github.com, GitHub signs the merge commit with its own key. We show that seal too."],
              ["Hard to game", "Only merges into repos you don't own count. Tiny typo-only changes don't earn stamps."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4 rounded-2xl bg-white/[.06] p-5 ring-1 ring-white/10">
                <svg viewBox="0 0 24 24" className="mt-0.5 size-6 shrink-0 text-[#e9cf86]" aria-hidden>
                  <path d="M12 2l2.4 2.1 3.2-.3.7 3.1 2.7 1.7-1.3 2.9 1.3 2.9-2.7 1.7-.7 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.7-3.1-2.7-1.7 1.3-2.9L3 9.6l2.7-1.7.7-3.1 3.2.3z" fill="currentColor" opacity=".2" />
                  <path d="M8 12.5l2.6 2.5L16 9.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div>
                  <div className="font-semibold">{t}</div>
                  <p className="mt-1 text-sm leading-relaxed text-white/70">{d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Wrapped teaser */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:px-8 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className="max-w-lg text-4xl font-bold tracking-[-0.025em] text-cover">Your 2026 in open source, as a story.</h2>
          <p className="mt-5 max-w-md leading-relaxed text-ink-soft">
            The projects you landed in, the lines you deleted, the month you couldn&apos;t stop shipping, and the kind of
            contributor you turned out to be. Sized for Instagram stories, ready to post.
          </p>
          <div className="mt-8">
            <UsernameForm size="md" />
          </div>
        </div>
        <div className="relative mx-auto aspect-[9/16] w-[260px] overflow-hidden rounded-[34px] bg-[#5a3fd1] p-6 text-white shadow-[0_40px_80px_-40px_rgba(20,32,74,.8)] ring-8 ring-[#121a3a]">
          <div className="flex gap-1">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className={`h-[3px] flex-1 rounded-full ${i < 3 ? "bg-white" : "bg-white/30"}`} />
            ))}
          </div>
          <p className="mt-10 text-sm text-white/75">In 2026 you landed</p>
          <p className="text-[96px] leading-none font-extrabold tracking-[-0.05em]">47</p>
          <p className="text-xl leading-tight font-semibold">pull requests in other people&apos;s code.</p>
          <div className="absolute -right-10 -bottom-8 opacity-90">
            <Stamp repo="tidewater/tide" tier="resident" date="2026-04-09" pr={4410} size={210} uid="w1" />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
