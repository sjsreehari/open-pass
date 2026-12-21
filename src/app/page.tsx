/* eslint-disable @next/next/no-img-element -- generated SVGs and GIFs */
import Link from "next/link";
import { Suspense, type CSSProperties } from "react";
import { Featured, FeaturedSkeleton } from "@/components/landing/Featured";
import { CustomsSlip } from "@/components/landing/CustomsSlip";
import { HeroCover } from "@/components/landing/HeroCover";
import { Press } from "@/components/landing/Press";
import { InView } from "@/components/motion";
import { Shell } from "@/components/SiteChrome";
import { Invite } from "@/components/travel/Invite";
import { UsernameForm } from "@/components/UsernameForm";
import { samplePass } from "@/lib/travel/sample";
import { TRAVEL_YEAR } from "@/lib/travel/trip";

const h2 = "text-[clamp(2rem,4.2vw,3.2rem)] leading-[1.04] font-extrabold tracking-[-0.02em] text-balance";
const lead = "mt-4 max-w-xl text-lg leading-relaxed text-ink-soft";
const wrap = "mx-auto max-w-6xl px-4 sm:px-8";
const link = "font-semibold text-ink underline decoration-2 underline-offset-4 decoration-lilac hover:decoration-cover";

const PROJECTS = ["tidewater/tide", "lumen-org/lumen", "quill-js/quill-core", "orbital-labs/flightdeck", "fernwood/docs-kit"];

