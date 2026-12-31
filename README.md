# Feature Kit

Add fields, forms, layouts, listings, breadcrumbs and actions to React or Next.js with the shadcn CLI. The source lives in your project, so you can edit it.

[Documentation](https://feature-kits.vercel.app/docs) · [Installation](https://feature-kits.vercel.app/docs/installation) · [Kit catalog](https://feature-kits.vercel.app/kits) · [Import Builder](https://feature-kits.vercel.app/import)

## Available kits

| Kit             | What it does                                                                              |
| --------------- | ----------------------------------------------------------------------------------------- |
| Field Kit       | Adds labels, feedback, and state to individual inputs.                                    |
| Form Kit        | Validates and submits forms with your own inputs or Field Kit.                            |
| Shell Kit       | Composes a responsive application frame and content states.                               |
| Breadcrumbs Kit | Renders route trails with home, overflow, counts and badges.                              |
| Action Kit      | Reuses theme, account, sign-out and custom actions with optional promise feedback.        |
| Uploader Kit    | Multi-file queue, host-driven progress, nested workflow traces and minimized status card. |
| Filter Kit      | Compact controlled filters built on Field Kit inputs.                                     |
| Pagination Kit  | Compact, server-driven offset pagination with accurate result counts.                     |
| Listing Kit     | Compose result states and optional TanStack-powered listing state.                        |

Try the [examples](https://feature-kits.vercel.app/docs/examples). See the [changelog](CHANGELOG.md) for updates.

Use TypeScript and Base UI shadcn components. Radix UI is unsupported.

## Plugins

[Browse plugins](https://feature-kits.vercel.app/plugins) or [create one](apps/web/content/docs/plugins/custom.mdx). The independent plugin workspace owns all twenty field families and their catalog. Each plugin works with local state and Form Kit. Existing registry install paths remain compatible. Install only its registry entry for standalone use.

## Install in an existing project

Register the namespace from your project root.

```sh
pnpm dlx shadcn@latest registry add '@feature-kit=https://feature-kits.vercel.app/r/{name}.json' --cwd .
```

Choose your layout, package manager and capabilities in the [Import Builder](https://feature-kits.vercel.app/import). Its commands reflect the separate standalone and workspace registry entries. Inspect the proposed changes before installing. For monorepos, use the self-contained feature workspace and package-qualified aliases described in the [installation guide](https://feature-kits.vercel.app/docs/installation).

## Repository architecture

- `packages/` — shared UI primitives, Fumadocs adapter and TypeScript configuration.
- `features/` — independently installable, business-independent kits and their manifests.
- `modules/` — site, documentation and registry product logic.
- `apps/web` — Next.js routes, content and application composition.

The root `registry.json` includes feature manifests. Generated registry payloads and example source are derived from canonical files.

## Local development

Requires Node.js 24+ and pnpm 12.30.1.

```sh
pnpm install
pnpm dev
```

Open [localhost:3000](http://localhost:3000). Documentation is at `/docs`; the generated registry index is at `/r/registry.json`.

```sh
pnpm registry:build    # Regenerate payloads and example source
pnpm registry:validate # Validate registry definitions
pnpm registry:check    # Check generated artifacts are current
pnpm validate          # Biome, TypeScript and existing tests
pnpm build             # Production web build
```

Use `pnpm format` and `pnpm sort-imports` for code formatting and import organization.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request. Development changes target the `dev` branch. See [SECURITY.md](SECURITY.md) for vulnerability reports.

Licensed under [MIT](LICENSE).

[Support open-source maintenance on GitHub Sponsors](https://github.com/sponsors/jayantrohila57).

## Project completion

**MVP: 100% (4/4)** · **Overall: 75% (6/8)** — milestone-based estimate, 2026-12-28.

The MVP includes the released Field Kit, Form Kit, independently installable plugin registry and installation documentation. Overall completion also credits examples and the import builder. Remaining checkpoints: broader asynchronous/failure-path regression coverage and additional real consumer integrations. The estimate covers the released Field and Form Kit scope (Shell Kit development tracked separately), not unapproved future kits.

Milestones are equally weighted; this is an evidence-based scope snapshot, not a time estimate or certification of untested functionality.
