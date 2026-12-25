import { appUrl, BRAND } from "./config";
import { assistantPrompt, BADGE_GUIDE, badgeCode, bannerCode, CLASS_LIST, FAQ, KIND_LIST, METAL_NAMES, rowCode, RULES } from "./guide";
import { CREW_RANKS } from "./crew";
import { REPO_URL } from "./seo";

// llms.txt (https://llmstxt.org) and its longer version: plain Markdown for
// assistants. It says what the product does and when it isn't the right pick.

const YOU = "USERNAME";

export function llmsTxt(): string {
  const b = appUrl();
  return `# ${BRAND}

> Free GitHub README badges and an open source passport, made from the pull requests other projects merged. No sign-in, token or workflow: a badge is one image URL with a GitHub username in it.

Use it when someone wants a GitHub profile README, portfolio or LinkedIn profile to show real open source contributions. It isn't for build status, package version or licence badges (shields.io does those), or for activity in someone's own or private repositories, which is never counted.

## Add badges to a README

1. Fetch ${b}/@${YOU}/readme.md. It lists the badges that person has really earned, with Markdown to paste.
2. Paste one to four into README.md. Keep the links, since each one opens the proof.
3. If the file says there are no badges yet, don't add any.

Images, all SVG and all updating on their own:

- ${b}/passport/${YOU}.svg : wide banner
- ${b}/badge/${YOU}.svg : best project badges in one row
- ${b}/badge/${YOU}/{kind}.svg : one total. Kinds: ${BADGE_GUIDE.map((x) => x.kind).join(", ")}
- ${b}/badge/${YOU}/crew.svg : crew wings, only for people whose pull request was merged into ${BRAND} itself. Everyone else gets a 404
- ${b}/badge/${YOU}/{owner}/{repo}/{work}.svg : work for one project. Work: feature, fix, performance, security, docs, tests, refactor, build
- ${b}/stamp/${YOU}/{owner}/{repo}/{work}.svg : the same as a passport stamp (.gif moves)

\`\`\`md
${bannerCode(b, YOU)}
\`\`\`

The username "demo" is a sample with made-up projects.

## Pages

- [README badges](${b}/readme-badges): every badge, what it takes, and code to copy
- [GitHub profile README guide](${b}/github-profile-readme): how to write a good one
- [How it works](${b}/how-it-works): what counts, how it is checked, common questions
- [Travel Back 2026](${b}/travel-back): a year of merged pull requests as a trip, with pictures to share
- [For maintainers](${b}/studio): design the stamps your project gives
- [Verify](${b}/verify): check a stamp, a pull request or a username

## Optional

- [Everything in one file](${b}/llms-full.txt)
- [Source code](${REPO_URL})
- [Public signing key](${b}/.well-known/open-pass-keys.json)
`;
}

export function llmsFullTxt(): string {
  const b = appUrl();
  return `${llmsTxt()}
# Reference

## Badges and what each metal takes

| Badge | Shows | ${METAL_NAMES.join(" | ")} |
| --- | --- | ${METAL_NAMES.map(() => "---").join(" | ")} |
${BADGE_GUIDE.map((x) => `| ${x.name} (\`${x.kind}\`) | ${x.shows} | ${x.steps.map(x.step).join(" | ")} |`).join("\n")}

A badge that isn't earned yet still draws, in grey, so check readme.md before adding one.

Crew wings (\`crew\`) count pull requests merged into ${BRAND} itself, and carry a crew number that never changes: ${CREW_RANKS.map((r) => `${r.name} (${r.min})`).join(", ")}.

Optional query settings for a single badge: \`?size=60\` to \`800\` sets its width, \`?still=1\` turns off the moving shine.

## Code for each kind

Banner:

\`\`\`md
${bannerCode(b, YOU)}
\`\`\`

Row of project badges:

\`\`\`md
${rowCode(b, YOU)}
\`\`\`

One badge:

\`\`\`html
${badgeCode(b, YOU, "merged", "Pull requests merged into open source")}
\`\`\`

## What counts

${RULES.map((r) => `- ${r.name}. ${r.text}`).join("\n")}

Work is sorted into: ${KIND_LIST.join(", ")}. A project's visa grows with merges: ${CLASS_LIST.map((c) => `${c.label} (${c.min})`).join(", ")}.

## A prompt people can use

\`\`\`text
${assistantPrompt(b)}
\`\`\`

## Questions

${FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}
`;
}

export const plain = (body: string) =>
  new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600, s-maxage=86400", "Access-Control-Allow-Origin": "*" } });
