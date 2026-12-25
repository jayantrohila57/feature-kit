---

name: field-kit
description: Select and compose Feature Kit's independent typed field controls for filters, small editors, settings, and forms. Use when implementing field states, option selection, value handling, or adaptive field groups; do not add product-specific workflows.
---

# Field Kit implementation

Read [Field Kit introduction](https://feature-kits.vercel.app/api/docs/markdown/kits/field-kit), [common field contracts](https://feature-kits.vercel.app/api/docs/markdown/kits/field-kit/concepts), and the relevant field page from [llms.txt](https://feature-kits.vercel.app/llms.txt). Read [interactive example source](https://feature-kits.vercel.app/examples/index.json) when a preview needs its complete implementation. Look up actual available entries in the [registry](https://feature-kits.vercel.app/r/registry.json); do not invent field names. For installation, follow the [Feature Kit skill](https://feature-kits.vercel.app/skills/feature-kit/SKILL.md) and existing project configuration.

- Field Kit owns generic controls as independently installable plugins. Install only selected field plugins plus their declared core/UI dependencies; full Field Kit bundles its field plugins, and the configuration plugin is separate. These controls work independently in small editors, filters, forms and future Table/Filter/Listing features without requiring a form provider. Reuse rather than duplicating controls in consuming feature packages.
- Choose a value contract first: string, nullable number or date, boolean, nullable stable identifier, or array of stable identifiers. Read the actual field-specific API before using a composite interval or formatted input.
- Choose either controlled value/onValueChange or an initial uncontrolled default. Do not switch ownership mid-lifecycle or treat defaultValue changes as a reset. FieldKit can group independent fields without requiring a form provider.
- Compose existing UI primitives and keep the user's design tokens. Prefer variants of one component over duplicate controls.
- Pass accessible labels, errors and descriptions, required/disabled/read-only/loading/hidden state as appropriate. Keep the field's keyboard interaction, focus ref and clear behavior intact.
- Keep fetches, option filtering, permissions, retry, debounce, and invalidated selections in the caller. For dependency changes, explicitly preserve, clear, or unregister affected values; ignore stale asynchronous results.
- Native date/time values are local strings unless domain code explicitly performs timezone conversion. Decimal draft strings must preserve intermediate edits and leading zeroes; use exact validation and conversion at the domain boundary.

Exercise empty, filled, invalid, disabled/read-only and loading behavior where relevant; handle dynamic options and narrow screens. If used in Form Kit, forward name, value, onValueChange, onBlur, ref and fieldState.error through the controller. Never add unrelated upload, dialog, map or storage infrastructure to implement a field.
