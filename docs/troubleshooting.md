# Troubleshooting

## Badges

### My new merge isn't on my badge

Open your passport and press "Check for new merges" under it. That shows a new merge there right away. The badge in your README can take a day: finished pictures are kept for about six hours, and GitHub keeps its own copy on top of that. If the pull request was merged in a project with our GitHub Action, your passport is read again right away.

Still missing? Check the pull request on the [Verify page](https://getopenpass.dev/verify). It says whether it counts, and why not.

### The badge shows an empty place with a dashed edge

That badge isn't earned yet. The picture says what it takes and becomes the real badge by itself.

### The picture is broken

Open its address in a browser. The answer says what is wrong:

| It says | Why |
| --- | --- |
| No such stamp | Nothing was earned there, or the address is misspelled. The row, project badges and stamps have no empty version |
| No GitHub user with that name | The username is wrong, or the account was renamed or deleted |
| Too many pictures at once, or too many lookups | You reached a [limit](api.md#limits). Wait and reload |

### I renamed my GitHub account

Put the new name in the address. Your work moves with the account.

### My number is lower than on my GitHub profile

Your profile counts everything, including your own repositories. Open Pass counts only what other projects merged. See [What counts](what-counts.md).

## The GitHub Action

### Nothing happened after a merge

Open the **Actions** tab, then the **Open Pass** run. The last lines of the log say what it decided.

- **There is no run at all.** The branch you merge into isn't in `branches`, the file isn't on that branch, or Actions is turned off. Merges done by another workflow with GitHub's own token don't start a run either.
- **"No pull request was merged in this push"**. It was a plain push, so there was nobody to thank.
- **"has had work merged here before"**. By default only the first merge gets a comment. Set `when: every` for all of them.
- **"doesn't earn a stamp"**. The reason follows it. The rules are in [What counts](what-counts.md).

### GitHub didn't let the workflow comment

The workflow needs this:

```yaml
permissions:
  pull-requests: write
```

### My file says `pull_request_target`

That is how the first version worked. GitHub now blocks that event in public projects unless they allow it, so copy [the file](add-to-your-project.md#1-thank-people-when-you-merge) again.

### The action isn't allowed to run

Your organisation limits which actions can be used. An owner can allow `sjsreehari/open-pass` in the organisation's Actions settings.

### It says Open Pass didn't answer

The run ends with a warning and nobody is thanked that time. Run the job again from the Actions tab. It never posts twice on one pull request.

## Stamp designs

### My design doesn't show

1. The file has to be `.github/open-pass.json` on the default branch, in a public repository.
2. Wait a few hours, since finished pictures are kept that long.
3. Ask what Open Pass sees. `"custom": false` means it found no file it could use:

   ```bash
   curl -sL "https://getopenpass.dev/api/design?repo=OWNER/REPO"
   ```

4. Check that the file is valid JSON. A comma after the last item is the usual mistake.

### One of my settings is ignored

Values outside the limits are skipped and the rest is used. Compare with [every field](stamp-design.md#every-field).

### My colour looks darker

Light inks are deepened so they can be read on paper.

## Your own copy

### It says the signing seed isn't set

Run `npm run keygen`, then start the site again.

### Real usernames don't open but the sample does

`GITHUB_TOKEN` is missing or has expired in `.env.local`. On Vercel's production environment the token isn't used at all. See [Run your own copy](self-hosting.md#put-it-on-vercel).

## Still stuck?

[Open an issue](https://github.com/sjsreehari/open-pass/issues) with the address you used and what you saw. For anything about security, follow [SECURITY.md](../SECURITY.md) instead.
