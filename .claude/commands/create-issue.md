Think harder and come up with a development-plan for the following feature: $ARGUMENTS

## Monorepo Context

This is a **Turborepo monorepo** with pnpm workspaces:

**Structure:**

- `apps/web` - Main Next.js 16.1+ application (port 3000)
- `apps/docs` - Documentation Next.js application (port 3001)
- `packages/ui` - Shared UI components (`@repo/ui`)
- `packages/eslint-config` - Shared ESLint configuration
- `packages/typescript-config` - Shared TypeScript configuration

**Key Decisions for Feature Planning:**

- New UI components should go in `packages/ui` if shared, or `apps/[app]/components` if app-specific
- Consider if the feature affects one app or multiple apps
- Database/API code typically lives in `apps/web`
- Use `@repo/ui` for shared components: `import { Button } from '@repo/ui/button'`

## IMPORTANT: Always Use Latest Documentation

Before planning, use Context7 MCP to verify current best practices:

```
mcp__context7__get-library-docs({ context7CompatibleLibraryID: "/vercel/next.js", topic: "server actions" })
mcp__context7__get-library-docs({ context7CompatibleLibraryID: "/websites/ui_shadcn", topic: "components" })
```

Then create a detailed GitHub issue with full technical specifications. Specify that the code should follow these standards:

- **Typesafety Isn't Optional**: Everything must be end-to-end type-safe
- **Simplicity over Complexity**: "It's easy to fall into the trap of 'adding everything' - we explicitly don't want to do that"
- **Bleed Responsibly**: Use cutting-edge tech, but in the right places. Use Context7 MCP Server for current standards
- **Speed is a Superpower**: Optimize for developer velocity and shipping fast
- **Server Actions are cool**: Whenever possible use a server action instead of an API route
- **ShadCN as Base**: Always use ShadCN components as the foundation for UI components
- **Modern React 19.2 Patterns**:
  - useActionState (NOT useFormState - deprecated)
  - useOptimistic for instant UI feedback
  - use() for reading promises in Client Components
  - Async params/searchParams MUST be awaited
- **Cache Revalidation**:
  - revalidateTag('tag', 'max') for stale-while-revalidate
  - refresh() from next/cache (NOT router.refresh())
