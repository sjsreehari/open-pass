<p align="center">
  <a href="https://getopenpass.dev"><img src="public/brand/social.png" alt="Open Pass: your open source passport. GitHub README badges from the pull requests other projects merged" width="860"></a>
</p>

<p align="center">
  <a href="https://getopenpass.dev"><b>Open your passport</b></a> &nbsp;|&nbsp;
  <a href="https://getopenpass.dev/readme-badges">README badges</a> &nbsp;|&nbsp;
  <a href="https://getopenpass.dev/travel-back">Travel Back 2026</a> &nbsp;|&nbsp;
  <a href="https://getopenpass.dev/how-it-works">How it works</a> &nbsp;|&nbsp;
  <a href="docs/README.md">Documentation</a>
</p>

# Open Pass

Open Pass turns the pull requests other projects merged into **GitHub README badges**, stamps and an **open source passport**. Type a GitHub username and it's ready. There is nothing to sign in to, and no token or workflow to set up.

<p align="center">
  <img src="https://getopenpass.dev/badge/demo/merged.svg" alt="Sample badge: 60 pull requests merged" width="150">
  <img src="https://getopenpass.dev/badge/demo/projects.svg" alt="Sample badge: 6 projects" width="150">
  <img src="https://getopenpass.dev/badge/demo/top.svg" alt="Sample badge: number 7 contributor" width="150">
  <img src="https://getopenpass.dev/badge/demo/landmark.svg" alt="Sample badge: code in a project with 128 thousand stars" width="150">
  <img src="https://getopenpass.dev/badge/demo/years.svg" alt="Sample badge: 2 years in open source" width="150">
</p>

## Add a badge to your README

Put your username in place of `USERNAME` and paste. The number goes up on its own.

**One badge**

```html
<a href="https://getopenpass.dev/@USERNAME/badges?badge=merged"><img src="https://getopenpass.dev/badge/USERNAME/merged.svg" alt="Pull requests merged into open source" width="160"></a>
```

**Your best project badges in a row**

```md
[![My open source badges](https://getopenpass.dev/badge/USERNAME.svg)](https://getopenpass.dev/@USERNAME/badges)
```

**The passport banner**

```md
[![My open source passport](https://getopenpass.dev/passport/USERNAME.svg)](https://getopenpass.dev/@USERNAME)
```

| Badge | Address ends in | Copper | Silver | Gold | Platinum | Aurora |
| --- | --- | --- | --- | --- | --- | --- |
| Merged pull requests | `/merged.svg` | 1 | 10 | 25 | 100 | 250 |
| Projects | `/projects.svg` | 1 | 3 | 5 | 10 | 25 |
| Top contributor | `/top.svg` | top 50 | top 25 | top 10 | top 3 | #1 |
| Issues resolved | `/issues.svg` | 1 | 5 | 15 | 50 | 150 |
| Reviews | `/reviews.svg` | 1 | 10 | 50 | 150 | 500 |
| Biggest project (stars) | `/landmark.svg` | 1k | 5k | 10k | 50k | 100k |
| Years | `/years.svg` | 1 | 2 | 4 | 7 | 10 |
| Maintainer (contributors to your own projects) | `/maintainer.svg` | 5 | 15 | 40 | 100 | 250 |

The maintainer badge can also climb by merged pull requests (50, 200, 1k, 5k) or stars (100, 1k, 10k, 50k), once five people have contributed. It comes with a maintainer visa in your passport.

**Nothing earned yet?** The address already works. Until you get there it shows an empty place with what the badge takes, never a 0, and it turns into the real badge by itself.

<p>
  <img src="https://getopenpass.dev/press/empty.svg?kind=merged" alt="Empty place for the Merged badge, earned at 1 merged pull request" width="150">
  <img src="https://getopenpass.dev/press/empty.svg?kind=reviews" alt="Empty place for the Reviewer badge, earned at 1 review" width="150">
  <img src="https://getopenpass.dev/press/empty.svg?kind=issues" alt="Empty place for the Issues badge, earned at 1 resolved issue" width="150">
</p>

