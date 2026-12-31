# Listing Kit source integration

Listing is a presentation shell with an optional headless TanStack Table adapter, not a query client. Compose it with Filter Kit and Pagination Kit independently; use a table, list, cards, or another host renderer unchanged.

```tsx
import { FilterKit, useFilterKit } from "@features/filter-kit";
import { ListingKit } from "@features/listing-kit";
import { PaginationKit, toOffsetLimit } from "@features/pagination-kit";
```

- Host owns one query state: actual server-supported filters, `pageIndex` (zero-based), `pageSize`. Reset `pageIndex` to `0` when a filter or page size changes. Bind controls with `useFilterKit({ values, onValuesChange })`; Field Kit renders the actual input and handles field accessibility.
- `FilterKit.Toolbar` accepts `label`, field children, optional `onReset`, `resetLabel`, `resetDisabled`, `actions` and localization. `FilterKit.Search` renders the existing Text Field as a search input. `FilterKit.Select` is the actual Select Field. Put other Field Kit plugins inside the same toolbar when the server supports them. Do not label or render unsupported filters.
- Supply `toOffsetLimit(state)` to the server, not a client-side slice of one fetched page. `PaginationKit` consumes the resolved `itemCount`, optional `totalCount`, and explicit `hasNextPage`. When total is unavailable, page jump/last-page are not shown and next is only enabled if the server says more exist. Do not synthesize a total. If the endpoint exposes only offset/limit, request one extra row within the server's validated maximum, process `hasNextPage`, then render the requested number. If the endpoint cannot return an extra row, add a server pagination metadata contract rather than guessing.
- On deletion or changed totals, the host may use `clampPageIndex(state, totalCount)` to fetch the last valid page. Keep error distinct from empty, and do not report previous-page results as belonging to the new query during refresh. The host owns cancellation, response-order safety, URL, persistence, and server-side authorization.
- `ListingKit.status` is a discriminated union (`ready`, `loading`, `empty`, `error`). Provide a skeleton placeholder or keep explicitly identified previous content during loading; empty/error messages and retries are host supplied. Disable pagination while a request is pending. The jump form has native keyboard submission; do not nest Listing Kit inside a separate HTML form.

## Packaging status

The single-app and monorepo registry variants use layout-specific Field Kit import bridges. Single-app installs include the required Field Kit plugins; workspace installs explicitly declare the separately installed Field Kit exports as prerequisites. The three kits remain independently installable. Do not duplicate inputs when moving code between the registry repository and a consumer.

- `useServerListing` is the controlled, server-mode TanStack adapter. The host owns server results and rendering. Compose the optional `ShellKit.List` slots for full-height layouts.
