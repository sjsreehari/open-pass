import Link from "next/link";
import { HeroPassport, type HeroStamp } from "@/components/HeroPassport";
import { CustomsSlip } from "@/components/landing/CustomsSlip";
import { DeparturesBoard } from "@/components/landing/DeparturesBoard";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Stamp } from "@/components/Stamp";
import { UsernameForm } from "@/components/UsernameForm";
import { badgesFor } from "@/lib/badge/data";
import { badgeSvg } from "@/lib/badge/pins";
import type { Tier } from "@/lib/passport";
import { renderStamp } from "@/lib/stamp/render";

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

const GATES = [
  {
    gate: "1",
    title: "Type your username",
    body: "No sign-up, no app to install. We read only what GitHub already shows the world.",
    icon: "M4 6h16v12H4zM8 10h2M12 10h4M8 14h8",
  },
  {
    gate: "2",
    title: "Open your passport",
    body: "Each project that merged your code is a stamp. Keep going and it climbs from entry stamp to citizen.",
    icon: "M6 3h10a2 2 0 012 2v14a2 2 0 01-2 2H6zM10 10a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0M9.5 16h6",
  },
  {
    gate: "3",
    title: "Show your badges",
    body: "Put them in your README, add them to LinkedIn, post your Wrapped. Every one links back to proof.",
    icon: "M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8L3.5 9.2l5.9-.8z",
  },
];

const TIER_ROWS: { tier: Tier; name: string; rule: string; x: string; y: string; r: number }[] = [
  { tier: "entry", name: "Entry stamp", rule: "first merge", x: "4%", y: "6%", r: -8 },
  { tier: "visa", name: "Visa", rule: "3 merges", x: "50%", y: "2%", r: 6 },
  { tier: "resident", name: "Resident", rule: "10 merges", x: "2%", y: "50%", r: 4 },
  { tier: "citizen", name: "Citizen", rule: "25 merges", x: "48%", y: "48%", r: -5 },
];

const H2 = "font-display text-[clamp(2rem,4vw,3rem)] leading-[1.02] font-extrabold tracking-[-0.03em]";

