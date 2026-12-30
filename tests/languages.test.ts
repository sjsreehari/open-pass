import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { achievements } from "@/lib/badge/achievements";
import { FOR, RANKS } from "@/lib/badge/ranks";
import { careerReadme } from "@/lib/badge/shelf";
import { CREW_RANKS, FOUNDING } from "@/lib/crew";
import { SHAPES } from "@/lib/design/schema";
import { BADGE_GUIDE, CREW_GUIDE, FAQ, RULES } from "@/lib/guide";
import { inLang, LANG_LIST, plainPath, speak, upper, type Lang } from "@/lib/lang";
import { lookup } from "@/lib/lookup";
import { pageMeta } from "@/lib/seo";
import { WORDS } from "@/lib/words";
import { CLASS_INFO, KIND_INFO, LEVELS } from "@/lib/work";
import { pull } from "./people";

const OTHERS = LANG_LIST.filter((l) => l !== "en");
const all = (l: Exclude<Lang, "en">) => ({ ...WORDS[l].ui, ...WORDS[l].guide });

/** Every phrase in the code that goes through t(), t.n() or msg(), and the files it is in. */
const used = new Map<string, string[]>();
const texts = (n: ts.Node): string[] =>
  ts.isStringLiteralLike(n) ? [n.text] : ts.isConditionalExpression(n) ? [...texts(n.whenTrue), ...texts(n.whenFalse)] : ts.isParenthesizedExpression(n) ? texts(n.expression) : [];
