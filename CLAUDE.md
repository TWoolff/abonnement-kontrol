# Abonnement Kontrol

Danish subscription management platform helping families gain visibility over their subscriptions, save money by identifying unused services, and simplify cancellation processes unique to Danish services.

**Core Value Proposition:** "Spar penge ved at få overblik over alle dine abonnementer"

## Project Structure (Turborepo Monorepo)

```
abonnement-kontrol/
├── apps/
│   ├── web/          # Main Next.js 16.1+ application (port 3000)
│   └── docs/         # Documentation Next.js application (port 3001)
├── packages/
│   ├── ui/           # Shared UI components (@repo/ui)
│   ├── eslint-config/    # Shared ESLint configuration
│   └── typescript-config/ # Shared TypeScript configuration
```

## Key Commands

```bash
# Development
turbo run dev                    # Run all dev servers
turbo run dev --filter=web       # Run only web app

# Quality checks
turbo run check-types            # Type-check all packages
turbo run lint                   # Lint all packages
turbo run build                  # Build all packages
pnpm format                      # Format code

# Package-specific
turbo run build --filter=web     # Build specific app
turbo run build --filter=...web  # Build app with dependencies
```

## Specialized Agents

**Use subagents proactively** for their areas of expertise:

| Agent                  | Use For                                                     |
| ---------------------- | ----------------------------------------------------------- |
| `react-nextjs-expert`  | Next.js development, App Router, SSR/SSG, Server Components |
| `code-reviewer`        | Code quality assessment after completing tasks              |
| `debug-specialist`     | Errors, test failures, build issues, debugging              |
| `sql-pro`              | SQL queries, database optimization, RLS policies            |
| `security-engineer`    | Security audits, OWASP compliance, vulnerabilities          |
| `performance-engineer` | Performance optimization, Core Web Vitals                   |
| `data-analyst`         | Data analysis, SQL queries, insights                        |

## Coding Standards

### UI Components

**Always use ShadCN components as the foundation for UI components.** Import shared components from the internal package:

```tsx
import { Button } from "@repo/ui/button";
import { Card } from "@repo/ui/card";
```

### Tech Stack

- **Framework:** Next.js 16.1+ with App Router
- **React:** 19.2+ with Server Components
- **Styling:** Tailwind CSS
- **Database:** PostgreSQL (Coolify-managed)
- **Auth:** NextAuth.js v5 (Auth.js)
- **Package Manager:** pnpm with workspaces

### Core Principles

1. **Type Safety:** End-to-end type-safe from database to UI
2. **Server Components First:** Use 'use client' only when interactivity needed
3. **Server Actions:** Prefer over API routes for mutations
4. **Simplicity:** Avoid over-engineering, keep solutions focused

### Modern Patterns (Next.js 16+ / React 19.2+)

```tsx
// Async params - MUST await in Server Components
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
}

// useActionState for forms (NOT useFormState)
const [state, formAction, pending] = useActionState(serverAction, initialState);

// Cache revalidation
revalidateTag("posts", "max"); // Stale-while-revalidate
refresh(); // From next/cache, NOT router.refresh()
```

### Monorepo Patterns

- Shared code in `packages/*`, app-specific in `apps/*`
- Use `@repo/*` namespace for internal packages
- Dependencies use `workspace:*` protocol
- No duplicate components across apps

## Documentation

Use Context7 MCP before implementing features:

```
mcp__context7__query-docs({ libraryId: "/vercel/next.js", query: "server actions" })
```

For detailed coding standards, see:

- `.claude/agents/` - Specialized agent instructions
- `.claude/commands/` - Slash command workflows
- `.claude/scratchpads/prd-abonnement-kontrol.md` - Full PRD
