# Hallmark Contributor Badge GitHub Action

Automatically congratulate contributors on merged pull requests and give them a direct link to claim their cryptographically verified contributor badge.

## Quick Setup

Add `.github/workflows/badge.yml` to your repository:

```yaml
name: Contributor Badge

on:
  pull_request_target:
    types: [closed]

permissions:
  pull-requests: write

jobs:
  congratulate:
    if: github.event.pull_request.merged == true
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: your-org/hallmark/action@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          app-url: "https://hallmark.dev"
```

## How It Works

1. Whenever a pull request is merged, the action posts a markdown comment on the PR.
2. The contributor clicks the link to land at `https://hallmark.dev/r/owner/repo`.
3. The contributor signs in with GitHub and receives their signed W3C OpenBadge credential with Ed25519 signature!