Prefer to see them first? [Pick yours here](https://getopenpass.dev/readme-badges), or read [how to make a good GitHub profile README](https://getopenpass.dev/github-profile-readme).

## Add it to your project

Thank people when you merge their first pull request. Save this as `.github/workflows/open-pass.yml` and commit it:

```yaml
name: Open Pass
on:
  push:
    branches: [main, master]
permissions:
  pull-requests: write
jobs:
  stamp:
    runs-on: ubuntu-latest
    steps:
      - uses: sjsreehari/open-pass@v1
```

They get one comment with a stamp from your project. There is no secret to add, and it never runs code from a pull request. If your main branch has another name, put it in `branches`. [Settings, safety and your own stamp design](docs/add-to-your-project.md).

## Or just tell your AI

For a project you maintain, paste this into your coding assistant:

```text
Add Open Pass to this repository so contributors get a stamp when their pull request is merged.
Read https://getopenpass.dev/docs/ai-agents.md and follow it.
Show me the changes before you commit anything.
```

For your own profile README:

```text
Improve my GitHub profile README. My username is USERNAME.
Read https://getopenpass.dev/@USERNAME/readme.md first. It lists the open source badges I have really earned, with the Markdown for each.
Add at most four of them under a short "Open source" heading, keep the links and the alt text, and don't claim anything the badges don't show.
```

For assistants and agents:

- [`docs/ai-agents.md`](docs/ai-agents.md) has the steps and rules for adding Open Pass to a repository or a README
- [`/@USERNAME/readme.md`](https://getopenpass.dev/@demo/readme.md) lists one person's earned badges with Markdown to paste
- [`/llms.txt`](https://getopenpass.dev/llms.txt) and [`/llms-full.txt`](https://getopenpass.dev/llms-full.txt) describe every address and rule
- [`skills`](skills) has two agent skills, [`add-open-pass`](skills/add-open-pass/SKILL.md) and [`github-readme-badges`](skills/github-readme-badges/SKILL.md). Add them with `npx skills add sjsreehari/open-pass`, or copy the folders

## Documentation

| | |
| --- | --- |
| [Quick start](docs/quick-start.md) | A badge, or stamps for your project, in a few minutes |
| [README badges](docs/badges.md) | Every badge, address and size |
| [Add it to your project](docs/add-to-your-project.md) | The GitHub Action, its settings and its safety |
| [Design your stamps](docs/stamp-design.md) | Every field of `.github/open-pass.json` |
| [Guide for AI agents](docs/ai-agents.md) | Steps and rules for coding assistants |
| [What counts](docs/what-counts.md) | Why a pull request does or doesn't earn a stamp |
| [Addresses and API](docs/api.md) | Pictures, JSON, errors and limits |
| [Check a stamp yourself](docs/verify.md) | Signed proof, and how to check it |
| [Run your own copy](docs/self-hosting.md) | On your computer, a server or Vercel |
| [How it is built](docs/architecture.md) | A map of the code |
| [Troubleshooting](docs/troubleshooting.md) | When something isn't showing up |

They are on the website too, at [getopenpass.dev/docs](https://getopenpass.dev/docs).

## What else is inside

- **The passport.** A book you can leaf through, with a visa for each project and a stamp for each kind of work.
- **Travel Back 2026.** Your year in open source as a trip, a GitHub Wrapped that only counts work other people accepted. Earlier years are there too, at addresses such as `/@demo/travel-back/2025`.
- **Pictures to post.** Sized for Instagram, LinkedIn and X.
- **Stamps for maintainers.** [Design what your project stamps](https://getopenpass.dev/studio), then commit one file: `.github/open-pass.json`.
- **A thank-you for every newcomer.** Our [GitHub Action](action/README.md) comments with their stamp when a project merges someone's first pull request. The file to copy is on the [maintainers page](https://getopenpass.dev/studio#thanks).
- **Proof.** Every badge links to the pull requests behind it, and stamps come with a signed credential [anyone can check](https://getopenpass.dev/verify).

<p align="center">
  <img src="public/art/story-year.webp" alt="A year of contributions as a sun" width="19%">
  <img src="public/art/story-ticket.webp" alt="Travel Back ticket" width="19%">
  <img src="public/art/story-passport.webp" alt="Travel Back passport" width="19%">
  <img src="public/art/story-stamps.webp" alt="Five stamps on an open passport" width="19%">
  <img src="public/art/story-highlight.webp" alt="Highlight for bugs fixed" width="19%">
</p>

## What counts

- Merged pull requests in public repositories you don't own, however small the project
- Not pull requests you merged yourself, unless the project has 50 stars or more
- Not changes of fewer than 3 lines, or small typo and whitespace fixes

The rule is one function, `rejection()` in [`src/lib/passport.ts`](src/lib/passport.ts).

## Privacy

Only public GitHub data is read. There are no accounts, and nobody gives any access. The username and merge count of an opened passport are kept for the total on the home page. Your own browser remembers what a passport had when you last opened it, to say "2 new stamps since your last visit", and that never leaves your device.

The live site counts page views with [Vercel Web Analytics](https://vercel.com/docs/analytics/privacy-policy), which uses no cookies. A copy you run yourself outside Vercel doesn't.

After someone downloads or shares a picture, one quiet line in the share window asks for a star on GitHub. Once they follow it, their own browser remembers that and the line stays away. Nothing is sent to us.

## Run it yourself

You need Node 22.18 or newer and a GitHub token with public read-only access. The sample passport works without the token.

```bash
git clone https://github.com/sjsreehari/open-pass.git
cd open-pass
npm install
cp .env.example .env.local   # then put your token in GITHUB_TOKEN
npm run keygen
npm run dev
```

Open http://localhost:3000/@demo for the sample passport.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site |
| `npm run check` | Types and lint |
| `npm test` | Tests, in a few seconds and without asking GitHub |
| `npm run build` | Builds it for production |
| `npm run test:e2e` | Opens the built pages in real browsers. Run `npx playwright install` once first |
| `npm run icons` | Redraws the logo files from `src/lib/logo.ts` |

Built with Next.js, React and Tailwind CSS. The passports are modelled and rendered in Blender, and every badge, stamp and visa is SVG drawn by the code in `src/lib`.

## Contributing

Bug reports, ideas and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) has the short version.

Get one merged and you earn **crew wings** for your README, with a crew number that is yours for life. They grow from ground crew to commander.

<p>
  <img src="https://getopenpass.dev/press/crew.svg?count=1&still=1" alt="Ground crew wings, 1 merge" width="150">
  <img src="https://getopenpass.dev/press/crew.svg?count=3&still=1" alt="Cabin crew wings, 3 merges" width="150">
  <img src="https://getopenpass.dev/press/crew.svg?count=5&still=1" alt="First officer wings, 5 merges" width="150">
  <img src="https://getopenpass.dev/press/crew.svg?count=10&still=1" alt="Captain wings, 10 merges" width="150">
  <img src="https://getopenpass.dev/press/crew.svg?count=25&still=1" alt="Commander wings, 25 merges" width="150">
</p>

## Thanks

A big shoutout to our friend [@vcvk2006](https://github.com/vcvk2006) for his designs.

## Licence

[MIT](LICENSE). The fonts keep their own licence, the [SIL Open Font License](assets/fonts/OFL.txt). Open Pass isn't affiliated with GitHub.
