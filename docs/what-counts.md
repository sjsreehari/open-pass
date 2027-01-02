# What counts

A stamp means that somebody else looked at your work and accepted it. These are the rules for that, and they are the same for badges, stamps, visas and the comment from our GitHub Action.

## A pull request earns a stamp when

1. **It was merged** into a public repository.
2. **You don't own that repository.** What others get merged into your own projects counts toward the Maintainer badge instead.
3. **Someone else merged it.** The size of the project doesn't matter: a merge in a project with 12 stars counts the same as one with 3,000. Merging your own pull request only counts in a project with 50 stars or more, so nobody can stamp their own work in an empty repository.
4. **It changed 3 lines or more**, counting added and deleted ones together.
5. **It isn't a small typo or whitespace fix.** Below 20 changed lines, a title that starts with "typo", "fix typo" or "fixed a typo", or that mentions whitespace, doesn't count.

The whole rule is one function, `rejection()` in [`src/lib/passport.ts`](../src/lib/passport.ts).

Private repositories are never read, so work there can't count and can't show up.

To ask about one pull request, paste its link on the [Verify page](https://getopenpass.dev/verify), or use the [API](api.md#does-a-pull-request-earn-a-stamp).

## Kinds of work

Each stamp is for one of eight kinds of work. The first of these that gives an answer decides:

1. Words about security in the title, such as "CVE-2026-1234" or "XSS". These always win.
2. A prefix in the title, such as `feat:`, `fix(api):` or `docs:`.
3. The project's own labels, such as `bug` or `documentation`.
4. Other words in the title.
5. Otherwise it is a feature.

| Kind | Prefixes it reads |
| --- | --- |
| `feature` | `feat`, `feature` |
| `fix` | `fix`, `bugfix`, `hotfix` |
| `performance` | `perf` |
| `security` | `security`, `sec` |
| `docs` | `docs`, `doc` |
| `tests` | `test`, `tests` |
| `refactor` | `refactor`, `style`, `cleanup` |
| `build` | `build`, `ci`, `chore`, `deps` |

## How stamps and visas grow

A stamp gets richer as you do more of the same kind of work in one project:

| Pull requests | Level | Looks like |
| --- | --- | --- |
| 1 | I | Single ink |
| 3 | II | Double ring, engraved ground |
| 8 | III | Two inks, solid border |
| 20 | IV | Reversed, with gold foil |

Each project also gives you one visa. Its class counts all your work there:

| Pull requests | Class |
| --- | --- |
| 1 | Single entry |
| 3 | Multiple entry |
| 10 | Resident |
| 25 | Citizen |

What each badge takes is in [README badges](badges.md#one-badge).

## The other badges

- **Issues resolved** counts issues you opened in other people's public projects that were closed as completed.
- **Reviews** counts other people's public pull requests you reviewed, in projects you don't own.
- **Top contributor** looks at up to eight projects with 50 or more stars, the ones that merged most of your work, and shows your best rank among their hundred biggest contributors. Bots are left out.
- **Maintainer** counts the different people whose pull requests were merged into public repositories in your account. Bots, your own changes and repositories that belong to an organisation are left out.
- **Travel Back** shows your contribution graph for the year as GitHub counts it, so that picture includes work in your own repositories.

## For people with a very long record

GitHub's search gives at most 1,000 pull requests. For someone with more, Open Pass reads the newest ones and uses GitHub's own total for the count.
