<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## This project

Open Pass turns pull requests that other projects merged into passports, stamps and README badges. Live at https://getopenpass.dev; every push to `main` deploys.

- `npm run dev` starts it, `npm run check` runs types and lint, `npm test` runs the tests in `tests/`, `npm run build` must pass. `npm run icons` redraws the logo files after `src/lib/logo.ts` changes.
- Data comes from GitHub through `src/lib/github.ts` and is joined with project designs in `src/lib/documents.ts`. Pages and pictures both go through there, so they can't disagree.
- Pictures are SVG strings built in `src/lib/{badge,stamp,visa,travel}`. Raise `ART` in `src/lib/config.ts` when a drawing changes.
- What counts as a contribution is decided in one place: `rejection()` in `src/lib/passport.ts`.
- Facts in the guide pages, `llms.txt` and `readme.md` come from `src/lib/guide.ts`. Change them there, and raise `WRITTEN` in `src/lib/seo.ts`.
- Pages live in `src/app/[lang]` and come in several languages. Write English where it is used, inside `t("…")`: a server page gets `t` from `pageT(params)`, the browser from `useT()`. Then add the phrase to every file in `src/lib/words`; `npm test` says which are missing. Link with `@/components/Link`, which keeps the reader's language. Pictures, README code, proofs and Travel Back are only in English.
- The badge addresses are in people's READMEs. Never change or remove one without keeping the old one working.
- Never commit `.env*` or `*.pem`. The site must never show a made-up number as real; `demo` is the only sample user.
- Write in plain words, short sentences and sentence case.
