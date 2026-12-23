import type { MergedPull, Profile } from "./github";
import type { DesignFile } from "./design/schema";
import { hash, rng } from "./rand";
import { daysIn, summarise, type Activity } from "./travel/ring";
import { classify } from "./work";

// A fictional contributor with fictional projects. Demo stamps are never signed
// and never shown as verified.
export const DEMO_LOGIN = "demo";
export const isDemo = (login: string) => login.toLowerCase() === DEMO_LOGIN;

export const demoProfile: Profile = {
  login: "demo",
  name: "Ada Demo",
  avatarUrl: "/demo-portrait.svg",
  createdAt: "2017-03-14T09:00:00Z",
  bio: "Fictional contributor used to preview Open Pass.",
  location: "Everywhere",
};

type Repo = { repo: string; stars: number; lang: string; color: string; from: string; to: string; titles: string[] };

const REPOS: Repo[] = [
  {
    repo: "tidewater/tide", stars: 128000, lang: "Rust", color: "#dea584", from: "2024-02-09", to: "2026-12-04",
    titles: [
      "fix: panic on empty workspace", "Speed up lexer by 18%", "fix: race in incremental cache", "fix: wrong span in macro errors", "Remove dead codegen path",
      "Add test for nested generics", "fix: crash when target dir is a symlink", "perf: intern type names", "fix: off-by-one in line table", "feat: --explain for lint errors",
      "fix: leak in parser arena", "fix: hang on cyclic imports", "perf: cut allocations in resolver", "Add tests for edition migration", "fix: prevent double free on unwind",
      "fix: regression in const eval", "feat: colored diffs in diagnostics", "refactor: split borrow checker passes", "fix: handle CRLF in doc comments", "perf: memoize trait lookups",
      "docs: explain incremental builds", "fix: avoid stack overflow on deep match", "feat: support workspace-level lints", "fix: stale diagnostics after rename", "Add fuzz tests for the tokenizer",
      "fix: resolve paths on Windows", "refactor: simplify query plumbing", "fix: correct hygiene for nested macros",
      "fix: flush output on early exit", "fix: wrong exit code from check", "fix: deadlock in job server", "fix: missing newline at end of report", "fix: lost warnings in parallel builds", "fix: unicode columns in error carets",
    ],
  },
  {
    repo: "lumen-org/lumen", stars: 67000, lang: "Go", color: "#00ADD8", from: "2025-01-18", to: "2026-10-22",
    titles: [
      "Sanitize header values against injection", "Add structured logging option", "Fix race in connection pool", "feat: graceful shutdown hooks", "security: constant-time token compare",
      "feat: request-scoped metrics", "Fix leak when upstream closes early", "ci: run race detector nightly", "feat: per-route timeouts", "security: cap decompressed body size",
      "feat: HTTP/3 behind a flag", "docs: tracing guide", "Add tests for proxy headers",
    ],
  },
  {
    repo: "quill-js/quill-core", stars: 41200, lang: "TypeScript", color: "#3178c6", from: "2025-06-02", to: "2026-08-30",
    titles: ["perf: memoize selection ranges", "fix: IME composition on Safari", "perf: batch DOM writes", "fix: undo stack after paste", "perf: virtualize long documents", "feat: collaborative cursors"],
  },
  {
    repo: "orbital-labs/flightdeck", stars: 9800, lang: "C++", color: "#f34b7d", from: "2026-02-11", to: "2026-08-21",
    titles: ["Fix telemetry drift on long missions", "Add retry budget to downlink scheduler", "Correct off-by-one in frame counter", "ci: hardware-in-the-loop tests"],
  },
  { repo: "fernwood/docs-kit", stars: 2300, lang: "MDX", color: "#fcb32c", from: "2026-01-20", to: "2026-05-11", titles: ["docs: rewrite getting started", "docs: accessible code samples"] },
  { repo: "paperplane/pp-cli", stars: 640, lang: "Python", color: "#3572A5", from: "2025-11-02", to: "2025-11-02", titles: ["feat: shell completions for zsh and fish"] },
];

