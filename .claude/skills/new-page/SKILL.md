---
name: new-page
description: Scaffold a new Next.js page (Pages Router) with TypeScript and a SCSS module. Usage: /new-page <page-name>
disable-model-invocation: true
---

Scaffold a new page named `$ARGUMENTS` using this structure:

1. Create `pages/$ARGUMENTS.tsx`:
   - Functional component with TypeScript
   - Import its SCSS module: `import styles from '@/styles/components/$ARGUMENTS.module.scss'`
   - Export as default

2. Create `styles/components/$ARGUMENTS.module.scss`:
   - Empty SCSS module with a root class matching the page name

Use `@/` path aliases. Follow the Pages Router pattern — no `app/` directory conventions.