export default function Home() {
  return (
    <Shell>
      <main>
        <HeroCover />

        <section id="get" className="scroll-mt-6 pb-24">
          <div className={wrap}>
            <h2 className={h2}>Three things, made from your merges</h2>
            <p className={lead}>Nothing to set up. Type a username and all three are ready.</p>
            <ul className="get-row mt-10 grid gap-5 md:grid-cols-3">
              <li>
                <Link href="/@demo" className="get-card h-full">
                  <span className="get-art bg-[radial-gradient(80%_80%_at_50%_40%,#eef0fb,#dfe2f2)]">
                    <img src="/art/passport-front.webp" alt="" width={900} height={782} loading="lazy" className="w-[86%] drop-shadow-[0_18px_22px_rgba(14,16,48,.18)]" />
                  </span>
                  <span className="p-6">
                    <span className="block text-xl font-extrabold">Your passport</span>
                    <span className="mt-1.5 block text-ink-soft">Every project that merged your code stamps a page. Flip through it like a real one.</span>
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/@demo/badges" className="get-card h-full">
                  <span className="get-art bg-[#0d1030]">
                    <img src="/badge/demo/projects.svg?size=360" alt="" width={180} height={180} loading="lazy" className="absolute w-[44%] -translate-x-[42%] -rotate-6" />
                    <img src="/badge/demo/merged.svg?size=360" alt="" width={180} height={180} loading="lazy" className="absolute w-[44%] translate-x-[42%] rotate-6" />
                  </span>
                  <span className="p-6">
                    <span className="block text-xl font-extrabold">Badges</span>
                    <span className="mt-1.5 block text-ink-soft">For your README, LinkedIn and X. They go from copper to gold as you merge more.</span>
                  </span>
                </Link>
              </li>
              <li>
                <Link href="/@demo/travel-back" className="get-card h-full">
                  <span className="get-art bg-[radial-gradient(90%_90%_at_60%_30%,#3a3fa0,#14174d)]">
                    <img src="/travel-back/demo/card/departures-coral/card.svg" alt="" width={1080} height={1920} loading="lazy" className="absolute top-[12%] w-[44%] -rotate-3 rounded-xl shadow-[0_24px_36px_-16px_rgba(0,0,0,.6)]" />
                  </span>
                  <span className="p-6">
                    <span className="block text-xl font-extrabold">{`Travel Back ${TRAVEL_YEAR}`}</span>
                    <span className="mt-1.5 block text-ink-soft">Your year in open source as a story, with cards to share when you land.</span>
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </section>

        <section id="featured" className="scroll-mt-6 border-t border-line bg-white/55 py-24">
          <div className={wrap}>
            <h2 className={h2}>Open someone else&apos;s first</h2>
            <p className={`${lead} mb-10`}>Real passports from people whose code runs half the internet.</p>
            <Suspense fallback={<FeaturedSkeleton />}>
              <Featured />
            </Suspense>
          </div>
        </section>

        <section id="travel-back"><Invite pass={samplePass()} /></section>

        <section id="how" className="scroll-mt-6 border-t border-line bg-white/55 py-24">
          <div className={wrap}>
            <h2 className={h2}>The work decides the stamp</h2>
            <p className={`${lead} mb-12`}>A bug fix doesn&apos;t look like a feature, and your twentieth doesn&apos;t look like your first. Change the title and see.</p>
            <Press />
          </div>
        </section>

        <section id="readme" className="scroll-mt-6 bg-[#0d1030] py-24 text-white">
          <div className={`${wrap} grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}>
            <div>
              <h2 className={h2}>Badges for your README</h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#c3c7e2]">
                Pull requests merged, projects, your best rank and years in open source. Each badge upgrades itself as you go, and a click shows the work behind it.
              </p>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#c3c7e2]">Every number comes from GitHub, so nobody can claim one they didn&apos;t earn.</p>
              <div className="mt-8">
                <Link href="/@demo/badges" className="inline-block rounded-xl bg-white px-5 py-3 font-semibold text-ink transition hover:bg-[#dfe1f5]">See sample badges</Link>
              </div>
            </div>
            <div className="rounded-xl border border-[#30363d] bg-[#0d1117] p-5 sm:p-7">
              <p className="font-mono text-[13px] text-[#8b949e]">ada / README.md</p>
              <p className="mt-4 border-b border-[#30363d] pb-2 text-2xl font-semibold text-[#e6edf3]">Hi, I&apos;m Ada</p>
              <p className="my-4 text-[#c9d1d9]">I fix compilers and the tools around them.</p>
              <div className="flex flex-wrap gap-2">
                {(["merged", "projects", "top"] as const).map((k) => (
                  <img key={k} src={`/badge/demo/${k}.svg?size=320`} alt={`Sample ${k} badge`} width={160} height={160} loading="lazy" className="w-[calc(33%-6px)] max-w-[160px]" />
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="maintainers" className="scroll-mt-6 py-24">
          <div className={wrap}>
            <h2 className={h2}>Your project, your stamp</h2>
            <p className={lead}>
              The same bug fix, stamped by five projects. Choose your inks, crest, shapes and words, then commit one file. Your repository&apos;s own permissions decide who can change it.
            </p>
            <InView className="my-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {PROJECTS.map((r, i) => (
                <img key={r} src={`/press/stamp.svg?repo=${r}&kind=fix&count=${[11, 4, 24, 11, 4][i]}`} alt={`Bug fix stamp designed by ${r}`} loading="lazy" className={`strike-seen aspect-square w-full ${i === 2 ? "" : "ink"}`} style={{ "--d": `${0.1 + i * 0.13}s` } as CSSProperties} />
              ))}
            </InView>
            <Link href="/studio" className="inline-block rounded-xl bg-cover px-6 py-3.5 text-lg font-semibold text-white transition hover:bg-[#262d63]">Design your stamps</Link>
          </div>
        </section>

        <section id="trust" className="scroll-mt-6 border-t border-line bg-white/55 py-24">
          <div className={`${wrap} grid items-center gap-x-16 gap-y-14 lg:grid-cols-2`}>
            <div>
              <h2 className={h2}>Nobody can stamp their own passport</h2>
              <p className={lead}>
                Merges into your own repositories never count, and neither does approving yourself in a small project. We read GitHub&apos;s public record, sign it, and publish the key, so you don&apos;t have to take our word for it.
              </p>
              <p className="mt-6"><Link href="/verify" className={link}>Check a stamp or a pull request</Link></p>
            </div>
            <div className="receipt-wrap"><CustomsSlip /></div>
          </div>
        </section>

        <section className={`${wrap} grid items-center gap-x-12 gap-y-6 py-24 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]`}>
          <div>
            <h2 className={`${h2} mb-8`}>Yours is already filled in</h2>
            <UsernameForm />
            <p className="mt-1 text-ink-soft">No sign-up. If a project has merged your code, the stamps are waiting.</p>
          </div>
          <img src="/art/passport-front.webp" alt="" width={900} height={782} loading="lazy" className="order-first mx-auto w-[min(78%,420px)] md:order-none md:w-full" />
        </section>
      </main>
    </Shell>
  );
}
