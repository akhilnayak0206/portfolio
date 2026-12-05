# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

Next.js (Pages Router), React 19, TypeScript (gradual migration), SCSS modules, npm.

## Commands

- Dev: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- No test framework — verify changes manually or via build

## TypeScript Migration

New files must use `.tsx` / `.ts`. Existing `.js` files can stay as-is until touched. `strict` is off — don't enable it without migrating all existing files first.

## Path Aliases

- `@/components/*` → `components/`
- `@/styles/*` → `styles/`

Use these aliases; avoid relative `../../` imports.

## Branch Conventions

- `feature/<name>`, `fix/<name>`, `chore/<name>`

## Required Env Vars

```
NEXT_PUBLIC_GOOGLE_ANALYTICS=
API_URL=
SECRET_API_URL=
```

## Gotchas

- Pages Router only — no `app/` directory. Don't use App Router conventions.
- `defaultData.json` at root is fallback data for the portfolio content.
- `next.config.js` has a non-standard `i18n.http: true` — don't remove it.
