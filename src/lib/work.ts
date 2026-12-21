// What kind of work a merged pull request was, and how far someone has taken it.
// Pure: used by the server, the landing page's live press, and the studio.

export const KINDS = ["feature", "fix", "performance", "security", "docs", "tests", "refactor", "build"] as const;
export type Kind = (typeof KINDS)[number];
export const isKind = (s: string): s is Kind => (KINDS as readonly string[]).includes(s);

export const KIND_INFO: Record<Kind, { label: string; stamp: string; did: (n: number) => string }> = {
  feature: { label: "Features", stamp: "Feature", did: (n) => `shipped ${n} ${n === 1 ? "feature" : "features"}` },
  fix: { label: "Bug fixes", stamp: "Bug fix", did: (n) => `fixed ${n} ${n === 1 ? "bug" : "bugs"}` },
  performance: { label: "Performance", stamp: "Performance", did: (n) => `made it faster ${n === 1 ? "once" : `${n} times`}` },
  security: { label: "Security", stamp: "Security", did: (n) => `hardened security ${n === 1 ? "once" : `${n} times`}` },
  docs: { label: "Docs", stamp: "Docs", did: (n) => `improved the docs ${n === 1 ? "once" : `${n} times`}` },
  tests: { label: "Tests", stamp: "Tests", did: (n) => `strengthened the tests ${n === 1 ? "once" : `${n} times`}` },
  refactor: { label: "Refactoring", stamp: "Refactor", did: (n) => `cleaned up the code ${n === 1 ? "once" : `${n} times`}` },
  build: { label: "Build and CI", stamp: "Build", did: (n) => `improved the build ${n === 1 ? "once" : `${n} times`}` },
};

const PREFIX: Record<string, Kind> = {
  feat: "feature", feature: "feature", fix: "fix", bugfix: "fix", hotfix: "fix", perf: "performance", docs: "docs", doc: "docs",
  test: "tests", tests: "tests", refactor: "refactor", style: "refactor", cleanup: "refactor", build: "build", ci: "build",
  chore: "build", deps: "build", security: "security", sec: "security",
};

const LABELS: [RegExp, Kind][] = [
  [/security|vulnerab/, "security"],
  [/\bperf|performance/, "performance"],
  [/\b(bug|regression|defect|crash)/, "fix"],
  [/\bdocs?\b|documentation/, "docs"],
  [/\btests?\b|testing/, "tests"],
  [/refactor|clean.?up|tech.?debt/, "refactor"],
  [/\bci\b|\bbuild\b|dependenc|infra/, "build"],
  [/feature|enhancement/, "feature"],
];

const WORDS: [RegExp, Kind][] = [
  [/\b(cve-\d+|security|vulnerab\w*|xss|csrf|ssrf|injection|sanitiz\w*|redos)\b/, "security"],
  [/\b(docs?|readme|documentation|guide|tutorial|changelog|typos?)\b/, "docs"],
  [/^(fix|fixes|fixed)\b/, "fix"],
  [/\b(speed up|faster|perf|performance|optimi[sz]\w*|memoi[sz]\w*|latency|throughput)\b/, "performance"],
  [/\b(tests?|coverage|e2e|fuzz\w*|benchmarks?)\b/, "tests"],
  [/\b(fix\w*|bugs?|crash\w*|panic\w*|race|leak\w*|regression|correct|prevent|avoid|resolve\w*)\b/, "fix"],
  [/\b(refactor\w*|clean ?up|simplif\w*|remove|rename|dead code|dedupe|extract)\b/, "refactor"],
  [/\b(ci|bump|upgrade|dependenc\w*|workflow|docker\w*|release|lint\w*|toolchain)\b/, "build"],
];

/**
 * Read in order of how deliberate the signal is: the author's conventional
 * commit prefix, then the project's own labels, then the words in the title.
 */
export function classify(title: string, labels: string[] = []): Kind {
  const t = title.trim().toLowerCase();
  if (WORDS[0][0].test(t)) return "security";
  const prefix = /^(\w+)(\([^)]*\))?!?:/.exec(t)?.[1];
  if (prefix && PREFIX[prefix]) return PREFIX[prefix];
  for (const [re, kind] of LABELS) if (labels.some((l) => re.test(l.toLowerCase()))) return kind;
  for (const [re, kind] of WORDS) if (re.test(t)) return kind;
  return "feature";
}

// ── Levels: how a stamp's finish grows with repeat work of one kind ────────
export type Level = 1 | 2 | 3 | 4;
export const LEVELS: Record<Level, { min: number; numeral: string; finish: string }> = {
  1: { min: 1, numeral: "I", finish: "Single ink" },
  2: { min: 3, numeral: "II", finish: "Double ring, engraved ground" },
  3: { min: 8, numeral: "III", finish: "Two inks, solid border" },
  4: { min: 20, numeral: "IV", finish: "Reversed, with gold foil" },
};

export function levelFor(count: number): Level {
  return count >= 20 ? 4 : count >= 8 ? 3 : count >= 3 ? 2 : 1;
}

export function nextLevel(count: number): { level: Level; need: number } | null {
  const l = levelFor(count);
  if (l === 4) return null;
  const n = (l + 1) as Level;
  return { level: n, need: LEVELS[n].min - count };
}

// ── Visa classes: how much of a project's trust someone has earned ─────────
export const CLASSES = ["entry", "visa", "resident", "citizen"] as const;
export type VisaClass = (typeof CLASSES)[number];
export const CLASS_INFO: Record<VisaClass, { label: string; min: number; meaning: string }> = {
  entry: { label: "Single entry", min: 1, meaning: "First merge" },
  visa: { label: "Multiple entry", min: 3, meaning: "3 merges" },
  resident: { label: "Resident", min: 10, meaning: "10 merges" },
  citizen: { label: "Citizen", min: 25, meaning: "25 merges" },
};
export function classFor(count: number): VisaClass {
  return count >= 25 ? "citizen" : count >= 10 ? "resident" : count >= 3 ? "visa" : "entry";
}

/** "a, b and c" */
export const listing = (items: string[]) => (items.length < 2 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
