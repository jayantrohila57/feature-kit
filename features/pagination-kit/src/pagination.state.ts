/** Server pagination, zero-based page index. A total is optional, never inferred from a page. */
export type PaginationState = {
  readonly pageIndex: number;
  readonly pageSize: number;
};

export type PaginationResult = {
  readonly totalCount?: number | undefined;
  readonly itemCount?: number | undefined;
  /** Required for Next when the server does not report a total. */
  readonly hasNextPage?: boolean | undefined;
};

export function toOffsetLimit({ pageIndex, pageSize }: PaginationState) {
  if (
    !Number.isSafeInteger(pageIndex) ||
    pageIndex < 0 ||
    !Number.isSafeInteger(pageSize) ||
    pageSize < 1
  ) {
    throw new RangeError(
      "Pagination requires a non-negative integer page index and positive integer page size.",
    );
  }
  const offset = pageIndex * pageSize;
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(offset + pageSize))
    throw new RangeError("Pagination offset is too large.");
  return { offset, limit: pageSize };
}

function countOrUndefined(value: number | undefined): number | undefined {
  if (value === undefined) return undefined;
  if (!Number.isSafeInteger(value) || value < 0)
    throw new RangeError("Pagination counts must be non-negative integers.");
  return value;
}

export function getPaginationInfo(state: PaginationState, result: PaginationResult = {}) {
  const { offset, limit } = toOffsetLimit(state);
  const count = countOrUndefined(result.totalCount);
  const returnedCount = countOrUndefined(result.itemCount);
  const pageCount = count === undefined ? undefined : Math.ceil(count / limit);
  const remaining = count === undefined ? limit : Math.min(limit, Math.max(0, count - offset));
  const visibleCount =
    returnedCount === undefined
      ? count === undefined
        ? undefined
        : remaining
      : Math.min(returnedCount, remaining);
  const range =
    visibleCount === undefined || visibleCount === 0
      ? undefined
      : { start: offset + 1, end: Math.min(Number.MAX_SAFE_INTEGER, offset + visibleCount) };
  return {
    offset,
    limit,
    totalCount: count,
    pageCount,
    range,
    canPrevious: state.pageIndex > 0,
    canNext:
      pageCount === undefined
        ? result.hasNextPage === true &&
          state.pageIndex + 1 < Math.floor(Number.MAX_SAFE_INTEGER / limit)
        : state.pageIndex + 1 < pageCount,
    canJump: pageCount !== undefined && pageCount > 0,
  };
}

/** Call when a host intentionally reconciles a changed total (e.g. after deletion). */
export function clampPageIndex(state: PaginationState, totalCount: number): PaginationState {
  const { pageCount } = getPaginationInfo(state, { totalCount });
  return { ...state, pageIndex: Math.min(state.pageIndex, Math.max(0, (pageCount ?? 0) - 1)) };
}

/** Resizing always resets offset, in the same controlled state update. */
export function withPageSize(state: PaginationState, pageSize: number): PaginationState {
  const next = { pageIndex: 0, pageSize };
  toOffsetLimit(next);
  return state.pageSize === pageSize ? state : next;
}

export function pageIndexFromNumber(pageNumber: number | null, pageCount: number) {
  if (
    pageNumber === null ||
    !Number.isSafeInteger(pageNumber) ||
    !Number.isSafeInteger(pageCount) ||
    pageNumber < 1 ||
    pageNumber > pageCount
  )
    return undefined;
  return pageNumber - 1;
}
