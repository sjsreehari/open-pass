import { Stamp } from "@/components/Stamp";
import { stampTraits } from "@/lib/stamp/traits";
import type { Tier } from "@/lib/passport";

// Internal design surface for the stamp system. Not linked from the site.
export const metadata = { robots: { index: false } };

const repos = [
  "nasa/fprime",
  "rust-lang/rust",
  "vercel/next.js",
  "facebook/react",
  "torvalds/linux",
  "python/cpython",
  "kubernetes/kubernetes",
  "sindresorhus/awesome",
  "microsoft/vscode",
  "denoland/deno",
];
const tiers: Tier[] = ["entry", "visa", "resident", "citizen"];

export default function Lab() {
  return (
    <main className="visa-paper min-h-dvh p-8">
      <h1 className="text-2xl font-bold text-cover">Stamp lab</h1>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-6">
        {repos.map((repo, i) => (
          <figure key={repo} className="flex flex-col items-center">
            <Stamp repo={repo} tier="entry" date="2026-04-09T10:00:00Z" pr={1200 + i * 731} size={230} uid={`l${i}`} />
            <figcaption className="text-xs text-ink-soft">
              {repo}, {stampTraits(repo).shape}, {stampTraits(repo).ink.name}
            </figcaption>
          </figure>
        ))}
      </div>
      <h2 className="mt-12 text-xl font-bold text-cover">Tiers</h2>
      <div className="mt-6 grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-6">
        {tiers.map((tier) => (
          <figure key={tier} className="flex flex-col items-center">
            <Stamp repo="nasa/fprime" tier={tier} date="2026-04-09T10:00:00Z" pr={3417} size={340} uid={`t${tier}`} />
            <figcaption className="text-xs text-ink-soft">{tier}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
