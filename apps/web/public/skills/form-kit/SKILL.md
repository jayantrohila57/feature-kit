---

name: form-kit
description: Compose Feature Kit forms for React or Next.js using schema validation, controlled fields, dependent options, dynamic arrays, multi-step workflows, and submission or recovery states. Use for implementing and verifying form behavior, not business authorization or API infrastructure.
---

# Form Kit implementation

Read the [Form Kit introduction](https://feature-kits.vercel.app/api/docs/markdown/kits/form-kit), [core concepts](https://feature-kits.vercel.app/api/docs/markdown/kits/form-kit/concepts) and [API reference](https://feature-kits.vercel.app/api/docs/markdown/kits/form-kit/api). Find the closest original example through [llms.txt](https://feature-kits.vercel.app/llms.txt). Read the corresponding [reference example source](https://feature-kits.vercel.app/examples/index.json) when needed. Use the [Feature Kit skill](https://feature-kits.vercel.app/skills/feature-kit/SKILL.md) for installation and the [Field Kit skill](https://feature-kits.vercel.app/skills/field-kit/SKILL.md) when composing independently installed fields.

Use the base Form Kit lifecycle by itself with native or controlled inputs. Install configuration or layout plugins separately only when needed. Compose existing Field Kit control plugins through the Controller instead of adding a second form-specific copy of a control. Respect the registry dependency graph and separate workspace prerequisites when using independent feature packages.

Choose the smallest appropriate form pattern:

- A normal create/edit form: typed Zod input and output, concrete defaults, one Form Kit owner. Do not duplicate React Hook Form state. Edit forms retain dirty values and explicitly accept new server defaults after save or user-approved reload.
- Conditional or API-dependent fields: watch only required paths, clear or unregister obsolete values, model the active branch in the schema, and ignore superseded requests. Represent loading, failure, empty results and retry.
- Dynamic collections: use the form's field array with stable row IDs and typed paths. Constrain length, validate each row and any cross-row uniqueness, preserve data on insert/remove, and focus useful errors.
- Multi-step forms: validate only active step fields before advancing; preserve values on Back; prevent accidental final submission; validate the entire schema before the actual mutation.
- Async validation and submission: distinguish field and root errors, keep values after rejection, prevent duplicate submission, and map only safe error messages. The application owns its backend, permissions, idempotency, concurrency, persistence and retry policy.

Use a native input register binding or Controller for a controlled field, not both. For Field Kit pass the current value, name, onValueChange, onBlur, ref and field error. Disable conflicting actions while pending. Do not treat a hidden DOM control as proof its value was removed from the parsed payload.

Adapt the documented example to the actual project instead of copying irrelevant demo data or mock APIs. Validate on the trusted server boundary before mutations. Verify invalid input, focus, success, failure, retry, reset, and relevant keyboard flow. Do not add persistence, uploads, dialogs, external APIs or other subsystems without a user need.
