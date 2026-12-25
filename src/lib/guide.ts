import { METALS, STEPS, type BadgeKind } from "./badge/achievements";
import { BRAND } from "./config";
import { CREW_RANKS } from "./crew";
import { CLASS_INFO, CLASSES, KIND_INFO, KINDS } from "./work";

// Everything the written pages, llms.txt and the ready-made README say about
// the product, once, so they can't disagree. Pure.

/** The seven career badges, with the numbers each metal needs. */
type Guide = { kind: BadgeKind; name: string; shows: string; steps: number[]; step: (n: number) => string };
export const BADGE_GUIDE: Guide[] = [
  { kind: "merged", name: "Merged", shows: "Pull requests merged into projects you don't own", steps: STEPS.merged, step: String },
  { kind: "projects", name: "Projects", shows: "Different projects that merged your work", steps: STEPS.projects, step: String },
  { kind: "top", name: "Top contributor", shows: "Your best contributor rank in a project with 50 or more stars", steps: STEPS.top, step: (n) => (n === 1 ? "#1" : `top ${n}`) },
  { kind: "issues", name: "Issues resolved", shows: "Issues you reported in other people's projects that got resolved", steps: STEPS.issues, step: String },
  { kind: "reviews", name: "Reviewer", shows: "Other people's open source pull requests you reviewed", steps: STEPS.reviews, step: String },
  { kind: "landmark", name: "Landmark", shows: "The most starred project your code is in", steps: STEPS.landmark, step: (n) => `${n / 1000}k stars` },
  { kind: "years", name: "Years", shows: "Years since your first merge", steps: STEPS.years, step: String },
];
/** Only for people who worked on Open Pass itself, so it is offered to nobody else. */
export const CREW_GUIDE: Guide = { kind: "crew", name: "Crew wings", shows: `Pull requests merged into ${BRAND} itself`, steps: CREW_RANKS.map((r) => r.min), step: String };
export const METAL_NAMES = METALS.map((m) => m[0].toUpperCase() + m.slice(1));

// ── Ready to paste ──────────────────────────────────────────────────────
const img = (src: string, alt: string, width?: number) => `<img src="${src}" alt="${alt}"${width ? ` width="${width}"` : ""}>`;

export const bannerCode = (base: string, login: string) => `[![@${login}'s open source passport](${base}/passport/${login}.svg)](${base}/@${login})`;
export const rowCode = (base: string, login: string) => `[![@${login}'s open source badges](${base}/badge/${login}.svg)](${base}/@${login}/badges)`;
export const badgeCode = (base: string, login: string, kind: string, alt: string) =>
  `<a href="${base}/@${login}/badges?badge=${kind}">${img(`${base}/badge/${login}/${kind}.svg`, alt, 160)}</a>`;

/** Where to start, for someone without a badge yet. */
export const FIRST_ISSUES = "https://github.com/search?q=label%3A%22good+first+issue%22+state%3Aopen&type=issues";

/** Something to hand to an AI assistant that is editing a README. */
export const assistantPrompt = (base: string, login = "YOUR_USERNAME") =>
  `Improve my GitHub profile README. My username is ${login}.
Read ${base}/@${login}/readme.md first. It lists the open source badges I have really earned, with the Markdown for each.
Add at most four of them under a short "Open source" heading, keep the links and the alt text, and don't claim anything the badges don't show.`;

// ── The rules ───────────────────────────────────────────────────────────
export const RULES: { name: string; text: string }[] = [
  { name: "Someone else's project", text: "Merges into a repository you own never count." },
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
  { q: "How is this different from GitHub's stats cards and achievements?", a: "Most stats cards add up everything in your account, including commits to your own repositories. GitHub's achievements stay on your GitHub profile. These badges count only work that another project accepted, can go in any README, and link to the pull requests behind them." },
  { q: "Can someone fake a badge?", a: "Anyone can copy a picture, so every badge links to a page that reads the record again. Stamps also come as a credential signed with a public key, which you can check yourself on the Verify page." },
  { q: "I maintain a project. Can I design our stamps?", a: "Yes. Pick inks, a crest, shapes and words in the studio, then commit the file it makes as .github/open-pass.json. Only people who can push to the repository can change it." },
  { q: "What do you store about me?", a: "Very little. The username and merge count of an opened passport are kept for the running total on the home page. There are no accounts, email addresses or tokens, and visitors' addresses are scrambled and forgotten within the hour." },
];