export default async function Home() {
  const sample = (await badgesFor("demo")).filter((b) => b.earned).slice(0, 6);
  return (
    <div className="visa-paper overflow-x-clip">
      <SiteHeader />

      {/* 1. Hero: the passport fills in as you type */}
      <section className="mx-auto max-w-6xl px-5 pt-8 pb-24 sm:px-8 lg:pt-14">
        <HeroPassport stamps={heroStamps} />
      </section>

      {/* 2. How it works: three gates, then the arrivals board */}
      <section id="how" className="scroll-mt-6 bg-[#e4e6dc]">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 sm:py-24">
          <h2 className={`${H2} max-w-2xl text-cover`}>Three gates. About a minute.</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {GATES.map((g) => (
              <li key={g.gate} className="gate-sign flex flex-col rounded-[10px] p-5">
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-md bg-[#111] font-display text-2xl font-extrabold text-[#f5c400]">
                    <span className="sr-only">Gate </span>
                    {g.gate}
                  </span>
                  <svg viewBox="0 0 24 24" className="size-8" aria-hidden>
                    <path d={g.icon} fill="none" stroke="#111" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
                  </svg>
                </div>
                <h3 className="mt-6 font-display text-[1.35rem] leading-tight font-extrabold tracking-tight">{g.title}</h3>
                <p className="mt-2 text-[15px] leading-snug text-[#2b2b2b]">{g.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-14">
            <DeparturesBoard />
            <p className="mt-4 text-[15px] text-ink-soft">Every merged pull request is an arrival. The deeper you go into a project, the better the stamp.</p>
          </div>
        </div>
      </section>

      {/* 3. Stamps inside, badges outside */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <h2 className={`${H2} max-w-3xl text-cover`}>Stamps fill your passport. Badges show what you&apos;ve achieved.</h2>
        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-8">
          <figure>
            <div className="relative aspect-[5/4] overflow-hidden rounded-[18px] bg-[#eef0e8] shadow-[0_1px_0_#fff_inset,0_24px_40px_-30px_rgba(20,32,74,.45)] ring-1 ring-[#d5d8cb]">
              <svg className="absolute inset-0 size-full" aria-hidden preserveAspectRatio="none" viewBox="0 0 200 160">
                {Array.from({ length: 34 }, (_, i) => (
                  <path key={i} d={`M0 ${i * 5} Q 50 ${i * 5 + 6}, 100 ${i * 5} T 200 ${i * 5}`} fill="none" stroke="#cfd7e4" strokeWidth=".35" />
                ))}
              </svg>
              <span className="absolute top-3 right-4 font-mono text-[11px] text-[#8a8fa3]">VISAS 07</span>
              {TIER_ROWS.map((t) => (
                <div key={t.tier} className="absolute w-[46%]" style={{ left: t.x, top: t.y, transform: `rotate(${t.r}deg)` }}>
                  <Stamp repo="your-org/your-project" tier={t.tier} date="2026-12-21" pr={128} size="100%" uid={`io${t.tier}`} />
                </div>
              ))}
            </div>
            <figcaption className="mt-5">
              <span className="font-display text-xl font-bold text-ink">Inside: stamps</span>
              <p className="mt-1 max-w-md text-[15px] text-ink-soft">
                Ink on paper, one per project. They level up as you keep shipping: entry stamp at your first merge, visa at 3, resident at 10, citizen at 25.
              </p>
            </figcaption>
          </figure>

          <figure>
            <div className="felt relative aspect-[5/4] overflow-hidden rounded-[18px] p-4 sm:p-6">
              <div className="pointer-events-none absolute inset-3 rounded-[12px] border border-dashed border-white/15" aria-hidden />
              <ul className="relative grid h-full grid-cols-3 place-items-center gap-1">
                {sample.map((b, i) => (
                  <li
                    key={b.kind}
                    className="w-[92%]"
                    style={{ transform: `rotate(${[-4, 3, -2, 4, -3, 2][i]}deg)` }}
                    dangerouslySetInnerHTML={{ __html: badgeSvg(b, { embed: false, size: 240 }).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"') }}
                  />
                ))}
              </ul>
            </div>
            <figcaption className="mt-5">
              <span className="font-display text-xl font-bold text-ink">Outside: badges</span>
              <p className="mt-1 max-w-md text-[15px] text-ink-soft">
                Seven achievements with your real numbers on them: PRs merged, projects, top contributor rank, issues resolved, reviews, your biggest project and your years in open source. The metal climbs from bronze to aurora as you grow.
              </p>
              <Link href="/@demo/badges" className="mt-3 inline-block text-[15px] font-semibold text-cover underline decoration-2 underline-offset-4 hover:decoration-[#e3c677]">
                Open a sample badge case
              </Link>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 4. Trust: a customs check anyone can run */}
      <section id="trust" className="cover-leather scroll-mt-6 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-24 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <h2 className={H2}>Nothing to take on faith.</h2>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-white/80">
              Anyone can fake a picture of a badge. Every stamp and badge here links to a page that checks it against GitHub on the spot, and the signature verifies in your own browser, without trusting us.
            </p>
            <p className="mt-4 max-w-md text-[17px] leading-relaxed text-white/80">
              Maintainers don&apos;t have to do anything. If NASA merged your pull request, your NASA stamp is real whether or not NASA has heard of us.
            </p>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
              Only merges into repos you don&apos;t own count, and typo-only changes don&apos;t earn stamps.
            </p>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px] font-semibold">
              <Link href="/v/react/react/30538" className="text-[#e9cf86] underline decoration-2 underline-offset-4 hover:text-white">
                Check a real stamp
              </Link>
              <Link href="/.well-known/upstream-keys.json" className="text-white/75 underline decoration-white/30 underline-offset-4 hover:text-white">
                Public signing key
              </Link>
            </div>
          </div>
          <div className="receipt-wrap">
            <CustomsSlip />
          </div>
        </div>
      </section>

      {/* 5. Wrapped */}
      <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-24 sm:px-8 md:grid-cols-[1fr_auto]">
        <div>
          <h2 className={`${H2} max-w-lg text-cover`}>Your 2026 in open source, as a story.</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed text-ink-soft">
            The projects you landed in, the lines you deleted, the month you couldn&apos;t stop shipping, and the kind of contributor you turned out to be. Sized for Instagram and LinkedIn, ready to post.
          </p>
          <div className="mt-8">
            <UsernameForm size="md" />
          </div>
        </div>
        <div className="relative mx-auto h-[420px] w-[320px] max-w-full" aria-hidden>
          <StoryCard className="top-12 left-0 -rotate-[10deg] bg-[#0c6670]" kicker="Busiest month" big="Mar" small="31 merges in 31 days." />
          <StoryCard className="top-10 right-0 rotate-[9deg] bg-[#b3271f]" kicker="You are" big="The Fixer" small="62% of your lines were deletions." bigClass="text-[44px] leading-[0.95]" />
          <StoryCard className="top-0 left-1/2 -translate-x-1/2 bg-[#4b2fa0]" kicker="In 2026 you landed" big="47" small="pull requests in other people's code." progress={3} />
        </div>
      </section>

      {/* 6. Maintainers: optional */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="flex flex-col items-start gap-6 rounded-[22px] bg-[#e4e6dc] p-7 sm:flex-row sm:items-center sm:p-9">
          <svg viewBox="0 0 80 80" className="size-20 shrink-0" aria-hidden>
            <path d="M40 4c6 0 8 5 13 6s10-1 13 4 0 9 2 14 7 7 7 12-5 7-7 12 1 10-2 14-8 3-13 4-7 6-13 6-8-5-13-6-10 1-13-4 0-9-2-14-7-7-7-12 5-7 7-12-1-10 2-14 8-3 13-4 7-6 13-6z" fill="#9c1d16" />
            <circle cx="40" cy="40" r="22" fill="none" stroke="#c2392f" strokeWidth="2" />
            <path d="M33 33v14M33 33c0 7 6 7 11 7" fill="none" stroke="#f4d9c8" strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="33" cy="30" r="3.4" fill="none" stroke="#f4d9c8" strokeWidth="2.4" />
            <circle cx="33" cy="50" r="3.4" fill="none" stroke="#f4d9c8" strokeWidth="2.4" />
            <circle cx="47.5" cy="40" r="3.4" fill="none" stroke="#f4d9c8" strokeWidth="2.4" />
          </svg>
          <div className="flex-1">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink">Maintain a project? You can add your seal.</h2>
            <p className="mt-1 max-w-2xl text-[15px] text-ink-soft">
              Optional. Install the GitHub app on your repos to endorse contributors with your project&apos;s own seal and welcome first-timers with their stamp.
            </p>
          </div>
          <Link href="/maintainers" className="rounded-2xl bg-cover px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-[#1d2c63]">
            For maintainers
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function StoryCard({
  className,
  kicker,
  big,
  small,
  progress = 2,
  bigClass = "text-[92px] leading-none",
}: {
  className: string;
  kicker: string;
  big: string;
  small: string;
  progress?: number;
  bigClass?: string;
}) {
  return (
    <div className={`absolute aspect-[9/16] w-[200px] overflow-hidden rounded-[26px] p-5 text-white shadow-[0_30px_60px_-30px_rgba(20,32,74,.8)] ring-[6px] ring-[#121a3a] ${className}`}>
      <div className="flex gap-1">
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className={`h-[3px] flex-1 rounded-full ${i < progress ? "bg-white" : "bg-white/30"}`} />
        ))}
      </div>
      <p className="mt-8 text-[13px] text-white/75">{kicker}</p>
      <p className={`font-display font-extrabold tracking-[-0.05em] ${bigClass}`}>{big}</p>
      <p className="mt-2 text-[17px] leading-tight font-semibold">{small}</p>
    </div>
  );
}
