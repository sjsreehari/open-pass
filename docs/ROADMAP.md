# Hallmark Roadmap & Good First Issues

Welcome contributors! Hallmark is built by the community for the community. Below is our forward roadmap and curated list of beginner-friendly tasks.

---

## Roadmap

- [x] Phase 1: Core crypto library (Ed25519, JCS RFC 8785, SHA-256) & unit test suite
- [x] Phase 2: GitHub GraphQL integration, contributor rules engine, credential issuance
- [x] Phase 3: Public verification page (`/v/[id]`), JSON endpoint, keys.json JWKS
- [x] Phase 4: Dynamic SVG badges, 1200x630 share card PNGs with QR code, dashboard
- [x] Phase 5: Public user profiles (`/u/[login]`), interactive landing page demo
- [x] Phase 6: Repo owner opt-in, repo health badges, GitHub Action
- [x] Phase 7: Admin revocation interface, privacy-safe IP logs, security hardening
- [ ] Phase 8: GitHub App fine-grained webhooks (auto-issue upon PR merge without polling)
- [ ] Phase 9: OpenSSF Scorecard live API integration for automated repo security tiers
- [ ] Phase 10: Multi-issuer federation (allow organizations to sign with their own keys)

---

## Curated "Good First Issue" Items

1. **[Good First Issue #1] Add Gitlab / Bitbucket Provider Support Interface**
   - Add abstraction layer in `/lib/rules/types.ts` so non-GitHub git hosts can eventually be plugged into the rules engine.
2. **[Good First Issue #2] Custom SVG Badge Themes**
   - Add additional themes beyond `dark` and `light` (e.g. `cyberpunk`, `nord`, `catppuccin`) in `/lib/svg/badges.ts`.
3. **[Good First Issue #3] Dark Mode Toggle Component**
   - Add a client-side theme switcher in `app/layout.tsx` for light/dark mode manual preference.
4. **[Good First Issue #4] Additional Event Badge Rules (Hacktoberfest / Advent of Code)**
   - Add data-driven parser in `/lib/rules/` for time-boxed event achievements.
5. **[Good First Issue #5] Badge Embed Code Generator for Hugo & Docusaurus**
   - Provide snippets for static site generators in the Dashboard embed modal.
6. **[Good First Issue #6] Add PDF Certificate Exporter**
   - Provide printable 8.5x11 PDF certificate for Platinum level contributors using `@react-pdf/renderer`.
7. **[Good First Issue #7] CLI Verifier Output Colors & JSON Flag**
   - Add `--json` flag to `scripts/verify-cli.ts` for scriptable CI/CD pipeline integration.
8. **[Good First Issue #8] Stale Badge Warning on Inactive Repositories**
   - Add warning indicator if repo has been archived on GitHub since badge issuance.
9. **[Good First Issue #9] GitHub Action Retry Logic**
   - Add automatic retry with exponential backoff on transient GitHub API failures in `action/action.yml`.
10. **[Good First Issue #10] Localization (i18n) for Verification Page**
    - Extract text in `/app/v/[id]/page.tsx` to JSON translation files for multi-language support.
