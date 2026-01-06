Please analyze and fix the Github issue: $ARGUMENTS.

## Monorepo Context

This is a **Turborepo monorepo** with pnpm workspaces:

**Structure:**

- `apps/web` - Main Next.js 16.1+ application (port 3000)
- `apps/docs` - Documentation Next.js application (port 3001)
- `packages/ui` - Shared UI components (`@repo/ui`)
- `packages/eslint-config` - Shared ESLint configuration (`@repo/eslint-config`)
- `packages/typescript-config` - Shared TypeScript configuration (`@repo/typescript-config`)

**Key Turbo Commands:**

```bash
# Development
turbo run dev --filter=web       # Run web app dev server
turbo run dev --filter=docs      # Run docs app dev server

# Quality checks (run from root)
turbo run check-types            # Type-check all packages
turbo run lint                   # Lint all packages
turbo run build                  # Build all packages

# Filter by package
turbo run build --filter=web     # Build specific app
turbo run build --filter=...web  # Build app and its dependencies
```

**Internal Package Usage:**

```tsx
import { Button } from "@repo/ui/button";
```

## IMPORTANT: Always Use Latest Documentation

Before implementing any features, use Context7 MCP to verify current best practices:

```
mcp__context7__get-library-docs({ context7CompatibleLibraryID: "/vercel/next.js", topic: "server actions" })
mcp__context7__get-library-docs({ context7CompatibleLibraryID: "/websites/ui_shadcn", topic: "components" })
```

## Agent Usage

**Always use specialized agents when applicable:**

- **react-nextjs-expert**: For Next.js development, App Router, SSR/SSG, server components, and optimization
  - Will use Context7 MCP to fetch latest Next.js 16+ and React 19.2+ best practices
- **debug-specialist**: For errors, test failures, unexpected behavior, build issues, or technical problems
- **sql-pro**: For complex SQL queries, database optimization, schema design, RLS policies
  - Will use latest Supabase RLS performance patterns (wrapping auth.uid(), indexing, role specification)
- **code-reviewer**: For comprehensive code quality assessment after completing coding tasks
- **security-engineer**: For security audits, OWASP compliance, vulnerability assessment

Use the Task tool to launch these agents proactively when their expertise matches the work being done.

**MCP Integration:**

- Context7 MCP provides version-specific documentation for Next.js, React, TypeScript, Supabase, ShadCN
- Agents will automatically fetch latest patterns before implementing features
- Common library IDs: `/vercel/next.js`, `/websites/react_dev`, `/websites/ui_shadcn`

Follow these steps:

# PLAN

1. Use 'gh issue view' to get the issue details
2. Understand the problem described in the issue
3. Ask clarifying questions if necessary
4. Understand the prior art for this issue

- Search the scratchpads for previous thoughts related to the issue (they are placed in .claude/scratchpads/)
- Search PRs to see if you can find history on this issue
- Search the codebase for relevant files

5. Think harder about how to break the issue down into a series of small, manageable tasks

- The coding style should follow modern Next.js 16.0+ and React 19.2+ patterns:
- **Server Components by default**: No 'use client' unless interactivity needed
- **Server-side data fetching**: Pass data to client components via props
- **Component purity**: No side effects in render logic (React 19 requirement)
- **Server Actions for mutations**: Use instead of API routes when possible
- **React 19.2 hooks**:
  - useActionState (NOT useFormState - deprecated) - returns [state, formAction, pending]
  - useOptimistic for instant UI feedback
  - useFormStatus for pending states (returns pending, data, method, action)
  - use() for reading promises/context in Client Components
- **Async params/searchParams**: MUST be awaited (now Promise-based in Next.js 16)

  ```tsx
  // Server Component
  const { slug } = await params;

  // Client Component
  import { use } from "react";
  const { slug } = use(params);
  ```

- **Parallel data fetching**: Avoid waterfalls, fetch in parallel
- **Cache revalidation**:
  - revalidateTag('tag', 'max') - Stale-while-revalidate (recommended)
  - updateTag('tag') - Immediate expiration for read-your-own-writes
  - revalidatePath('/path') - Path-based revalidation
  - refresh() from next/cache - Refresh client router (Server Actions only)
- **RLS best practices**: Wrap auth.uid() in SELECT, specify roles (TO authenticated), index policy columns
- **Type-safe end-to-end**: Database to UI with proper TypeScript inference
- **ShadCN components**: Always use ShadCN as the base for UI components

6. Document your plan in a new scratchpad (save it in ./claude/scrstchpads/)

- Include the issue name in the filename
- Include a link to the issue in the scratchpad

# CREATE

- Create a new branch for the issue
- Solve the issue in small, manageable steps, according to your plan
- **Write tests as you go** - Don't wait until the end to write tests
- For each feature/function implemented, write corresponding Jest tests immediately
- Commit your changes after each step (including tests)

# TEST & VERIFY (CRITICAL - ALL MUST PASS BEFORE PR)

**IMPORTANT**: ALL checks below must pass before creating a PR. If any check fails, fix it immediately. Do NOT proceed to the next step until the current step passes.

1. **Auto-fix formatting and linting issues**:
   - Run `pnpm format` to auto-fix any formatting issues
   - Commit any auto-fixes with message "style: Auto-fix formatting and linting issues"

2. **Type Check** (BLOCKING):
   - Run `turbo run check-types` (checks all packages)
   - Or `turbo run check-types --filter=web` for specific app
   - Must complete with zero errors
   - If errors found, fix them before proceeding

3. **Lint Check** (BLOCKING):
   - Run `turbo run lint` (lints all packages)
   - Or `turbo run lint --filter=web` for specific app
   - Must complete with zero errors and zero warnings
   - If issues found, fix them (some may require manual fixes)

4. **Unit Tests** (BLOCKING):
   - Write comprehensive Jest tests to describe the expected behavior of your code
   - Test both success paths AND error conditions
   - Run tests in the specific app: `cd apps/web && pnpm test -- --coverage --maxWorkers=2`
   - Must show all tests passing (0 failures)
   - If tests fail, fix the code or tests before proceeding

   **Test Requirements**:
   - Test all server actions with valid inputs (success cases)
   - Test all server actions with invalid inputs (error cases)
   - Test authentication requirements (not authenticated)
   - Test authorization requirements (not authorized/not owner)
   - Test validation rules (email format, string length, etc.)
   - Test edge cases (expired data, already processed, not found)
   - Use valid UUID v4 format for test mocks: `XXXXXXXX-XXXX-4XXX-8XXX-XXXXXXXXXXXX`
   - When using `beforeEach()` with mock chains, use `mockReset()` in error-condition tests

5. **Build Verification** (BLOCKING):
   - Run `turbo run build` (builds all packages)
   - Or `turbo run build --filter=...web` to build web app with dependencies
   - Must complete successfully with zero errors
   - This verifies the production build will work
   - Note: Some warnings about dynamic server usage are expected and acceptable

**✅ All Checks Passed**: Only proceed to DEPLOY if ALL of the above checks pass.

# DEPLOY

**Pre-requisite**: All TEST & VERIFY checks must have passed.

- Open a PR and request a review
- Do not credit Claude Code in any way

Remember to use the GitHub CLI (`gh`) for all Github-related tasks