export const demoPulls: MergedPull[] = REPOS.flatMap((d) => {
  const r = rng(hash(d.repo));
  const from = Date.parse(`${d.from}T12:00:00Z`), to = Date.parse(`${d.to}T12:00:00Z`);
  return d.titles.map((title, i) => {
    const t = d.titles.length > 1 ? i / (d.titles.length - 1) : 0;
    const at = new Date(from + (to - from) * Math.min(1, Math.max(0, t + (i && t < 1 ? (r() - 0.5) * 0.04 : 0)))).toISOString();
    return {
      repo: d.repo,
      owner: d.repo.split("/")[0],
      ownerAvatar: "",
      ownerType: "Organization" as const,
      stars: d.stars,
      language: d.lang,
      languageColor: d.color,
      number: 1000 + hash(d.repo) % 900 + i * 137,
      title,
      url: "#",
      createdAt: at,
      mergedAt: at,
      additions: Math.round(12 + r() * 260),
      deletions: Math.round(4 + r() * 120),
      mergeCommit: null,
      githubSigned: false,
      signer: null,
      author: DEMO_LOGIN,
      mergedBy: "maintainer",
      kind: classify(title),
    };
  });
});

/** A believable year for the sample: busy weekdays, quiet weekends, a holiday in July, a push in autumn. */
export function demoActivity(year: number): Activity {
  const r = rng(hash(`demo${year}`)), today = Math.floor((Date.now() - Date.UTC(year, 0, 1)) / 86_400_000);
  const days = Array.from({ length: daysIn(year) }, (_, i) => {
    const week = new Date(Date.UTC(year, 0, 1 + i)).getUTCDay(), weekend = week === 0 || week === 6;
    const mood = 4.2 + 2.6 * Math.sin(i / 23) + (i > 250 && i < 305 ? 5 : 0), luck = r(), much = r();
    if (i > today || (i > 188 && i < 203) || luck < (weekend ? 0.62 : 0.13)) return 0;
    return Math.max(1, Math.round((weekend ? 0.4 : 1) * mood * (0.35 + 1.3 * much ** 1.7) + (much > 0.985 ? 14 : 0)));
  });
  const total = days.reduce((a, b) => a + b, 0);
  return summarise(days, total, Math.round(total * 0.81));
}

/** What these fictional maintainers put in their open-pass.json files. */
export const DEMO_DESIGNS: Record<string, DesignFile> = {
  "tidewater/tide": {
    inks: ["#8f2f12", "#15305c"], crest: "tidewater", motif: "tides", motto: "Leave the harbour better",
    classes: { entry: "Visitor", visa: "Deckhand", resident: "Crew", citizen: "Harbour master" },
    stamps: { fix: { name: "Leak plugged" }, performance: { name: "Fair wind" } },
  },
  "lumen-org/lumen": { inks: ["#0b5a6b", "#8a3d10"], crest: "lumen-9", motif: "contours", motto: "Keep the lights on", stamps: { security: { name: "Lamp guarded" } } },
  "quill-js/quill-core": { inks: ["#3a2a8f", "#0b6470"], crest: "quill", motif: "skyline", motto: "Write it down", stamps: { performance: { shape: "arch" } } },
  "orbital-labs/flightdeck": {
    inks: ["#1c2541", "#b3271f"], crest: "orbital-3", motif: "orbits", motto: "Go for launch",
    classes: { visa: "Flight crew" }, stamps: { fix: { name: "Anomaly fixed", shape: "circle" }, build: { name: "Ground crew" } },
  },
  "fernwood/docs-kit": { inks: ["#2c5a14", "#86204a"], crest: "fern", motif: "ridges" },
  "paperplane/pp-cli": { inks: ["#86204a", "#1b3f9c"], crest: "plane-2", motif: "tides" },
};
