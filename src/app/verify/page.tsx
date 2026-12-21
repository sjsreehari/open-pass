import type { Metadata } from "next";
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
      <main className="mx-auto grid max-w-6xl gap-x-20 gap-y-14 px-4 pt-10 pb-28 sm:px-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="text-[clamp(2.2rem,5vw,3.6rem)] leading-[1] font-extrabold tracking-[-0.02em]">Is this stamp real?</h1>
          <p className="mt-4 mb-8 max-w-lg text-lg leading-relaxed text-ink-soft">Paste a link from someone&apos;s README, a pull request, or their GitHub username.</p>
          <VerifyForm />
        </div>
        <div>
          <h2 className="text-xl font-bold">What a stamp has to pass</h2>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {RULES.map(([t, d]) => (
              <div key={t} className="py-4">
                <dt className="font-semibold">{t}</dt>
                <dd className="mt-0.5 leading-relaxed text-ink-soft">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </main>
    </Shell>
  );
}
