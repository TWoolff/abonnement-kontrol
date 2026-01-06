Please fix all found issues and recommendations.

## Monorepo Context

This is a **Turborepo monorepo** with pnpm workspaces:

**Structure:**

- `apps/web` - Main Next.js 16.1+ application (port 3000)
- `apps/docs` - Documentation Next.js application (port 3001)
- `packages/ui` - Shared UI components (`@repo/ui`)
- `packages/eslint-config` - Shared ESLint configuration
- `packages/typescript-config` - Shared TypeScript configuration

**Fix Commands:**

```bash
# Run all quality checks
turbo run check-types    # Type-check all packages
turbo run lint           # Lint all packages
turbo run build          # Build all packages

# Fix specific package
turbo run lint --filter=web
turbo run check-types --filter=@repo/ui

# Format code
pnpm format
```

When fixing issues:

1. Identify which package(s) the issue affects
2. Use appropriate turbo filter commands
3. Ensure fixes don't break other packages
4. Run full quality checks before completing
