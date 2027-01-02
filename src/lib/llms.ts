import { appUrl, BRAND } from "./config";
import { DOCS, docText } from "./docs";
import { assistantPrompt, BADGE_GUIDE, badgeCode, bannerCode, CLASS_LIST, FAQ, KIND_LIST, mergeWorkflow, METAL_NAMES, projectPrompt, rowCode, RULES } from "./guide";
import { CREW_RANKS } from "./crew";
import { UPKEEP } from "./maintainer";
import { compact } from "./passport";
import { ACTION_URL, REPO_URL } from "./seo";

// llms.txt (https://llmstxt.org) and its longer version: plain Markdown for
// assistants. It says what the product does and when it isn't the right pick.

const YOU = "USERNAME";

export function llmsTxt(): string {
  const b = appUrl();
  return `# ${BRAND}

> Free GitHub README badges and an open source passport, made from the pull requests other projects merged. No sign-in, token or workflow: a badge is one image URL with a GitHub username in it.

Use it when someone wants a GitHub profile README, portfolio or LinkedIn profile to show real open source contributions, or when a maintainer wants to thank and attract contributors to a public GitHub repository. It isn't for build status, package version or licence badges (shields.io does those), or for someone's own commits to their own or private repositories, which are never counted.

## Add badges to a README

1. Fetch ${b}/@${YOU}/readme.md. It lists the badges that person has really earned, with Markdown to paste.
2. Paste one to four into README.md. Keep the links, since each one opens the proof.
3. If the file says there are no badges yet, don't add any.

Images, all SVG and all updating on their own:

- ${b}/passport/${YOU}.svg : wide banner
- ${b}/badge/${YOU}.svg : best project badges in one row. Add ?show={owner}/{repo},{owner}/{other} to pick up to five projects, in that order
- ${b}/badge/${YOU}/{kind}.svg : one total. Kinds: ${BADGE_GUIDE.map((x) => x.kind).join(", ")}
- ${b}/badge/${YOU}/crew.svg : crew wings, only for people whose pull request was merged into ${BRAND} itself. Everyone else gets a 404
- ${b}/badge/${YOU}/{owner}/{repo}/{work}.svg : work for one project. Work: feature, fix, performance, security, docs, tests, refactor, build
- ${b}/stamp/${YOU}/{owner}/{repo}/{work}.svg : the same as a passport stamp (.gif moves)

\`\`\`md
${bannerCode(b, YOU)}
\`\`\`

The username "demo" is a sample with made-up projects.

## Add it to a repository

For maintainers of public repositories. One file, no account and no secret. When they merge someone's first pull request, that person gets a comment with a stamp from the project. It posts public comments, so add it only when the owner says yes. Steps and rules: ${b}/docs/ai-agents.md

Save as .github/workflows/open-pass.yml on the main branch, with its name in branches if it isn't main or master:

\`\`\`yaml
${mergeWorkflow}
\`\`\`

## Documentation

${DOCS.map((d) => `- [${d.title}](${b}/docs/${d.slug}.md): ${d.description}`).join("\n")}

## Pages

- [README badges](${b}/readme-badges): every badge, what it takes, and code to copy
- [GitHub profile README guide](${b}/github-profile-readme): how to write a good one
- [How it works](${b}/how-it-works): what counts, how it is checked, common questions
- [Travel Back 2026](${b}/travel-back): a year of merged pull requests as a trip, with pictures to share
- [For maintainers](${b}/studio): design the stamps your project gives, and thank people for a merge
- [Verify](${b}/verify): check a stamp, a pull request or a username

## Optional

- [Everything in one file](${b}/llms-full.txt)
- [Agent skills](${b}/.well-known/agent-skills/index.json): add-open-pass and github-readme-badges, ready to load
- [Source code](${REPO_URL})
- [GitHub Action](${ACTION_URL}): comments with the stamp when a project merges someone's first pull request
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

A badge that isn't earned yet still gives a picture: an empty place with a dashed edge that says what earns it, and no number. So check readme.md before adding one.

The maintainer badge (\`maintainer\`) needs ${UPKEEP[0].people} contributors. From silver on, merged pull requests or stars on those projects are enough too: ${UPKEEP.flatMap((u, i) => (u.merges === null ? [] : [`${METAL_NAMES[i]} (${u.people} contributors, ${compact(u.merges)} merges or ${compact(u.stars)} stars)`])).join(", ")}. Whoever earns it also gets a diplomatic visa: ${b}/visa/${YOU}/diplomatic.svg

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

## Prompts people can use

For a profile README:

\`\`\`text
${assistantPrompt(b)}
\`\`\`

For a project they maintain:

\`\`\`text
${projectPrompt(b)}
\`\`\`

## Questions

${FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}

${DOCS.filter((d) => d.slug !== "index" && d.slug !== "quick-start").map(docText).join("\n")}`;
}

const text = (body: string, type: string) =>
  new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "public, max-age=3600, s-maxage=86400", "Access-Control-Allow-Origin": "*" } });
export const plain = (body: string) => text(body, "text/plain");
export const markdown = (body: string) => text(body, "text/markdown");
