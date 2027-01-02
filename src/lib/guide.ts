import { METALS, STEPS, type BadgeKind } from "./badge/achievements";
import { BRAND } from "./config";
import { CREW_RANKS } from "./crew";
import { msg } from "./lang";
import { ACTION } from "./seo";
import { CLASS_INFO, CLASSES, KIND_INFO, KINDS } from "./work";

// Everything the written pages, llms.txt and the ready-made README say about
// the product, once, so they can't disagree. Pure.

/** The eight career badges, with the numbers each metal needs. */
type Guide = { kind: BadgeKind; name: string; shows: string; steps: number[]; step: (n: number) => string };
export const BADGE_GUIDE: Guide[] = [
  { kind: "merged", name: "Merged", shows: "Pull requests merged into projects you don't own", steps: STEPS.merged, step: String },
  { kind: "projects", name: "Projects", shows: "Different projects that merged your work", steps: STEPS.projects, step: String },
  { kind: "top", name: "Top contributor", shows: "Your best contributor rank in a project with 50 or more stars", steps: STEPS.top, step: (n) => (n === 1 ? "#1" : `top ${n}`) },
  { kind: "issues", name: "Issues resolved", shows: "Issues you reported in other people's projects that got resolved", steps: STEPS.issues, step: String },
  { kind: "reviews", name: "Reviewer", shows: "Other people's open source pull requests you reviewed", steps: STEPS.reviews, step: String },
  { kind: "landmark", name: "Landmark", shows: "The most starred project your code is in", steps: STEPS.landmark, step: (n) => `${n / 1000}k stars` },
  { kind: "years", name: "Years", shows: "Years since your first merge", steps: STEPS.years, step: String },
  { kind: "maintainer", name: "Maintainer", shows: "People whose pull requests were merged into your own projects", steps: STEPS.maintainer, step: String },
];
/** Only for people who worked on Open Pass itself, so it is offered to nobody else. */
export const CREW_GUIDE: Guide = { kind: "crew", name: "Crew wings", shows: `Pull requests merged into ${BRAND} itself`, steps: CREW_RANKS.map((r) => r.min), step: String };
export const METAL_NAMES = METALS.map((m) => m[0].toUpperCase() + m.slice(1));

// ── Ready to paste ──────────────────────────────────────────────────────
const img = (src: string, alt: string, width?: number) => `<img src="${src}" alt="${alt}"${width ? ` width="${width}"` : ""}>`;

export const bannerCode = (base: string, login: string) => `[![@${login}'s open source passport](${base}/passport/${login}.svg)](${base}/@${login})`;
/** The row of project badges. Without `show` the best ones are picked. */
export const rowSrc = (login: string, show: string[] = []) => `/badge/${login}.svg${show.length ? `?show=${show.join(",")}` : ""}`;
export const rowCode = (base: string, login: string, show?: string[]) => `[![@${login}'s open source badges](${base}${rowSrc(login, show)})](${base}/@${login}/badges)`;
export const badgeCode = (base: string, login: string, kind: string, alt: string) =>
  `<a href="${base}/@${login}/badges?badge=${kind}">${img(`${base}/badge/${login}/${kind}.svg`, alt, 160)}</a>`;

/** Where to start, for someone without a badge yet. */
export const FIRST_ISSUES = "https://github.com/search?q=label%3A%22good+first+issue%22+state%3Aopen&type=issues";

/** How a passport gets its first visa. On the page and inside the book, so it can't live in a file marked "use client". */
export const FIRST_STEPS = [msg("Pick an open source project you already use."), msg("Fix something small that bothers you and open a pull request."), msg("When a maintainer merges it, the visa appears here by itself.")];

/** What a maintainer adds so that people hear about their stamp when their work is merged. */
export const mergeWorkflow = `name: Open Pass
on:
  push:
    branches: [main, master]
permissions:
  pull-requests: write
jobs:
  stamp:
    runs-on: ubuntu-latest
    steps:
      - uses: ${ACTION}`;

/** Something to hand to an AI assistant that is editing a README. */
export const assistantPrompt = (base: string, login = "YOUR_USERNAME") =>
  `Improve my GitHub profile README. My username is ${login}.
Read ${base}/@${login}/readme.md first. It lists the open source badges I have really earned, with the Markdown for each.
Add at most four of them under a short "Open source" heading, keep the links and the alt text, and don't claim anything the badges don't show.`;

