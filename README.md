# Feature Kits

Open-source, independently installable features for React and Next.js. The project combines reusable UI features with documentation and a shadcn registry.

The registry is currently empty while the kits are being rebuilt from a clean foundation. Earlier implementations remain in Git history.

## Workspace

- `apps/web` — Next.js documentation and playground (custom Base Mira UI, Fumadocs core and MDX)
- `feature/` — future feature kits
- `packages/ui` — shared UI primitives
- `packages/config` — shared TypeScript configuration
- `registry.json` — source of truth for installable registry items

## Development

Requires Node.js 24+ and pnpm 12.30.1.

```sh
pnpm install
pnpm dev
pnpm registry:build
pnpm check-types
pnpm lint         # Biome lint
pnpm format       # Apply formatting
pnpm sort-imports # Organize imports
pnpm check:fix    # Apply safe lint, formatting and import fixes
pnpm validate     # Check Biome, TypeScript and tests
```

Open localhost:3000. The docs are at /docs and the registry is at /r/registry.json.

Licensed under MIT.
