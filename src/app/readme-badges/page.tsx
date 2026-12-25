/* eslint-disable @next/next/no-img-element -- generated badge SVGs */
import Link from "next/link";
import { BadgeMaker, PromptField } from "@/components/guide/BadgeMaker";
import { Faq } from "@/components/guide/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/SiteChrome";
import { appUrl, ART } from "@/lib/config";
import { CREW_RANKS } from "@/lib/crew";
import { BADGE_GUIDE, FAQ, METAL_NAMES } from "@/lib/guide";
import { article, crumbs, faqGraph, pageMeta, REPO_URL } from "@/lib/seo";

const path = "/readme-badges";
const title = "GitHub README badges for merged pull requests";
const description = "Free badges for your GitHub README that count the pull requests, projects and years behind your open source work. Paste one line. No token or workflow.";
export const metadata = pageMeta({ title, description, path, image: "/og/badge/demo/all" });

const ASKED = FAQ.slice(1, 8);
const h2 = "text-[clamp(1.8rem,3.2vw,2.7rem)] leading-[1.05] text-balance";
const lead = "mt-3 max-w-2xl text-lg leading-relaxed text-ink-soft";

export default function ReadmeBadges() {
  return (
    <Shell>
      <JsonLd graph={[article(title, description, path), crumbs("README badges", path), faqGraph(ASKED)]} />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div>
            <h1 className="text-[clamp(2.3rem,4.8vw,3.9rem)] leading-[0.98] text-balance">{title}</h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft">Show the work other projects accepted. A badge is one picture with your username in its address, so there is no token, workflow or sign-up, and the number goes up on its own.</p>
            <ol className="mt-8 grid gap-3 text-lg">
              {["Type your username and pick a badge.", "Copy the code.", "Paste it into README.md and commit."].map((s, i) => (
                <li key={s} className="flex items-baseline gap-4"><span className="display w-5 text-2xl text-cover">{i + 1}</span>{s}</li>
              ))}
            </ol>
            <p className="mt-8 text-ink-soft">New to profile READMEs? <Link href="/github-profile-readme" className="link font-semibold text-ink">Start with the guide</Link></p>
          </div>
          <BadgeMaker base={appUrl()} />
        </div>

        <section className="mt-24">
          <h2 className={h2}>Seven badges, five metals</h2>
          <p className={lead}>Each badge shows a real number. As it grows, the metal climbs from copper to aurora.</p>
          <div className="mt-8 overflow-x-auto">
            {/* on a phone each badge is a block, and the roles keep it a table for a screen reader */}
            <table role="table" className="metal-table">
              <thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col" className="w-20"><span className="sr-only">Picture</span></th><th role="columnheader" scope="col">Badge</th>{METAL_NAMES.map((m) => <th key={m} role="columnheader" scope="col">{m}</th>)}</tr></thead>
              <tbody role="rowgroup">
                {BADGE_GUIDE.map((b) => (
                  <tr key={b.kind} role="row">
                    <td role="cell"><img src={`/badge/demo/${b.kind}.svg?still=1&${ART}`} alt={`Sample ${b.name} badge`} width={64} height={64} loading="lazy" className="size-16" /></td>
                    <th role="rowheader" scope="row" className="max-w-xs"><span className="block text-lg font-bold">{b.name}</span><span className="block text-[15px] font-normal text-ink-soft">{b.shows}</span></th>
                    {b.steps.map((n, i) => <td key={n} role="cell" className="metal-step"><i aria-hidden>{METAL_NAMES[i]}</i>{b.step(n)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="crew" className="mt-24 scroll-mt-6">
          <h2 className={h2}>Join the crew, get your wings</h2>
          <p className={lead}>Open Pass is open source too. Get a pull request merged into it and you earn crew wings, with a crew number that is yours for life. They grow as you do.</p>
          <ol className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {CREW_RANKS.map((r) => (
              <li key={r.name} className="text-center">
                <img src={`/press/crew.svg?count=${r.min}&still=1&${ART}`} alt={`${r.name} wings`} width={400} height={412} loading="lazy" className="h-auto w-full" />
                <p className="mt-1 font-bold">{r.name}</p>
                <p className="text-[15px] text-ink-soft">{r.min === 1 ? "First merge" : `${r.min} merges`}</p>
              </li>
            ))}
          </ol>
          <a href={`${REPO_URL}/issues`} className="btn mt-8">Find something to fix</a>
        </section>

        <section className="mt-24 grid grid-cols-[minmax(0,1fr)] items-start gap-x-16 gap-y-6 lg:grid-cols-2">
          <div>
            <h2 className={h2}>Using an AI assistant?</h2>
            <p className={lead}>Paste this into ChatGPT, Claude, Copilot or Cursor. It reads the badges you have really earned and adds the right code, so it has nothing to make up.</p>
            <p className="mt-4 text-ink-soft">The details it needs are in <a href="/llms.txt" className="link font-semibold text-ink">llms.txt</a>.</p>
          </div>
          <PromptField base={appUrl()} />
        </section>

        <section className="mt-24">
          <h2 className={`${h2} mb-8`}>Questions about the badges</h2>
          <Faq list={ASKED} />
        </section>
      </main>
    </Shell>
  );
}
