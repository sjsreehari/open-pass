# Design your stamps

Every project has stamps and a visa without doing anything. A file in your repository makes them yours. The easiest way to write it is the [stamp designer](https://getopenpass.dev/studio), which shows the result as you go.

## Where the file goes

The first one found is used:

1. `.github/open-pass.json` in the repository
2. `open-pass.json` in your organisation's or your own public `.github` repository, for all projects at once

It is read from the default branch. Only people who can push there can change it, so there is no other account or password. A change shows within a few hours.

## An example

```json
{
  "version": 1,
  "inks": ["#14205c", "#9a5f00"],
  "crestPath": "M50 5L95 95H5Z",
  "motif": "orbits",
  "motto": "Welcome aboard",
  "classes": {
    "citizen": "Core crew"
  },
  "stamps": {
    "feature": { "name": "New route", "shape": "circle" },
    "fix": { "name": "Bug fixed", "shape": "hexagon" },
    "docs": { "name": "Flight manual" }
  }
}
```

## Every field

All are optional. What you leave out is made from your project's name and avatar.

| Field | What it is | Limits |
| --- | --- | --- |
| `version` | The version of this format | `1` |
| `inks` | Two colours, main ink first | Exactly two, as `#rrggbb` |
| `crestPath` | Your mark, as SVG path data drawn in a box 100 wide and 100 high | One path, up to 4,000 characters |
| `crest` | A word that a crest pattern is made from, used when there is no `crestPath` | 32 characters |
| `motif` | The pattern on the visa | `ridges`, `tides`, `orbits`, `contours` or `skyline` |
| `motto` | A short line on the visa | 40 characters |
| `classes` | Your names for the visa classes `entry`, `visa`, `resident` and `citizen` | 18 characters each |
| `stamps` | A `name` and a `shape` for each kind of work | Names up to 16 characters |

The kinds of work in `stamps` are `feature`, `fix`, `performance`, `security`, `docs`, `tests`, `refactor` and `build`.

The shapes are `circle`, `hexagon`, `slant`, `shield`, `page`, `scallop`, `diamond`, `frame`, `arch` and `oval`. Without one, each kind has its own:

| Work | Shape |
| --- | --- |
| `feature` | `circle` |
| `fix` | `hexagon` |
| `performance` | `slant` |
| `security` | `shield` |
| `docs` | `page` |
| `tests` | `scallop` |
| `refactor` | `diamond` |
| `build` | `frame` |

## Good to know

- **Light inks get darker.** Stamp ink has to be readable on pale paper, so a light colour is deepened until it is.
- **Mistakes are skipped, not reported.** An unknown field or a wrong value is ignored and the rest still works. If the file isn't valid JSON, you get the automatic design.
- **Letters are Latin.** Other characters are left out, because the stamp's typeface can't draw them.
- **The file is small.** Anything over 20 KB isn't read.

## Use your logo as the crest

`crestPath` takes what is inside `d="…"` of one SVG path, not a whole SVG file.

1. Open your logo's SVG. It has to be one solid shape, so join the paths first if there are several.
2. Scale it to a `viewBox` of `0 0 100 100`.
3. Copy the path data into `crestPath`.

It is printed in one ink, so colours and gradients don't carry over.

## See it before you commit

The designer draws every stamp and the visa live. You can also ask for a drawing directly, with the design as JSON in the address:

```bash
curl -sLG "https://getopenpass.dev/press/stamp.svg" \
  --data-urlencode "repo=your-org/your-project" \
  --data-urlencode "kind=fix" \
  --data-urlencode 'design={"inks":["#14205c","#9a5f00"],"stamps":{"fix":{"name":"Bug fixed"}}}' \
  -o stamp.svg
```

After you commit, this shows what Open Pass uses for your project. `"custom": true` means it found your file:

```bash
curl -sL "https://getopenpass.dev/api/design?repo=OWNER/REPO"
```
