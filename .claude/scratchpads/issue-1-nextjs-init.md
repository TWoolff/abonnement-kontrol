# Issue #1: Initialize Next.js 16 Project with TypeScript and Tailwind

**GitHub Issue:** https://github.com/TWoolff/abonnement-kontrol/issues/1
**Branch:** `feature/issue-1-nextjs-init`
**Status:** In Progress

## Current State

The Turborepo monorepo is already set up with:

- Next.js 16.1.0
- React 19.2.0
- TypeScript 5.9.2 with strict mode (via `@repo/typescript-config`)
- ESLint configured
- Basic App Router structure (without src/)

## What Needs to be Done

### 1. Tailwind CSS 4 Configuration

- Install Tailwind CSS v4 and dependencies
- Configure CSS file with Tailwind directives
- Set up design tokens (colors, fonts)

### 2. Project Structure Migration

Current:

```
apps/web/
├── app/
│   ├── fonts/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
```

Target:

```
apps/web/
├── src/
│   ├── app/
│   │   ├── (auth)/           # Auth route group
│   │   ├── (dashboard)/      # Protected dashboard routes
│   │   ├── (public)/         # Public pages
│   │   ├── api/              # API routes (minimal)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   └── ui/               # ShadCN components
│   ├── lib/
│   │   ├── db/               # Drizzle setup
│   │   ├── auth/             # Auth configuration
│   │   └── utils.ts
│   ├── actions/              # Server actions
│   └── types/                # TypeScript types
```

### 3. Layout Updates

- Change `<html lang="en">` to `<html lang="da">`
- Update metadata for Danish project
- Configure fonts properly

### 4. TypeScript Path Aliases

- Add `@/*` path alias pointing to `./src/*`

## Implementation Steps

1. Create feature branch
2. Install Tailwind CSS v4
3. Create src/ directory structure
4. Move existing app/ content to src/app/
5. Create route groups with placeholder pages
6. Create component/lib/actions/types directories
7. Update layout.tsx with Danish settings
8. Update tsconfig.json with path aliases
9. Test dev server
10. Run all quality checks

## Acceptance Criteria (from issue)

- [x] Next.js 16 project initialized with App Router (already done)
- [x] TypeScript strict mode enabled (already done)
- [ ] Tailwind CSS 4 configured
- [x] ESLint configured with strict rules (already done)
- [ ] Project structure created as specified
- [ ] `pnpm dev` runs without errors
- [ ] Basic layout with Danish language set (`<html lang="da">`)
