import { careerBadges } from "@/lib/badge/badges";
import { appUrl, isValidLogin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import { loadPassport } from "@/lib/documents";
import { GitHubError } from "@/lib/github";
import { badgeCode, bannerCode, rowCode } from "@/lib/guide";
import { listing } from "@/lib/work";

// /@<login>/readme.md : the badges someone has really earned, with the Markdown
// to paste. Written for AI assistants that are editing a README, and readable by people.

const text = (body: string, status = 200) =>
  new Response(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400" : "no-store",
      "Access-Control-Allow-Origin": "*",
      "X-Robots-Tag": "noindex",
    },
  });
const upper = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

export async function GET(_req: Request, { params }: { params: Promise<{ login: string }> }) {
  const { login: asked } = await params;
  if (!isValidLogin(asked)) return text("That isn't a GitHub username.\n", 400);
  try {
    const p = await loadPassport(asked);
    const { login } = p.profile, base = appUrl();
    if (!p.visas.length) {
      return text(`# @${login}\n\nNo badges yet. The first one appears after a project @${login} doesn't own merges one of their pull requests, so there is nothing to add to a README for now.\n\nWhat counts: ${base}/how-it-works\n`);
    }
    const earned = (await careerBadges(login)).filter((b) => b.earned);
    const n = p.visas.length;
    return text(`# README badges for @${login}
${isDemo(login) ? "\nThis is the sample person and the projects are made up. Use a real GitHub username instead of \"demo\".\n" : ""}
Counted from public GitHub data. Every badge links to its proof and updates on its own. Pick a few: one to four look better than all of them.

Merged into ${n} ${n === 1 ? "project" : "projects"} @${login} doesn't own, including ${listing(p.visas.slice(0, 3).map((v) => v.repo))}.

## Banner, for the top of a README

\`\`\`md
${bannerCode(base, login)}
\`\`\`

## Best project badges in one row

\`\`\`md
${rowCode(base, login)}
\`\`\`

## Single badges
${earned.map((b) => `
### ${b.title}: ${upper(b.sentence)}

\`\`\`html
${badgeCode(base, login, b.kind, upper(b.sentence))}
\`\`\`
`).join("")}
Pick project badges and stamps by hand: ${base}/@${login}/embed
All badges and rules: ${base}/readme-badges
`);
  } catch (e) {
    if (e instanceof GitHubError) return text(`${e.message}\n`, e.code === "not_found" ? 404 : 503);
    console.error(e);
    return text("Couldn't read this right now. Try again in a minute.\n", 500);
  }
}
