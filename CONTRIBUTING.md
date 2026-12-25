# Contributing to Feature Kit

Feature Kit distributes reusable features, not product-specific business applications. Contributions should have a clear responsibility, explicit dependencies and a practical use case across projects.

## Development workflow

1. Fork the repository and clone your fork.
2. Start from the current `dev` branch. Keep the fork synchronized with the upstream repository.
3. Follow the setup in [README.md](README.md), then create a focused branch, such as `feature/field-example` or `fix/registry-target`.
4. Make and validate the change. Open a pull request targeting `dev`, with a reproduction or before/after evidence and relevant docs.
5. Release merges from `dev` to `main` are handled separately by maintainers.

Keep unrelated changes out of a pull request. Discuss broad new kits or dependency changes in an issue before implementing them.

## Four architectural pillars

| Layer    | Responsibility                                                            |
| -------- | ------------------------------------------------------------------------- |
| Packages | Shared primitives, providers, adapters and configuration                  |
| Features | Reusable, installable capabilities, independent of product-specific rules |
| Modules  | Website, registry, catalog and documentation domain logic                 |
| Apps     | Routes, content and composition                                           |

Dependencies flow downward: apps use modules, features and packages; modules may use modules, features and packages; features may use packages or other reusable features; packages never depend upward. Avoid cycles and cross-app imports. Group files by concern, use dot-suffixed concern names where appropriate and expose public entry points. Preserve framework-required and existing generated filenames.

## Registry and examples

- Author feature source once. Use the feature's manifest and root inclusion mechanism rather than distributing divergent copies.
- Declare required npm packages, shadcn Base UI primitives, registry dependencies, file targets and layout metadata. Optional capabilities should remain separately installable.
- Keep standalone and monorepo variants aligned. Validate native CLI installation into each applicable layout, including target paths, alias rewriting, package ownership and a consuming app build.
- Keep documentation examples synchronized with actual implementations. Show real imports, values, callbacks and meaningful states. Identify simulated network behavior; do not imply a connected backend.
- If a component is native shadcn, use its native installation command instead of inventing a Feature Kit registry entry. Link to an exact existing source where useful.
- Document behavior, API/defaults, keyboard interaction, labelling, errors and relevant RTL/localization considerations. Keep theme-specific styling separate from reusable contracts.

See the full [authoring guide](https://feature-kits.vercel.app/docs/contributing) and [installation guide](https://feature-kits.vercel.app/docs/installation).

## Validation

```sh
pnpm registry:build
pnpm registry:validate
pnpm registry:check
pnpm validate
pnpm build
```

Commit any tracked generated artifacts required by the build. Check affected examples in the browser, including narrow viewports, both themes and keyboard interactions where applicable. Report the checks actually performed; mark unperformed checks explicitly. Never commit secrets, real `.env` files or private customer data.

## Reporting and community

Use the issue templates for reproducible bugs and feature proposals. For vulnerabilities, follow [SECURITY.md](SECURITY.md) instead of opening a public issue. Review the [Code of Conduct](CODE_OF_CONDUCT.md).

By contributing, you agree that your contributions are licensed under the project's [MIT License](LICENSE).
