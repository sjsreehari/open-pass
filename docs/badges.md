# README badges

A badge is one image address with a GitHub username in it. There is no token, workflow or account. Every badge links to the pull requests behind it and updates on its own.

Put your username in place of `USERNAME` in everything below. To see them drawn with your name first, use the [badge page](https://getopenpass.dev/readme-badges).

## One badge

```html
<a href="https://getopenpass.dev/@USERNAME/badges?badge=merged"><img src="https://getopenpass.dev/badge/USERNAME/merged.svg" alt="Pull requests merged into open source" width="160"></a>
```

Change `merged` in both addresses to pick another one:

| Badge | Name in the address | Copper | Silver | Gold | Platinum | Aurora |
| --- | --- | --- | --- | --- | --- | --- |
| Merged pull requests | `merged` | 1 | 10 | 25 | 100 | 250 |
| Projects | `projects` | 1 | 3 | 5 | 10 | 25 |
| Top contributor | `top` | top 50 | top 25 | top 10 | top 3 | #1 |
| Issues resolved | `issues` | 1 | 5 | 15 | 50 | 150 |
| Reviews | `reviews` | 1 | 10 | 50 | 150 | 500 |
| Biggest project, in stars | `landmark` | 1k | 5k | 10k | 50k | 100k |
| Years since the first merge | `years` | 1 | 2 | 4 | 7 | 10 |
| Maintainer, in contributors to your own projects | `maintainer` | 5 | 15 | 40 | 100 | 250 |

- **Top contributor** is your best rank in a project with 50 or more stars.
- **Maintainer** needs five contributors first. From silver on, merged pull requests (50, 200, 1k, 5k) or stars (100, 1k, 10k, 50k) are enough too.
- **Crew wings** (`crew`) are only for people whose pull request was merged into Open Pass itself. For everyone else the address answers 404.

## Your best project badges in a row

Up to five, side by side, as one picture:

```md
[![My open source badges](https://getopenpass.dev/badge/USERNAME.svg)](https://getopenpass.dev/@USERNAME/badges)
```

To pick the projects yourself, list up to five of them in the order you want:

```md
[![My open source badges](https://getopenpass.dev/badge/USERNAME.svg?show=OWNER/REPO,OWNER/OTHER)](https://getopenpass.dev/@USERNAME/badges)
```

Each project shows its best badge. One you have no badge for is left out. The [badge page](https://getopenpass.dev/readme-badges) writes the list for you, under *Project badges*.

## The passport banner

A wide picture for the top of a README:

```md
[![My open source passport](https://getopenpass.dev/passport/USERNAME.svg)](https://getopenpass.dev/@USERNAME)
```

## A badge for one project

For work of one kind in one project:

```html
<a href="https://getopenpass.dev/@USERNAME/OWNER/REPO/fix"><img src="https://getopenpass.dev/badge/USERNAME/OWNER/REPO/fix.svg" alt="Bugs fixed in OWNER/REPO" width="160"></a>
```

The last part is the kind of work: `feature`, `fix`, `performance`, `security`, `docs`, `tests`, `refactor` or `build`. How a pull request gets its kind is in [What counts](what-counts.md#kinds-of-work).

The same work as an ink stamp, which also comes moving:

```html
<a href="https://getopenpass.dev/@USERNAME/OWNER/REPO/fix"><img src="https://getopenpass.dev/stamp/USERNAME/OWNER/REPO/fix.svg" alt="Bug fix stamp from OWNER/REPO" width="160"></a>
```

Use `.gif` in place of `.svg` for the moving one. To pick these by hand, open `https://getopenpass.dev/@USERNAME/embed`.

## Size and movement

| Add to a single badge | What it does |
| --- | --- |
| `?size=240` | Draws it that wide, from 60 to 800. Without it, 180 |
| `?still=1` | Turns off the moving shine |

They go together as `?size=240&still=1`. The `width` in the HTML is what decides the size on the page, so most READMEs need only that.

## Before you have earned one

The eight badges in the table always give a picture. Until you get there it is an empty place with a dashed edge that says what the badge takes. It never shows a 0, and it becomes the real badge by itself.

The row, project badges and stamps need something to show, so they answer 404 until there is.

## What looks good

- Use one to four. More than that and nobody reads any of them.
- Keep the link. It opens the proof, which is what makes the badge worth more than a picture.
- Keep the `alt` text, so people who can't see the picture know what it says.
- Don't write the number next to the badge. The badge changes and your sentence won't.

## When numbers change

A passport is read from GitHub again about every six hours, and reviews, issues and ranks about every twelve. GitHub also keeps its own copy of pictures in a README. A new merge usually shows within a day.

Something looks wrong? See [Troubleshooting](troubleshooting.md).
