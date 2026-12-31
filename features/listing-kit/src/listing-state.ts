"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  getCoreRowModel,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Updater,
  useReactTable,
  type VisibilityState,
} from "@tanstack/react-table";

const applyUpdater = <T>(updater: Updater<T>, previous: T): T =>
  typeof updater === "function" ? (updater as (value: T) => T)(previous) : updater;

type Controlled<T> = { state: T; onChange: (next: T) => void };
export type ListingOptions<T> = {
  data: T[];
  columns: ColumnDef<T>[];
  getRowId: (row: T) => string;
  /** Undefined means unknown; never misreport zero while loading. */
  total?: number;
  pagination: Controlled<PaginationState>;
  filters?: Controlled<ColumnFiltersState>;
  sorting?: Controlled<SortingState>;
  selection?: Controlled<RowSelectionState>;
  visibility?: Controlled<VisibilityState>;
};

/** Server data belongs to the caller. This adapter never filters, sorts, paginates, or fetches it again.
 * Optional controls must be backed by an actual route contract. */
export function useServerListing<T>({
  data,
  columns,
  getRowId,
  total,
  pagination,
  filters,
  sorting,
  selection,
  visibility,
}: ListingOptions<T>) {
  return useReactTable({
    data,
    columns,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
    manualSorting: true,
    autoResetPageIndex: false,
    ...(total === undefined ? { pageCount: -1 } : { rowCount: total }),
    enableSorting: Boolean(sorting),
    enableColumnFilters: Boolean(filters),
    enableRowSelection: Boolean(selection),
    enableHiding: Boolean(visibility),
    state: {
      pagination: pagination.state,
      ...(filters ? { columnFilters: filters.state } : {}),
      ...(sorting ? { sorting: sorting.state } : {}),
      ...(selection ? { rowSelection: selection.state } : {}),
      ...(visibility ? { columnVisibility: visibility.state } : {}),
    },
    onPaginationChange: (updater) => {
      const next = applyUpdater(updater, pagination.state);
      pagination.onChange(
        next.pageSize === pagination.state.pageSize ? next : { ...next, pageIndex: 0 },
      );
    },
    ...(filters
      ? {
          onColumnFiltersChange: (updater: Updater<ColumnFiltersState>) =>
            filters.onChange(applyUpdater(updater, filters.state)),
        }
      : {}),
    ...(sorting
      ? {
          onSortingChange: (updater: Updater<SortingState>) =>
            sorting.onChange(applyUpdater(updater, sorting.state)),
        }
      : {}),
    ...(selection
      ? {
          onRowSelectionChange: (updater: Updater<RowSelectionState>) =>
            selection.onChange(applyUpdater(updater, selection.state)),
        }
      : {}),
    ...(visibility
      ? {
          onColumnVisibilityChange: (updater: Updater<VisibilityState>) =>
            visibility.onChange(applyUpdater(updater, visibility.state)),
        }
      : {}),
  });
}
