/* eslint-disable @next/next/no-img-element -- pre-sized render */
import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/SiteChrome";
import { VerifyForm } from "@/components/VerifyForm";

export const metadata: Metadata = { title: "Check a stamp", description: "Paste a stamp link, a pull request or a username and see what GitHub says." };

const RULES: [string, string][] = [
  ["Someone else's project", "Merges into a repository you own never count."],
  ["Someone else's decision", "In projects under 50 stars, merging your own pull request doesn't count either."],
  ["A real change", "Fewer than 3 changed lines, typo fixes and whitespace don't earn stamps."],
  ["Read from GitHub", "Stamps are drawn from GitHub's own record each time, not typed in by anyone."],
];

export default function VerifyPage() {
  return (
    <Shell>
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8">
        <div className="grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <h1 className="text-[clamp(2.4rem,5vw,4rem)] leading-[0.96] ">Is this stamp real?</h1>
          <p className="mt-4 mb-8 max-w-lg text-lg leading-relaxed text-ink-soft">Paste a link from someone&apos;s README, a pull request, or their GitHub username.</p>
          <VerifyForm />
          <p className="mt-1 text-ink-soft">Nothing to paste? <Link href="/v/facebook/react/27513" className="font-semibold text-ink underline decoration-lilac decoration-2 underline-offset-4 hover:decoration-cover">Check a real React pull request</Link></p>
        </div>
        <img src="/art/open.webp" alt="An open passport with a visa on one page and four stamps on the other" width={1600} height={1200} className="order-first h-auto w-full rounded-2xl lg:order-none" />
        </div>
        <div className="mt-16">
          <h2 className="text-3xl">What a stamp has to pass</h2>
          <dl className="mt-6 grid gap-x-12 border-t border-line sm:grid-cols-2">
            {RULES.map(([t, d]) => (
              <div key={t} className="border-b border-line py-5">
                <dt className="text-lg font-bold">{t}</dt>
                <dd className="mt-0.5 leading-relaxed text-ink-soft">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>
    </Shell>
  );
}
