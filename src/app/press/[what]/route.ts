import { emptyBadge, emptyInput, mergedSeal, projectSeal, wingsSample } from "@/lib/badge/badges";
import { emptySvg } from "@/lib/badge/empty";
import { plaqueSvg } from "@/lib/badge/plaque";
import { sealSvg } from "@/lib/badge/seal";
import { wingsSvg } from "@/lib/badge/wings";
import { crewRank } from "@/lib/crew";
import { parseDesign, resolveDesign, type DesignFile } from "@/lib/design/schema";
import { DEMO_DESIGNS } from "@/lib/demo";
import { REPO_PART_RE } from "@/lib/config";
import { UPKEEP, upkeepStep } from "@/lib/maintainer";
import { stampSvg, tileSvg } from "@/lib/stamp/render";
import { svgHeaders } from "@/lib/svg";
import { visaSvg } from "@/lib/visa/render";
import { within } from "@/lib/visitor";
import { CLASSES, isKind, levelFor, type VisaClass } from "@/lib/work";

type Ctx = { params: Promise<{ what: string }> };

// Proofs, not credentials: draws any design so the studio and the landing page
// can preview it. Nothing here claims that someone earned anything.
//   /press/stamp.svg?repo=o/r&kind=fix&count=4&design={json}
//   /press/merge.svg?repo=o/r&kind=fix, the picture our GitHub Action puts in a comment
//   /press/badge.svg?repo=o/r&kind=fix&count=24&design={json}
//   /press/merged.svg?count=25
//   /press/crew.svg?count=5
//   /press/maintainer.svg?count=15
//   /press/empty.svg?kind=merged, a badge before it is earned
//   /press/visa.svg?repo=o/r&class=resident&design={json}
export async function GET(req: Request, { params }: Ctx) {
  if (!(await within("press", 1200))) return new Response("Too many previews. Try again in a minute.", { status: 429, headers: { "Cache-Control": "no-store" } });
  const q = new URL(req.url).searchParams;
  const what = (await params).what.replace(/\.svg$/, "");
  const repo = q.get("repo") ?? "your-org/your-project";
  const parts = repo.split("/");
  if (parts.length !== 2 || !parts.every((p) => REPO_PART_RE.test(p))) return new Response("repo must look like owner/name", { status: 400 });

  let file: DesignFile | null = DEMO_DESIGNS[repo] ?? null;
  const raw = q.get("design");
  if (raw) {
    if (raw.length > 8000) return new Response("design is too large", { status: 400 });
    try {
      file = parseDesign(JSON.parse(raw));
    } catch {
      return new Response("design isn't valid JSON", { status: 400 });
    }
  }
  const design = resolveDesign(repo, file);
  const date = new Date().toISOString();
  const count = Math.max(1, Math.min(999, Number(q.get("count")) || 1));
  const headers = svgHeaders(300, 300);

  if (what === "stamp") {
    const kind = q.get("kind") ?? "feature";
    if (!isKind(kind)) return new Response("unknown kind", { status: 400 });
    return new Response(stampSvg({ repo, kind, count, level: levelFor(count), date, design, tilt: q.get("tilt") !== "0" }), { headers });
  }
  if (what === "merge") {
    const kind = q.get("kind") ?? "fix";
    if (!isKind(kind)) return new Response("unknown kind", { status: 400 });
    return new Response(tileSvg({ login: "demo", sample: true, repo, kind, count: 1, level: 1, foot: "PULL REQUEST #128", date, design }, 200), { headers });
  }
  if (what === "merged") {
    return new Response(sealSvg({ ...mergedSeal(count), shine: false }, `Badge preview for ${count} merged pull requests`, 400), { headers });
  }
  if (what === "crew") {
    const wings = wingsSample(crewRank(count));
    return new Response(wingsSvg({ ...wings, shine: q.get("still") !== "1" }, `Crew wings preview: ${wings.name}`, 400), { headers });
  }
  if (what === "maintainer") {
    const step = Math.max(0, upkeepStep({ people: count, merges: 0, stars: 0 }));
    return new Response(plaqueSvg({ login: "you", n: String(count), line: "contributors", step, shine: q.get("still") !== "1" }, `Maintainer badge preview: ${UPKEEP[step].name}`, 400), { headers });
  }
  if (what === "empty") {
    const b = emptyBadge(q.get("kind") ?? "merged");
    if (!b) return new Response("unknown kind", { status: 400 });
    return new Response(emptySvg(emptyInput(b), `${b.title} badge, not earned yet. It takes ${b.next?.need}`, 400), { headers });
  }
  if (what === "badge") {
    const kind = q.get("kind") ?? "feature";
    if (!isKind(kind)) return new Response("unknown kind", { status: 400 });
    return new Response(sealSvg({ ...projectSeal(repo, kind, count, design), shine: q.get("still") !== "1" }, `Badge preview for ${repo}`, 400), { headers });
  }
  if (what === "visa") {
    const tier = (CLASSES as readonly string[]).includes(q.get("class") ?? "") ? (q.get("class") as VisaClass) : "resident";
    const n = { entry: 1, visa: 4, resident: 14, citizen: 31 }[tier];
    const start = Date.parse("2025-01-10T12:00:00Z");
    const activity = Array.from({ length: n }, (_, i) => ({ at: new Date(start + ((i * 97) % 700) * 864e5).toISOString(), size: 20 + ((i * 53) % 200) }));
    activity.sort((a, b) => a.at.localeCompare(b.at));
    return new Response(visaSvg({ repo, login: "contributor", tier, design, activity, purposes: ["Bug fixes", "Features"], logo: null }), { headers });
  }
  return new Response("Not found", { status: 404 });
}

