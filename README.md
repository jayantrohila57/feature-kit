# Feature Kit

Reusable, editable features for React and Next.js, distributed through the native shadcn registry. Install the capabilities you need into your own application or monorepo, then own and customize the source.

[Documentation](https://feature-kits.vercel.app/docs) · [Installation](https://feature-kits.vercel.app/docs/installation) · [Kit catalog](https://feature-kits.vercel.app/kits) · [Import Builder](https://feature-kits.vercel.app/import)

## Available kits

| Kit       | What it provides                                                                                                        |
| --------- | ----------------------------------------------------------------------------------------------------------------------- |
| Field Kit | Independently installable input and selection controls, shared field contracts and accessible field composition         |
| Form Kit  | Typed form orchestration, validation, submission and lifecycle handling; compose it with Field Kit or your own controls |

The initial production release includes 38 registry entries across standalone and monorepo variants, 16 field families, nine form examples and three optional agent skills. See the [changelog](CHANGELOG.md) for released and upcoming changes. Examples and documentation are not silently installed into your application.

Feature Kit currently supports TypeScript, React, Next.js and shadcn's Base UI primitives. Radix UI is not currently supported.

## Install in an existing project

With a working Base UI shadcn configuration, register the namespace from your consumer project's root:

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