for (const file of readdirSync("src", { recursive: true, encoding: "utf8" }).filter((f) => /\.tsx?$/.test(f))) {
  const code = readFileSync(`src/${file}`, "utf8");
  // which arguments hold English. The last two are helpers in lib that pass theirs on to t
  const HOLDS: Record<string, [from: number, to: number]> = { t: [0, 1], msg: [0, 1], "(await pageT(params))": [0, 1], "t.n": [1, 3], count: [1, 3], make: [2, 4] };
  const visit = (n: ts.Node) => {
    const at = ts.isCallExpression(n) && Object.hasOwn(HOLDS, n.expression.getText()) ? HOLDS[n.expression.getText()] : null;
    if (at) for (const text of (n as ts.CallExpression).arguments.slice(...at).flatMap(texts)) used.set(text, [...(used.get(text) ?? []), code]);
    ts.forEachChild(n, visit);
  };
  visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
}
// and what is kept in lists
const listed = [
  ...Object.values(KIND_INFO).flatMap((k) => [k.label, k.stamp, ...k.did]), ...Object.values(LEVELS).map((l) => l.finish), ...Object.values(CLASS_INFO).flatMap((c) => [c.label, c.meaning]),
  ...Object.values(FOR).flat(), ...Object.values(RANKS).map((r) => r.name), ...CREW_RANKS.map((r) => r.name), FOUNDING, ...SHAPES.map(upper),
  ...[...BADGE_GUIDE, CREW_GUIDE].flatMap((b) => [b.name, b.shows]), ...RULES.flatMap((r) => [r.name, r.text]), ...FAQ.flatMap((f) => [f.q, f.a]),
  ...["github", "github-ask", "documents", "visitor"].flatMap((f) => [...readFileSync(`src/lib/${f}.ts`, "utf8").matchAll(/new GitHubError\("([^"]+)"/g)].map((m) => m[1])),
];
const english = new Set([...used.keys(), ...listed]);
const gaps = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe.each(OTHERS)("the words in %s", (lang) => {
  const words = all(lang);
  it("are all there", () => expect([...english].filter((e) => !words[e]?.trim())).toEqual([]));
  it("have nothing left over from English that is gone", () => expect(Object.keys(words).filter((e) => !english.has(e))).toEqual([]));
  it("fill the same gaps", () => {
    for (const [e, text] of Object.entries(words)) expect(gaps(text), e).toEqual(gaps(e));
  });
  it("reach the browser when it needs them", () => {
    const wanted = [...used].filter(([, files]) => files.some((code) => code.startsWith('"use client"'))).map(([e]) => e);
    expect(wanted.filter((e) => !WORDS[lang].ui[e])).toEqual([]);
  });
});

describe("speaking a language", () => {
  const t = speak("de", { "{n} merge": "{n} Merge", "{n} merges": "{n} Merges", "Open^gate": "Offen" });
  it("counts, fills gaps and falls back to English", () => {
    expect(t.n(1, "{n} merge", "{n} merges")).toBe("1 Merge");
    expect(t.n(1200, "{n} merge", "{n} merges")).toBe("1.200 Merges");
    expect(t("{who} got {n}", { who: "{n}", n: 2 })).toBe("{n} got 2");
    expect([t("Open^gate"), speak("en")("Open^gate")]).toEqual(["Offen", "Open"]);
  });
  it("leaves names people chose alone", () => expect(["constructor", "{x}", "Fair wind"].map((name) => t(name))).toEqual(["constructor", "{x}", "Fair wind"]));
});

describe("addresses", () => {
  it.each([["/", "/es"], ["/verify", "/es/verify"], ["/@ada/vercel/next.js", "/es/@ada/vercel/next.js"], ["/llms.txt", "/llms.txt"], ["/credential/ada/a/b/fix", "/credential/ada/a/b/fix"], ["https://github.com", "https://github.com"], ["#yours", "#yours"]])("%s is %s in Spanish", (path, there) => {
    expect(inLang("es", path)).toBe(there);
    expect(inLang("en", path)).toBe(path);
  });
  it.each([["/es", "/"], ["/es/verify", "/verify"], ["/en/u/ada/badges", "/@ada/badges"], ["/de/%40ada", "/@ada"], ["/@demo", "/@demo"], ["/studio", "/studio"], ["/hidden", "/hidden"]])("%s is plainly %s", (path, plain) => expect(plainPath(path)).toBe(plain));

  it.each([["https://getopenpass.dev/es/@ada/acme/rocket/fix", "/@ada/acme/rocket/fix"], ["https://getopenpass.dev/@ada", "/@ada"], ["https://github.com/es/rocket/pull/3", "/v/es/rocket/3"], ["https://github.com/es", "/@es"], ["es", "/@es"]])("%s can be pasted to verify it", (pasted, page) => expect(lookup(pasted)).toBe(page));

  it("tells search engines where the other languages are, except for pages only in English", () => {
    const page = { title: "", description: "", path: "/verify" };
    expect(pageMeta({ ...page, t: speak("fr") }).alternates).toEqual({ canonical: "/fr/verify", languages: { ...Object.fromEntries(LANG_LIST.map((l) => [l, inLang(l, "/verify")])), "x-default": "/verify" } });
    expect(pageMeta(page).alternates).toEqual({ canonical: "/verify", languages: undefined });
    const listed = sitemap().map((p) => new URL(p.url).pathname);
    expect(listed).toEqual(expect.arrayContaining(["/", "/es", "/de/verify", "/travel-back"]));
    expect(listed).not.toContain("/es/travel-back");
  });
});

it("keeps README code in English, whatever the reader speaks", () => {
  const stats = { topRank: null, issuesResolved: 0, reviews: 0 }, t = speak("es", all("es"));
  expect(achievements([pull()], stats, undefined, undefined, t)[0].label).not.toMatch(/merged/);
  expect(careerReadme("https://getopenpass.dev", "ada", achievements([pull()], stats).slice(0, 1))).toContain('alt="1 PR merged"');
});

// The footer is a grid of letters, and what doesn't fit is cut off without a word.
describe.each(LANG_LIST)("the footer in %s", (lang) => {
  const t = lang === "en" ? speak("en") : speak(lang, all(lang)), cols = lang === "en" ? 46 : 54; // --cols in footer.css
  const long = (...labels: string[]) => labels.map((l) => t(l)).join("").length;
  it("fits its lines on a wide screen", () => {
    // 1.2 letters of margin, two arrows between words, and four that end the last line. Half a letter over
    // doesn't show, since a letter has air at its side
    expect(1.2 + long("README badges", "Travel Back", "Sample passport") + 4).toBeLessThanOrEqual(cols);
    expect(1.2 + long("How it works", "Verify", "Maintainers", "GitHub") + 6).toBeLessThanOrEqual(cols - 4 + 0.5);
  });
  it("fits its lines on a phone", () => {
    for (const label of ["README badges", "Sample passport", "How it works", "Verify", "Maintainers"]) expect(1.2 + long(label)).toBeLessThanOrEqual(24.6);
    for (const name of ["Your GitHub name", "A friend's name"]) expect(1.2 + long(name) + 0.3 + 2.4 + Math.max(long("Open"), long("Wait"))).toBeLessThanOrEqual(24.6);
  });
});
