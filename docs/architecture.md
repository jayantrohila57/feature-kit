# Feature Kit architecture

Feature Kit is a source-code registry for reusable application capabilities, analogous to shadcn's UI registry. This repository follows four layers.

| Layer       | Responsibility                                              | Allowed internal dependencies  |
| ----------- | ----------------------------------------------------------- | ------------------------------ |
| `packages/` | Shared UI primitives, tooling and third-party adapters      | Packages                       |
| `features/` | Business-independent, installable kits and capabilities     | Packages and features          |
| `modules/`  | Feature Kit product logic: website, documentation, registry | Packages, features and modules |
| `apps/`     | Next.js routes, metadata, content and composition           | Packages, features and modules |

Use public package exports (`@packages/*`, `@features/*`, `@modules/*`) between workspaces. Private implementation stays inside the owning workspace. Do not create placeholder packages or cross-app dependencies. The manifest graph and Biome import restrictions enforce dependency direction and prohibit cycles.

## Active workspaces

- `packages/ui`: shared Base UI shadcn primitives with the documentation site's Base Mira styling.
- `packages/fumadocs`: headless Fumadocs server, client and Next.js integration entry points. The MDX compiler emits vendor imports into the documentation source and web content; those workspaces therefore declare Fumadocs as a direct compiler dependency, with a single pinned version in the pnpm catalog.
- `packages/config`: TypeScript configuration.
- `modules/registry`: catalog access and distribution build; root `registry.json` is the source of truth.
- `modules/documentation`: docs source, rendering, search, Markdown export and navigation.
- `modules/website`: site home, brand, chrome and provider composition.
- `apps/web`: website routes and authored MDX content. Layouts/pages compose module exports.
- `features/`: reserved for kits; currently empty.

## Installation contract (next milestone)

- React-first, Next.js adapters where required; Base UI initially. Consumer shadcn styling is independent from feature behavior.
- A single implementation supports both a standalone app and a monorepo feature workspace.
- Standalone app: `src/features/<kit>/` with dependencies in the app manifest. Monorepo: `features/<kit>/src/` with self-contained manifest and public exports.
- Each capability and full-kit preset is a shadcn registry item; required dependencies are explicit, optional capabilities individually selectable. No dependency cycles.
- Per-kit registry definitions feed the root registry; generated payloads are served by the web app. Verify installation with the real shadcn CLI before introducing an import builder.
- Public documentation and working demos live on the website. Installable source excludes docs/demos; optional agent guidance can be distributed separately.
- Automated feature test suites are deferred; verify functional demos and both actual installation layouts before shipping a kit.

## Workflow

One small branch per change; `pnpm check`, `pnpm check-types`, `pnpm build`, and smoke-test affected routes before merge. Keep main deployable.
