"use client";

import { FilterKit } from "@features/filter-kit";
import { useServerListing } from "@features/listing-kit";
import { PaginationKit, toOffsetLimit } from "@features/pagination-kit";
import { ShellKit } from "@features/shell-kit";
import { useState } from "react";
import { DocsPreview } from "./preview.panel";

// Clearly labeled fixture, not an actual server request or customer data.
const documents = Array.from({ length: 24 }, (_, index) => ({
  id: String(index + 1),
  title: `Document ${index + 1}`,
  status: index % 3 === 0 ? "Draft" : "Ready",
}));
const columns = [{ accessorKey: "title" }, { accessorKey: "status" }];
const statuses = ["All", "Ready", "Draft"].map((value) => ({ value, label: value }));
const example = `<ShellKit.List.Root aria-label="Documents">
  <ShellKit.List.Toolbar>{toolbar}</ShellKit.List.Toolbar>
  <ShellKit.List.Content>{rows}</ShellKit.List.Content>
  <ShellKit.List.Footer>{pagination}</ShellKit.List.Footer>
</ShellKit.List.Root>`;

export function ListingKitsPreview() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState({ pageIndex: 0, pageSize: 5 });
  const resetPage = () => setPage((previous) => ({ ...previous, pageIndex: 0 }));
  const changeStatus = (next: string) => {
    setStatus(next);
    resetPage();
  };
  const filtered = documents.filter(
    (row) =>
      row.title.toLowerCase().includes(search.trim().toLowerCase()) &&
      (status === "All" || row.status === status),
  );
  const { offset, limit } = toOffsetLimit(page);
  const rows = filtered.slice(offset, offset + limit);
  const table = useServerListing({
    data: rows,
    columns,
    getRowId: (row) => row.id,
    total: filtered.length,
    pagination: { state: page, onChange: setPage },
  });
  return (
    <DocsPreview
      title="Full-height listing · sample data"
      code={example}
      filename="listing.tsx"
      registryItems={["shell-kit", "filter-kit", "listing-kit", "pagination-kit"]}
      consumerAliases
    >
      <div className="flex h-72 min-h-0 min-w-0 flex-col p-2">
        <ShellKit.List.Root aria-label="Sample documents">
          <ShellKit.List.Toolbar className="p-2">
            <FilterKit.Toolbar
              label="Document filters"
              filter={
                <FilterKit.Popover
                  label="Status"
                  open={open}
                  onOpenChange={setOpen}
                  activeCount={status === "All" ? 0 : 1}
                >
                  <FilterKit.Select
                    label="Status"
                    options={statuses}
                    value={status}
                    onValueChange={(value) => {
                      if (value) {
                        changeStatus(value);
                        setOpen(false);
                      }
                    }}
                  />
                </FilterKit.Popover>
              }
              active={
                status === "All" ? undefined : (
                  <FilterKit.Active
                    label="Applied filters"
                    items={[
                      {
                        id: "status",
                        label: "Status",
                        value: status,
                        onEdit: () => setOpen(true),
                        onRemove: () => changeStatus("All"),
                        editLabel: "Edit status filter",
                        removeLabel: "Remove status filter",
                      },
                    ]}
                  />
                )
              }
            >
              <FilterKit.Search
                label="Search documents"
                hideLabel
                placeholder="Search documents"
                value={search}
                onValueChange={(value) => {
                  setSearch(value);
                  resetPage();
                }}
              />
            </FilterKit.Toolbar>
          </ShellKit.List.Toolbar>
          <ShellKit.List.Content>
            {rows.length === 0 ? (
              <p role="status" className="p-3 text-xs text-muted-foreground">
                No matching documents.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {table.getRowModel().rows.map((row) => (
                  <li
                    key={row.id}
                    className="flex min-w-0 items-center justify-between gap-2 px-3 py-2.5 text-xs"
                  >
                    <span className="truncate font-medium">{row.original.title}</span>
                    <span className="text-muted-foreground">{row.original.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </ShellKit.List.Content>
          <ShellKit.List.Footer>
            <PaginationKit
              state={page}
              result={{ totalCount: filtered.length, itemCount: rows.length }}
              onChange={setPage}
              pageSizes={[5, 10, 20]}
            />
          </ShellKit.List.Footer>
        </ShellKit.List.Root>
      </div>
    </DocsPreview>
  );
}
