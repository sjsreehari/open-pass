# Contributing

Thanks for helping. A merged pull request here earns you a stamp, and crew wings for your README.

| Merged here | You are |
| --- | --- |
| 1 | Ground crew |
| 3 | Cabin crew |
| 5 | First officer |
| 10 | Captain |
| 25 | Commander |

Your wings carry a crew number, given in the order people joined, and it never changes. They show up on your passport within an hour or so of the merge, and at `https://getopenpass.dev/badge/USERNAME/crew.svg`. The usual rules apply: someone else merges it, and it changes 3 lines or more.

1. For anything bigger than a small fix, open an issue first so we can agree on it.
2. Set the site up as the [README](README.md#run-it-yourself) says. `/@demo` works without looking anyone up.
3. Keep one change in one pull request.
4. Run `npm run check`, `npm test` and `npm run build` before you send it.
5. If something looks different, add a picture from a wide screen and one from a phone.

Things to know:

- Badge addresses are in people's READMEs, so an old one always has to keep working.
- Every number on the site is real. Only the `demo` person is made up, and the page says so.
- Raise `ART` in `src/lib/config.ts` when you change a drawing, so nobody sees an old copy.
- [AGENTS.md](AGENTS.md) says where things are. It's written for coding assistants, and it's a good map for people.
