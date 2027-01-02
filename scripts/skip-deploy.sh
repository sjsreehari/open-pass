#!/bin/sh
# Vercel asks this before it builds (vercel.json): 0 skips the deploy, 1 goes on.
# Every deploy throws away the pictures Vercel has kept, and drawing them again
# is the site's biggest cost. So skip when nothing the site uses has changed since
# the last deploy. When in doubt, deploy.
last="$VERCEL_GIT_PREVIOUS_SHA"

# a first deploy, or the same commit again because a setting changed
[ -n "$last" ] && [ "$last" != "$(git rev-parse HEAD)" ] || exit 1

# an unknown commit makes git fail, and that deploys too
if git diff --quiet "$last" HEAD -- . \
  ':!tests' ':!e2e' ':!.github' ':!docs/screenshots' ':!action' ':!action.yml' \
  ':!README.md' ':!CONTRIBUTING.md' ':!SECURITY.md' ':!AGENTS.md' ':!LICENSE' \
  ':!context7.json' ':!playwright.config.ts' ':!vitest.config.mts'
then
  echo "Nothing the site uses has changed. No deploy needed."
  exit 0
fi
exit 1
