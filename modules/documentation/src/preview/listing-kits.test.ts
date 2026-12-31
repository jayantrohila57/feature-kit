import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { useServerListing } from "../../../../features/listing-kit/src/listing-state.ts";
import {
  clampPageIndex,
  getPaginationInfo,
  toOffsetLimit,
  withPageSize,
} from "../../../../features/pagination-kit/src/pagination.state.ts";
import { getListScrollEdges } from "../../../../features/shell-kit/src/shell-list.state.ts";

test("scroll fades reflect actual overflow and overscroll", () => {
  assert.deepEqual(getListScrollEdges(0, 100, 100), { top: false, bottom: false });
  assert.deepEqual(getListScrollEdges(-10, 200, 100), { top: false, bottom: true });
  assert.deepEqual(getListScrollEdges(50, 200, 100), { top: true, bottom: true });
  assert.deepEqual(getListScrollEdges(120, 200, 100), { top: true, bottom: false });
});

test("pagination uses real server metadata and resets page size atomically", () => {
  const state = { pageIndex: 2, pageSize: 10 };
  assert.deepEqual(toOffsetLimit(state), { offset: 20, limit: 10 });
  assert.deepEqual(withPageSize(state, 25), { pageIndex: 0, pageSize: 25 });
  assert.deepEqual(clampPageIndex(state, 11), { pageIndex: 1, pageSize: 10 });
  const unknown = getPaginationInfo(state, { itemCount: 3, hasNextPage: true });
  assert.equal(unknown.totalCount, undefined);
  assert.equal(unknown.pageCount, undefined);
  assert.deepEqual(unknown.range, { start: 21, end: 23 });
  assert.equal(unknown.canNext, true);
  assert.equal(getPaginationInfo(state, { itemCount: 3 }).canNext, false);
  assert.equal(
    getPaginationInfo({ pageIndex: 0, pageSize: 10 }, { itemCount: 0, totalCount: 0 }).canNext,
    false,
  );
});

function ListingFixture({
  onChange,
}: {
  onChange: (next: { pageIndex: number; pageSize: number }) => void;
}) {
  const data = [
    { id: "second", name: "B" },
    { id: "first", name: "A" },
  ];
  const table = useServerListing({
    data,
    columns: [{ accessorKey: "name" }],
    getRowId: (row) => row.id,
    total: 42,
    pagination: { state: { pageIndex: 2, pageSize: 10 }, onChange },
  });
  assert.equal(table.options.manualPagination, true);
  assert.equal(table.options.manualFiltering, true);
  assert.equal(table.options.manualSorting, true);
  assert.equal(table.getColumn("name")?.getCanSort(), false);
  assert.equal(table.getColumn("name")?.getCanFilter(), false);
  assert.equal(table.getRowModel().rows[0]?.getCanSelect(), false);
  assert.deepEqual(
    table.getRowModel().rows.map((row) => row.id),
    ["second", "first"],
  );
  assert.equal(table.getPageCount(), 5);
  table.setPageSize(25);
  return createElement("span");
}
test("TanStack adapter keeps server rows and disables unsupported controls", () => {
  let next: { pageIndex: number; pageSize: number } | undefined;
  renderToStaticMarkup(
    createElement(ListingFixture, {
      onChange: (state) => {
        next = state;
      },
    }),
  );
  assert.deepEqual(next, { pageIndex: 0, pageSize: 25 });
});
