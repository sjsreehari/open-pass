import { DEMO_DESIGNS } from "@/lib/demo";
import { CLASSES, KINDS } from "@/lib/work";

// Internal proof sheet for stamps and visas. Not linked from the site.
export const metadata = { title: "Proof sheet", robots: { index: false } };

const repos = [...Object.keys(DEMO_DESIGNS), "your-org/your-project", "a/b", "averyveryverylongorg/with-a-really-long-name"];
const LEVEL_COUNTS = [1, 4, 11, 26];

export default function Lab() {
  /* eslint-disable @next/next/no-img-element */
  return (
    <main className="min-h-dvh bg-[#f4f5f8] p-6">
      <h1 className="text-xl font-bold">Kinds by level</h1>
      {LEVEL_COUNTS.map((count) => (
        <div key={count} className="grid grid-cols-8 gap-2">
          {KINDS.map((k, i) => <img key={k} alt="" src={`/press/stamp.svg?repo=${repos[i % 6]}&kind=${k}&count=${count}`} />)}
        </div>
      ))}
      <h1 className="mt-8 text-xl font-bold">Badges by rank</h1>
      {[1, 4, 11, 26, 60, 140].map((count, r) => (
        <div key={count} className={`grid grid-cols-8 gap-2 ${r % 2 ? "bg-[#0d1117]" : ""}`}>
          {KINDS.map((k, i) => <img key={k} alt="" src={`/press/badge.svg?still=1&repo=${repos[(i + r) % 9]}&kind=${k}&count=${count}`} />)}
        </div>
      ))}
      <h1 className="mt-8 text-xl font-bold">Projects</h1>
      <div className="grid grid-cols-9 gap-2">
        {repos.map((r) => <img key={r} alt="" src={`/press/stamp.svg?repo=${r}&kind=fix&count=4`} />)}
      </div>
      <h1 className="mt-8 text-xl font-bold">Visas</h1>
      <div className="grid grid-cols-4 gap-4">
        {CLASSES.flatMap((c, i) => [repos[i], repos[(i + 3) % 7]].map((r) => <img key={c + r} alt="" src={`/press/visa.svg?repo=${r}&class=${c}`} />))}
      </div>
    </main>
  );
}
