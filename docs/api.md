# Addresses and API

Everything here is a plain `GET` request. There is no key and no account.

The base address is `https://getopenpass.dev`. It can answer with a redirect, so tell your client to follow redirects (`curl -L`).

Names in capitals are for you to fill in. `WORK` is one of `feature`, `fix`, `performance`, `security`, `docs`, `tests`, `refactor` or `build`.

## Pictures

| Address | What it is |
| --- | --- |
| `/passport/LOGIN.svg` | The wide passport banner |
| `/badge/LOGIN.svg` | Up to five project badges in a row. `?show=OWNER/REPO,OWNER/REPO` picks the projects |
| `/badge/LOGIN/KIND.svg` | One total. `KIND` is `merged`, `projects`, `top`, `issues`, `reviews`, `landmark`, `years`, `maintainer` or `crew` |
| `/badge/LOGIN/OWNER/REPO/WORK.svg` | Work of one kind in one project |
| `/stamp/LOGIN/OWNER/REPO/WORK.svg` | The same as an ink stamp. `.gif` moves |
| `/merged/OWNER/REPO/NUMBER.svg` | The stamp one pull request earned |
| `/visa/LOGIN/OWNER/REPO.svg` | The visa a project gave someone |
| `/visa/LOGIN/diplomatic.svg` | The visa for people with the Maintainer badge |
| `/cover/LOGIN.svg` | The cover of their passport |
| `/travel-back/LOGIN/PIECE.svg` | Their year as a trip. `PIECE` is `ticket`, `postcard`, `globe` or `id` |
| `/travel-back/LOGIN/YEAR/PIECE.svg` | The same for an earlier year, such as `2025` |

Single badges also take `?size=` from 60 to 800, and `?still=1` to turn off the moving shine.

These addresses are in people's READMEs, so they don't change. If one ever has to move, the old one keeps working.

### Pictures to post

PNG files in the right shape for each network:

| Address | What it is |
| --- | --- |
| `/share/LOGIN/passport/FORMAT.png` | The passport |
| `/share/LOGIN/career/KIND/FORMAT.png` | One total, once it is earned |
| `/share/LOGIN/badge/OWNER/REPO/WORK/FORMAT.png` | A project badge |
| `/share/LOGIN/stamp/OWNER/REPO/WORK/FORMAT.png` | A stamp |
| `/share/LOGIN/visa/OWNER/REPO/FORMAT.png` | A visa |
| `/share/LOGIN/travel-back/PIECE/FORMAT.png` | A piece of their year |
| `/share/LOGIN/travel-back/YEAR/PIECE/FORMAT.png` | The same for an earlier year |

| `FORMAT` | Size | For |
| --- | --- | --- |
| `story` | 1080 × 1920 | Instagram story |
| `post` | 1080 × 1350 | Instagram post |
| `linkedin` | 1200 × 627 | LinkedIn |
| `x` | 1600 × 900 | X |

### Previews

`/press/` draws samples for the stamp designer. They say nothing about what anyone earned, so don't use them as badges:

| Address | Settings |
| --- | --- |
| `/press/stamp.svg` | `repo`, `kind`, `count`, `design` |
| `/press/badge.svg` | `repo`, `kind`, `count`, `design` |
| `/press/visa.svg` | `repo`, `class`, `design` |
| `/press/empty.svg` | `kind`, for a badge nobody has earned yet |

`design` is the JSON from [Design your stamps](stamp-design.md), up to 8,000 characters.

## Text and JSON

### A person's badges, as Markdown

```bash
curl -sL https://getopenpass.dev/@demo/readme.md
```

Lists the badges that person has really earned, with code to paste for each. This is the one to read before you add badges for someone. It answers 404 when GitHub has no such user, and says "No badges yet" when there is nothing to add.

### A person's badges, as JSON

```bash
curl -sL https://getopenpass.dev/api/badges/demo
```

```json
{"stamps":6,"earned":["merged","projects","top","issues","reviews","landmark","years","maintainer"],"projects":["tidewater/tide","lumen-org/lumen","quill-js/quill-core","orbital-labs/flightdeck","fernwood/docs-kit","paperplane/pp-cli"]}
```

`stamps` is the number of projects that merged their work. `earned` lists the totals they have, by the names used in badge addresses. `projects` lists the projects they have a badge from, the best first.

### Does a pull request earn a stamp

```bash
curl -sL https://getopenpass.dev/api/merged/sjsreehari/open-pass/15
```

```json
{"merged":true,"counts":true}
```

When `counts` is `false`, `why` gives the reason in words.

### The design a project uses

```bash
curl -sL "https://getopenpass.dev/api/design?repo=sjsreehari/open-pass"
```

Gives `repo`, its default `branch` and the finished `design`, with the automatic parts filled in. `design.custom` is `true` when the project has its own file.

### Signed proof

| Address | What it is |
| --- | --- |
| `/v/OWNER/REPO/NUMBER/credential.json` | Proof for one pull request |
| `/credential/LOGIN/OWNER/REPO/WORK` | Proof for a whole stamp |
| `/.well-known/open-pass-keys.json` | The public key that checks them |

How to check one is in [Check a stamp yourself](verify.md).

### For assistants and crawlers

| Address | What it is |
| --- | --- |
| `/llms.txt` | What Open Pass is and how to use it, in short |
| `/llms-full.txt` | The same with every rule, badge and question |
| `/docs/NAME.md` | Any page of these docs as plain Markdown |
| `/.well-known/agent-skills/index.json` | Skills an agent can load |
| `/sitemap.xml` | Every page |

## Errors

| Code | What it means | What to do |
| --- | --- | --- |
| 400 | The address isn't written right | Check the username, project or number |
| 404 | No such user, or nothing earned there | Check the spelling, then [what counts](what-counts.md) |
| 429 | Too many requests in a minute | Wait a minute |
| 502, 503 | GitHub didn't answer, or a limit was reached | Try again in a few minutes |

JSON addresses give `{"error": "…"}`. Pictures give a line of text.

## Limits

They are per network address and leave room for a whole office or campus behind one.

| What | Limit |
| --- | --- |
| Different people, projects and pull requests looked up | 300 an hour |
| Pictures | 1,500 a minute |
| Previews | 1,200 a minute |
| `/api/badges` | 600 a minute |
| `/api/merged` | 300 a minute |

Asking about the same person again is free. Pictures in a README are fetched by GitHub and not by each reader, so a popular README is no problem.

Pictures may be kept for an hour. Everything with an `Access-Control-Allow-Origin: *` header can be read from a browser: pictures, proofs, the key, `readme.md` and these docs. `/api/` can't, so call it from a server or a script.

## What stays the same

Picture addresses, `/api/merged/`, `/v/` and the proof format are used in other people's projects and won't change under you. The other JSON addresses serve our own pages and may gain fields. Ignore fields you don't know.
