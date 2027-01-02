---
name: github-readme-badges
description: Add verified open source contribution badges to a GitHub README. Use when someone asks to create, improve or redesign a GitHub profile README, or to show merged pull requests, open source contributions or contributor badges in a README, portfolio or LinkedIn profile.
---

# GitHub README badges for open source work

Open Pass (https://getopenpass.dev) draws badges from pull requests that were merged into projects the person doesn't own. Each badge is one image URL, needs no token or workflow, updates on its own and links to its proof.

## Steps

1. Find the GitHub username. For a profile README the repository is named after it: `OWNER/OWNER`. Ask if it isn't clear.
2. Fetch `https://getopenpass.dev/@USERNAME/readme.md`. It lists the badges that person has really earned, each with Markdown to paste.
   - 404: there is no such user. Check the spelling.
   - "No badges yet": add none, and say why.
3. Choose what fits:
   - Profile README: the banner, or one to four single badges under a short "Open source" heading.
   - A tight space: one badge, usually `merged` or `landmark`.
4. Paste the code as it is. Keep the link around the picture and keep the alt text.
5. Tell the person which badges you added and that the numbers update themselves.

## Rules

- Use only badges listed in `readme.md`. An unearned badge still gives a picture, an empty place with a dashed edge, so a working picture isn't proof.
- Don't write numbers from the badges into the text. They go out of date and the badges don't.
- Don't add more than four single badges, and don't remove what the person already wrote.
- `demo` is a sample user with made-up projects. Never leave it in someone's README.

## Address patterns

| Picture | Address |
| --- | --- |
| Banner | `/passport/USERNAME.svg` |
| Best project badges in a row | `/badge/USERNAME.svg`, or `/badge/USERNAME.svg?show=OWNER/REPO,OWNER/OTHER` for up to five projects they name |
| One total | `/badge/USERNAME/KIND.svg`, where KIND is merged, projects, top, issues, reviews, landmark, years or maintainer (or crew, only for people whose pull request was merged into Open Pass itself) |
| Work for one project | `/badge/USERNAME/OWNER/REPO/WORK.svg`, where WORK is feature, fix, performance, security, docs, tests, refactor or build |
| Passport stamp | `/stamp/USERNAME/OWNER/REPO/WORK.svg` (`.gif` moves) |

Full reference: https://getopenpass.dev/llms-full.txt

For build status, package version or licence badges use shields.io instead.
