import type { MergedPull, Profile } from "./github";

// A fictional contributor with fictional projects. Demo stamps are never signed
// and never shown as verified.
export const DEMO_LOGIN = "demo";
export const isDemo = (login: string) => login.toLowerCase() === DEMO_LOGIN;

export const demoProfile: Profile = {
  login: "demo",
  name: "Ada Demo",
  avatarUrl: "https://avatars.githubusercontent.com/u/9919?v=4",
  createdAt: "2017-03-14T09:00:00Z",
  bio: "Fictional contributor used to preview Upstream.",
  location: "Everywhere",
};

type Seed = [repo: string, stars: number, lang: string, color: string, prs: [string, string, number, number][]];

const seeds: Seed[] = [
  ["orbital-labs/flightdeck", 9800, "C++", "#f34b7d", [
    ["Fix telemetry drift on long missions", "2026-02-11", 48, 12],
    ["Add retry budget to downlink scheduler", "2026-05-03", 210, 40],
    ["Correct off-by-one in frame counter", "2026-08-21", 6, 3],
  ]],
  ["quill-js/quill-core", 41200, "TypeScript", "#3178c6", [
    ["perf: memoize selection ranges", "2026-03-02", 88, 140],
    ["fix: IME composition on Safari", "2026-06-18", 34, 9],
  ]],
  ["tidewater/tide", 128000, "Rust", "#dea584", [
    ["Speed up lexer by 18%", "2026-04-09", 320, 290],
    ["Remove dead codegen path", "2026-09-14", 12, 910],
    ["fix: panic on empty workspace", "2026-10-30", 22, 4],
    ["Add test for nested generics", "2026-11-05", 140, 0],
  ]],
  ["fernwood/docs-kit", 2300, "MDX", "#fcb32c", [
    ["docs: rewrite getting started", "2026-01-20", 400, 380],
  ]],
  ["lumen-org/lumen", 67000, "Go", "#00ADD8", [
    ["Fix race in connection pool", "2026-07-07", 61, 18],
    ["Add structured logging option", "2026-10-02", 240, 30],
  ]],
  ["paperplane/pp-cli", 640, "Python", "#3572A5", [
    ["fix typo in --help output and examples", "2025-11-02", 8, 8],
  ]],
];

export const demoPulls: MergedPull[] = seeds.flatMap(([repo, stars, lang, color, prs]) =>
  prs.map(([title, date, additions, deletions], i) => ({
    repo,
    owner: repo.split("/")[0],
    ownerAvatar: "",
    ownerType: "Organization" as const,
    stars,
    language: lang,
    languageColor: color,
    number: 1000 + i * 37 + repo.length,
    title,
    url: "#",
    createdAt: `${date}T18:00:00Z`,
    mergedAt: `${date}T21:30:00Z`,
    additions,
    deletions,
    mergeCommit: null,
    githubSigned: false,
    signer: null,
  })),
);
