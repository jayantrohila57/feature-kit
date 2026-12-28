# Feature kits

Each kit owns its independently installable implementation and registry entries.
Documentation and demos live on the website, not inside the installed feature.
Previous implementations remain in Git history.

## Field plugins

Write one control in `plugins/src/fields` (or a custom plugin definition in `plugins/src/plugins`) and declare it once in [the plugin catalog](plugins/catalog.json). Run `pnpm registry:build` to generate both layouts. Keep `plugins/registry.json` generated. The Field Kit core has no dependency on the plugin package, and all existing registry consumer paths stay compatible.

See the [custom plugin example](../apps/web/content/docs/plugins/custom.mdx).

## Authoring

Create a workspace at `features/<kit>/` only when there is real implementation:

- `package.json` and a public source entry point
- `src/` for the reusable implementation
- `registry.json` for full-kit and optional capability entries

Register the kit once by adding its manifest to the root `registry.json` **include** array.
The shadcn CLI resolves paths relative to the declaring manifest. Do not copy kit items
into the root registry or hand-edit the generated JSON payloads.

Use registry file targets that match the selected layout. For the same source with
different destinations, define two registry item variants: e.g. `<kit>` with
`~/src/features/<kit>/...` and `<kit>-workspace` with `~/src/...`. Both entries
reference the same source files. In a monorepo, prepare each feature as a self-contained workspace with local shadcn component and UI aliases. Run separate install commands for separate kits: the native CLI resolves dependency ownership through the UI alias. Set `meta.featureKit.kit` to the kit slug and
`meta.featureKit.layout` to `single`, `monorepo`, or `both` (only when identical
targets genuinely work in both). Dependencies must use compatible variants.

Run `pnpm registry:validate`, `pnpm registry:build`, then `pnpm registry:check`.
The generated catalog drives browsing and the Import Builder; the generated public
payloads drive shadcn installation. Commit the source and generated artifacts together.
