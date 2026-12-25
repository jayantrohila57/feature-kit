---

name: feature-kit
description: Discover, preview, and install Feature Kit source capabilities in existing React or Next.js apps and monorepos using the shadcn registry. Use for kit selection, CLI installation, and source integration, not unrelated dependency changes.
---

# Feature Kit installation

Read the current [registry index](https://feature-kits.vercel.app/r/registry.json) and [installation guide](https://feature-kits.vercel.app/api/docs/markdown/installation). Discover relevant documentation from [llms.txt](https://feature-kits.vercel.app/llms.txt); read only the pages that match the user's requested features. For live previews, use the [example source index](https://feature-kits.vercel.app/examples/index.json) to retrieve the authored reference code.

1. Inspect the existing package manager, workspace configuration, aliases, components.json, and UI setup (use shadcn info). Feature Kit supports Base UI-compatible shadcn source components. Do not silently replace an existing design system or introduce Radix-specific behavior.
2. Confirm the installation destination. For a single application, choose the ordinary registry item and install from the application root. Existing alias mappings determine whether imports begin with @/src/features or @/features.
3. For a monorepo, use the corresponding -workspace entry in a self-contained feature workspace with its own package.json and components.json. Configure package-qualified feature-local UI aliases, TypeScript Bundler resolution, source exports, and the consuming app's workspace dependencies and Tailwind source scanning. Cross-kit bridges import @features/field-kit and @features/form-kit; use those names or deliberately adapt the bridge. Export actual source subpaths (including ./components/ui/_, ./fields/_ and installed ./config or ./layout). Different full kits belong in separate feature workspaces; do not install both into one shared index.
4. Register @feature-kit with the URL https://feature-kits.vercel.app/r/{name}.json using shadcn registry add, or merge only that namespace into the existing registries configuration. Preserve existing namespaces.
5. Select only real items from the live index. Read meta.featureKit.role (kit/core/plugin/block); choose independently installable plugins or core instead of the full kit when possible. Bundled entries follow actual registry dependencies, not a name suffix; config/layout remain optional unless in the selected entry graph. Use the project's package-manager equivalent of `pnpm dlx shadcn@latest add @feature-kit/ITEM --cwd TARGET --dry-run`. Review dependencies and file targets before running without --dry-run. Never use --overwrite blindly or relocate files without understanding imports.
6. Inspect the actual installed source, adapt imports to real project aliases and preserve UI customization. Typecheck, build, and exercise the relevant user interaction. Report any unresolved issue, rather than claiming an installation succeeded from a command alone.

A partial plugin install provides the selected source and shared dependencies, not necessarily the full barrel; import the installed control directly or expose its actual package path. Install the full kit only when its bundled plugins are needed by the user's composition.

For single-app cross-kit composition use exact declared @feature-kit dependencies; for monorepos follow workspacePrerequisites and install in each separate feature package, exposing public exports and declaring the workspace dependency. Never copy another kit's workspace files into the consuming kit. Field Kit owns generic controls; Form Kit and future table/filter/listing capabilities should reuse them. Future kits are not published; do not invent them. Plugins are source-level capabilities, not a dynamic loader or runtime service.

For specialized usage, read the [Field Kit skill](https://feature-kits.vercel.app/skills/field-kit/SKILL.md) or [Form Kit skill](https://feature-kits.vercel.app/skills/form-kit/SKILL.md). The shadcn MCP server can discover configured registries, but neither MCP nor this skill is a runtime dependency. Do not configure MCP or install other skills unless requested.
