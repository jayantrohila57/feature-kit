# Feature Kit architecture

Feature Kit is a source-code registry for reusable application capabilities, analogous to shadcn's UI registry. This repository follows four layers.

| Layer       | Responsibility                                              | Allowed internal dependencies  |
| ----------- | ----------------------------------------------------------- | ------------------------------ |
| `packages/` | Shared UI primitives, tooling and third-party adapters      | Packages                       |
| `features/` | Business-independent, installable kits and capabilities     | Packages and features          |
| `modules/`  | Feature Kit product logic: website, documentation, registry | Packages, features and modules |
| `apps/`     | Next.js routes, metadata, content and composition           | Packages, features and modules |

Use public package exports (`@packages/*`, `@features/*`, `@modules/*`) between workspaces. Private implementation stays inside the owning workspace. Do not create placeholder packages or cross-app dependencies. Biome import restrictions enforce dependency direction. Keep the workspace dependency graph acyclic and verify it before merging.

## Active workspaces

- `packages/ui`: shared Base UI shadcn primitives with the documentation site's Base Mira styling.
- `packages/fumadocs`: headless Fumadocs server, client and Next.js integration entry points. The MDX compiler emits vendor imports into the documentation source and web content; those workspaces therefore declare Fumadocs as a direct compiler dependency, with a single pinned version in the pnpm catalog.
- `packages/config`: TypeScript configuration.
- `modules/registry`: catalog access and distribution build; root `registry.json` composes explicit per-kit manifests; generated catalog and payloads share the flattened result.
- `modules/documentation`: docs source, rendering, search, Markdown export and navigation.
- `modules/website`: site home, brand, chrome and provider composition.
- `apps/web`: website routes and authored MDX content. Layouts/pages compose module exports.
- `features/field-kit` provides the field shell, value props, localization, and primitives.
- `features/form-kit` owns the React Hook Form controller, schema, submission, and reset. Its core has no field registry dependency.
- `features/blocks` combines fields and forms into ready-to-use screens.

## Shared plugins

The original JSX controls already served both kits. The configuration switch repeated their rendering logic, each form example wired the same controller props, and each installation layout had its own copy of the plugin metadata.

Each optional field now has one module in `features/field-kit/src/plugins` and one entry in `features/plugins/catalog.json`. The module depends on the field rendering contract and its primitive. It has no form dependency. Direct components, the opt-in configuration map, and FormKit.bindField all use the same control. The form schema decides when to run a plugin check and how to transform the draft.

The registry generator expands each definition into single-app and workspace items. The plugin ID controls discovery. The kit name still controls file placement and workspace isolation. Legacy field paths re-export the same implementation. New plugins need only their own module. Keep the full JSON renderer separate from individual installs so custom JSX does not pull in unrelated controls.

See the [authoring example](../apps/web/content/docs/plugins/custom.mdx) and [integration guide](../apps/web/content/docs/plugins/integration.mdx).

## Installation contract

- React-first, Next.js adapters where required; Base UI initially. Consumer shadcn styling is independent from feature behavior.
- A single implementation supports both a standalone app and a monorepo feature workspace.
- Standalone app: `src/features/<kit>/` with dependencies in the app manifest. Monorepo: `features/<kit>/src/` with self-contained manifest and public exports.
- Each capability and full-kit preset is a shadcn registry item; required dependencies are explicit, optional capabilities individually selectable. No dependency cycles.
- Per-kit registry definitions feed the root registry through native shadcn includes. Layout variants reference the same source but declare explicit consumer targets; the Import Builder filters them by layout. Generated payloads are served by the web app. Validate new entries with the installed shadcn CLI before publication.
- Public documentation and working demos live on the website. Installable source excludes docs/demos; optional agent guidance can be distributed separately.
- Automated feature test suites are deferred; verify functional demos and both actual installation layouts before shipping a kit.

## Workflow

One small branch per change; `pnpm check`, `pnpm check-types`, `pnpm build`, and smoke-test affected routes before merge. Keep main deployable.

## Source naming and folder conventions

Follow the proven concern-folder convention from the other repositories: one folder per independent responsibility. Use kebab-case for folders and words. For custom files, prefix the responsibility with its immediate parent folder and separate them with a dot: `<parent>.<responsibility>.<extension>`. A single main implementation may use the parent name alone. For example: `page/page.actions.tsx`, `markdown/markdown.path.ts`, `brand/brand.icon.tsx`, and `markdown/markdown.path.test.ts`. Cross-concern imports go through `index.ts` entry points; barrels re-export only. Private implementation stays inside the concern. Hooks may use the conventional `use-*` prefix. Do not create empty folders or split files arbitrarily.

Retain the externally mandated filenames for Next.js routes, configs, registry manifests, and shadcn's generated UI components and hooks. Changing those names would break tool compatibility and the consuming projects' UI contract. Existing tests remain colocated until automated feature testing is planned.
