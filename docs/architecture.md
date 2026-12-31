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
- `features/plugins` owns all installed field plugins and their optional configuration renderer.

## Independent field plugins

- `features/field-kit` owns the shared shell, base props, localization, state and plugin contract. Its root and core exports contain no individual field controls and its package never depends on the plugin catalog.
- `features/plugins` is an independent workspace (`@features/plugins`) containing all twenty field families and their canonical catalog. Each plugin is individually reusable with local state, Field Kit and Form Kit. It depends on Field Kit core, not Form Kit. Its optional typed JSON renderer owns the complete plugin set; direct imports do not pull in that renderer.
- `features/form-kit` owns form behavior and recognizes field bindings without requiring the plugin catalog at runtime for ordinary forms. The optional configuration bridge depends on the separate plugin renderer.
- The existing individual registry names and consumer install targets stay compatible with deployed consumers. The plugin registry manifest belongs to the plugin workspace. Its `kit` metadata identifies the existing install destination, not source ownership; `collection: "field-plugins"` identifies the independent plugin catalog. A small core bridge lets the exact same plugin source import the core in either a repository workspace or a copied single-app/monorepo layout.
- The historic `field-kit` preset and `field-kit-config` entry are retained as opt-in compatibility bundles. New partial installs can choose `field-kit-core` or an individual plugin, without installing all controls.

The canonical source lives only in the plugin workspace. Existing registry consumers keep their public field paths, and the source repository uses `@features/plugins/fields/<id>` or `@features/plugins/config`. The application examples continue to show the selected consumer's actual paths. Do not hand-edit generated payloads.

See the [authoring example](../apps/web/content/docs/plugins/custom.mdx) and [integration guide](../apps/web/content/docs/plugins/integration.mdx).

## Shell Kit

An independent, application-neutral Shell Kit will own the composable application frame: provider and responsive sidebar, header and inset, optional secondary header, sections and stable loading/error/empty/data slots. Route code supplies content, links, session information and actions; Shell Kit performs no fetching or authentication. The sidebar is keyboard-accessible, mobile-safe, and can be controlled by a host. Installation uses its own standalone/workspace registry entries; docs and import builder discover it as a kit.

## Breadcrumbs Kit and Action Kit

Breadcrumbs Kit accepts ordered, typed route segments from the host and renders accessible links, current page, optional home and collapsed ancestors. It never derives route names from opaque identifiers or requires a particular router. Action Kit provides controlled theme controls, account and custom actions, and duplicate-submit guarded asynchronous actions with optional confirmation. Router adapters, theme persistence, authentication, permissions, and application data belong to the host. Both independently install in single and workspace layouts and compose with Shell Kit without a direct dependency.

## Uploader Kit

Uploader Layout composes the unmodified shared Sheet and an app-root Zustand visibility controller. Explicit Minimize, backdrop press and Escape always minimize. Host-owned work status selects active minimize versus idle closing for the separate Close button; the separate floating square status card restores the same layout. The layout supplies no file selection, transfer, storage, API or synthetic production state. Mount one provider and controller above changing routes; work data and lifecycle stay in the host. A separate reduced-motion-aware visual morph animates only uploader-specific surfaces.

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
