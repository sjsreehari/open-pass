/* eslint-disable @next/next/no-img-element -- generated SVGs and GIFs */
import Link from "next/link";
import type { CSSProperties } from "react";
import { CustomsSlip } from "@/components/landing/CustomsSlip";
import { HeroCover } from "@/components/landing/HeroCover";
import { Press } from "@/components/landing/Press";
import { InView } from "@/components/motion";
import { Shell } from "@/components/SiteChrome";
import { Invite } from "@/components/travel/Invite";
import { UsernameForm } from "@/components/UsernameForm";
import { samplePass } from "@/lib/travel/sample";
import { CLASS_INFO, CLASSES } from "@/lib/work";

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

        <section id="travel-back"><Invite pass={samplePass()} /></section>

        <section id="how" className="scroll-mt-6 border-t border-line bg-white/55 py-24">
          <div className={wrap}>
            <h2 className={h2}>The work decides the stamp</h2>
            <p className={`${lead} mb-12`}>A bug fix doesn&apos;t look like a feature, and your twentieth doesn&apos;t look like your first. Change the title and see.</p>
            <Press />
          </div>
        </section>

        <section className="py-24">
          <div className={wrap}>
            <h2 className={h2}>Keep coming back and the visa changes</h2>
            <p className={lead}>Each project issues one visa. Its engraving is drawn from your own merges there, so nobody else holds the same one.</p>
            <InView>
              <ol className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4 lg:gap-x-6">
                {CLASSES.map((c, i) => (
                  <li key={c}>
                    <div className="sheen rounded-xl shadow-[0_26px_40px_-26px_rgba(14,16,48,.65)]" style={{ "--d": `${0.2 + i * 0.22}s` } as CSSProperties}>
                      <img src={`/press/visa.svg?repo=tidewater/tide&class=${c}`} alt={`A project's visa after ${CLASS_INFO[c].meaning.toLowerCase()}`} loading="lazy" className="aspect-[71/100] w-full" />
                    </div>
                    <p className="mt-4 text-lg font-bold">{CLASS_INFO[c].meaning}</p>
                  </li>
                ))}
              </ol>
            </InView>
            <p className="mt-10">
              <Link href="/@demo" className={link}>Page through a sample passport</Link>
            </p>
          </div>
        </section>

        <section id="readme" className="scroll-mt-6 bg-[#0d1030] py-24 text-white">
          <div className={`${wrap} grid items-center gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]`}>
            <div>
              <h2 className={h2}>Badges for your README</h2>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#c3c7e2]">
                Each badge names the project and what you did there. The metal upgrades itself as you merge more, and a click takes the reader to the pull requests behind it.
              </p>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-[#c3c7e2]">Edit the link to claim work you didn&apos;t do, and it opens a page saying so.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Link href="/@demo/badges" className="rounded-xl bg-white px-5 py-3 font-semibold text-ink transition hover:bg-[#dfe1f5]">See sample badges</Link>
                <Link href="/@demo/tidewater/tide/fix" className="font-semibold underline decoration-2 underline-offset-4">See where a click lands</Link>
              </div>
            </div>
            <div className="rounded-xl border border-[#30363d] bg-[#0d1117] p-5 sm:p-7">
              <p className="font-mono text-[13px] text-[#8b949e]">ada / README.md</p>
              <p className="mt-4 border-b border-[#30363d] pb-2 text-2xl font-semibold text-[#e6edf3]">Hi, I&apos;m Ada</p>
              <p className="my-4 text-[#c9d1d9]">I fix compilers and the tools around them.</p>
              <div className="flex flex-wrap gap-2">
                <img src="/badge/demo/tidewater/tide/fix.svg" alt="Gold badge from tidewater/tide: 20 bugs fixed" width={160} height={165} loading="lazy" className="w-[calc(33%-6px)] max-w-[160px]" />
                <img src="/badge/demo/lumen-org/lumen/security.svg" alt="Security badge from lumen-org/lumen" width={160} height={165} loading="lazy" className="w-[calc(33%-6px)] max-w-[160px]" />
                <img src="/badge/demo/quill-js/quill-core/performance.svg" alt="Performance badge from quill-js/quill-core" width={160} height={165} loading="lazy" className="w-[calc(33%-6px)] max-w-[160px]" />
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

        <section className={`${wrap} py-28`}>
          <h2 className={`${h2} mb-8`}>Yours is already filled in</h2>
          <UsernameForm />
          <p className="mt-1 text-ink-soft">No sign-up. If a project has merged your code, the stamps are waiting.</p>
        </section>
      </main>
    </Shell>
  );
}
