---
name: deploy-preview
description: Run lint and build to verify the project is ship-ready before pushing. Use before opening a PR or deploying.
disable-model-invocation: true
---

Run the following checks in order and report any failures:

1. `npm run lint` — fix auto-fixable issues; report anything that requires manual attention
2. `npm run build` — report any type errors or build failures

If both pass, confirm the project is ready to ship. If either fails, summarize what needs to be fixed and offer to fix it.