/** The same for someone who runs a project: their assistant reads the guide and sets it up. docs/ai-agents.md is what it finds. */
export const projectPrompt = (base: string) =>
  `Add Open Pass to this repository so contributors get a stamp when their pull request is merged.
Read ${base}/docs/ai-agents.md and follow it.
Show me the changes before you commit anything.`;

// ── The rules ───────────────────────────────────────────────────────────
export const RULES: { name: string; text: string }[] = [
  { name: "Someone else's project", text: "Your own changes to a repository you own never count. What other people get merged there counts toward the Maintainer badge." },
  { name: "Someone else's decision", text: "In projects with fewer than 50 stars, merging your own pull request doesn't count either." },
  { name: "A real change", text: "Pull requests that change fewer than 3 lines don't earn stamps, and neither do small typo or whitespace fixes." },
  { name: "Read from GitHub", text: "Every stamp and badge is drawn from GitHub's public record, not from anything typed in here." },
];

export const KIND_LIST = KINDS.map((k) => KIND_INFO[k].label);
export const CLASS_LIST = CLASSES.map((c) => CLASS_INFO[c]);

export const FAQ: { q: string; a: string }[] = [
  { q: `What is ${BRAND}?`, a: `${BRAND} is a free website that turns the pull requests other open source projects merged into a passport. Each project gives you a visa and stamps, and the totals become badges for your GitHub README, LinkedIn or X.` },
  { q: "How do I add a badge to my GitHub README?", a: "Copy the badge's code from the README badges page, put your GitHub username in it and paste it into README.md. GitHub shows it as soon as you commit. There is no workflow, token or file to set up." },
  { q: "Do I need an account or a token?", a: "No. Type a GitHub username and the passport opens. Only public GitHub data is read, and you never sign in or give any access." },
  { q: "Do the badges update on their own?", a: "Yes. They are drawn from GitHub's record, which is read again every few hours, and GitHub keeps its own copy of README pictures for a while too. A new merge usually shows within a day." },
  { q: "Which pull requests count?", a: "Merged pull requests in public repositories you don't own. Changes of fewer than 3 lines, small typo and whitespace fixes, and pull requests you merged yourself in projects with fewer than 50 stars are left out." },
  { q: "Do private or work contributions count?", a: "No. Only public repositories are read, so nothing private can show up." },
  { q: "How is this different from GitHub's stats cards and achievements?", a: "Most stats cards add up everything in your account, including commits to your own repositories. GitHub's achievements stay on your GitHub profile. These badges count work that another project accepted, or that you accepted from others, can go in any README, and link to the pull requests behind them." },
  { q: "Can someone fake a badge?", a: "Anyone can copy a picture, so every badge links to a page that reads the record again. Stamps also come as a credential signed with a public key, which you can check yourself on the Verify page." },
  { q: "I have no merged pull requests yet. What can I do?", a: "You can still open your passport. It shows three ways to a first badge: one merged pull request, one review, or one issue of yours that gets resolved, each in someone else's public project. A badge you haven't earned shows an empty place and what it takes, never a 0." },
  { q: "I run my own open source projects. Do I get anything?", a: "Yes. When five different people have had pull requests merged into public repositories in your account, you get the Maintainer badge and a diplomatic visa in your passport. More contributors, merged pull requests or stars raise the metal. Bots and your own changes are left out, and so are repositories that belong to an organisation." },
  { q: "I maintain a project. Can I design our stamps?", a: "Yes. Pick inks, a crest, shapes and words in the studio, then commit the file it makes as .github/open-pass.json. Only people who can push to the repository can change it." },
  { q: "Can my project tell people they earned a stamp?", a: "Yes, with our free GitHub Action. Copy one file from the maintainers page into your repository, and people get a comment with their stamp on their first merged pull request. It never runs code from a pull request." },
  { q: "What do you store about me?", a: "Very little. The username and merge count of an opened passport are kept for the running total on the home page. There are no accounts, email addresses or tokens, and visitors' addresses are scrambled and forgotten within the hour." },
  { q: "How does it know what's new since my last visit?", a: "Your own browser remembers how many stamps, badges and merges a passport had when you last opened it. That stays on your device and is never sent to us. Clear your browser's data for this site and it forgets." },
];
