"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { type FormEvent, type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { NumberField, SelectField } from "./field-bridge";
import {
  getPaginationInfo,
  type PaginationResult,
  type PaginationState,
  pageIndexFromNumber,
  withPageSize,
} from "./pagination.state";

export type PaginationLabels = {
  navigation: string;
  pageSize: string;
  jump: string;
  go: string;
  first: string;
  previous: string;
  next: string;
  last: string;
  invalidPage: (max: number) => string;
  position: (page: number, totalPages: number | undefined) => ReactNode;
  range: (
    range: { start: number; end: number } | undefined,
    total: number | undefined,
  ) => ReactNode;
};

const defaults: PaginationLabels = {
  navigation: "Pagination",
  pageSize: "Rows per page",
  jump: "Go to page",
  go: "Go",
  first: "First page",
  previous: "Previous page",
  next: "Next page",
  last: "Last page",
  invalidPage: (max) => `Enter a whole page number from 1 to ${max}.`,
  position: (page, total) => (total === undefined ? `Page ${page}` : `Page ${page} of ${total}`),
  range: (range, total) =>
    range
      ? total === undefined
        ? `${range.start}–${range.end}`
        : `${range.start}–${range.end} of ${total}`
      : total === 0
        ? "0 results"
        : total === undefined
          ? null
          : `${total} results`,
};

export type PaginationKitProps = {
  state: PaginationState;
  result?: PaginationResult;
  onChange: (next: PaginationState) => void;
  pageSizes?: readonly number[];
  disabled?: boolean;
  showJump?: boolean;
  labels?: Partial<PaginationLabels>;
  className?: string;
};

function PageJump({
  page,
  pageCount,
  disabled,
  labels,
  onJump,
}: {
  page: number;
  pageCount: number;
  disabled?: boolean | undefined;
  labels: PaginationLabels;
  onJump: (pageIndex: number) => void;
}) {
  const [draft, setDraft] = useState<number | null>(Math.min(page, pageCount));
  const [error, setError] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled) return;
    const target = pageIndexFromNumber(draft, pageCount);
    if (target === undefined) {
      setError(true);
      return;
    }
    setError(false);
    onJump(target);
  }
  return (
    <form noValidate className="flex min-w-0 items-start gap-1" onSubmit={submit}>
      <NumberField
        label={labels.jump}
        hideLabel
        className="w-16 min-w-0"
        value={draft}
        disabled={disabled}
        min={1}
        max={pageCount}
        step={1}
        error={error ? labels.invalidPage(pageCount) : undefined}
        onValueChange={(value) => {
          setDraft(value);
          setError(false);
        }}
      />
      <Button type="submit" variant="outline" disabled={disabled}>
        {labels.go}
      </Button>
    </form>
  );
}

/** Controlled navigation. The host owns fetching, cancellation, URL and persistence. */
export function PaginationKit({
  state,
  result,
  onChange,
  pageSizes = [10, 20, 50, 100],
  disabled,
  showJump = false,
  labels,
  className,
}: PaginationKitProps) {
  const copy = { ...defaults, ...labels };
  const info = getPaginationInfo(state, result);
  const page = info.pageCount === 0 ? 0 : state.pageIndex + 1;
  const options = [...new Set([...pageSizes, state.pageSize])]
    .filter((size) => Number.isSafeInteger(size) && size > 0)
    .sort((a, b) => a - b);
  const requestPage = (pageIndex: number) => {
    if (disabled || pageIndex === state.pageIndex) return;
    if (!Number.isSafeInteger(pageIndex) || pageIndex < 0) return;
    if (info.pageCount !== undefined && pageIndex >= info.pageCount && pageIndex !== 0) return;
    if (info.pageCount === undefined && pageIndex > state.pageIndex && !info.canNext) return;
    onChange({ ...state, pageIndex });
  };
  return (
    <nav
      aria-label={copy.navigation}
      data-slot="pagination-kit"
      className={["@container/pagination min-w-0", className].filter(Boolean).join(" ")}
    >
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 px-2 py-1.5 @min-[390px]/pagination:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        <span
          data-slot="pagination-range"
          role="status"
          aria-atomic="true"
          className="col-start-1 row-start-1 min-w-0 text-xs text-muted-foreground"
        >
          {copy.range(info.range, info.totalCount)}
        </span>
        <div
          data-slot="pagination-navigation"
          className="col-span-2 col-start-1 row-start-2 flex min-w-0 flex-wrap items-center justify-center gap-1 @min-[390px]/pagination:col-span-1 @min-[390px]/pagination:col-start-2 @min-[390px]/pagination:row-start-1"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={copy.first}
            disabled={disabled || !info.canPrevious}
            onClick={() => requestPage(0)}
          >
            <ChevronsLeft aria-hidden className="size-4 rtl:rotate-180" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={copy.previous}
            disabled={disabled || !info.canPrevious}
            onClick={() =>
              requestPage(
                Math.min(
                  state.pageIndex - 1,
                  info.pageCount === undefined
                    ? state.pageIndex - 1
                    : Math.max(0, info.pageCount - 1),
                ),
              )
            }
          >
            <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
          </Button>
          <span className="min-w-0 shrink-0 whitespace-nowrap px-1 text-xs tabular-nums text-muted-foreground">
            {copy.position(page, info.pageCount)}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={copy.next}
            disabled={disabled || !info.canNext}
            onClick={() => requestPage(state.pageIndex + 1)}
          >
            <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
          </Button>
          {info.pageCount !== undefined && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={copy.last}
              disabled={disabled || info.pageCount === 0 || state.pageIndex === info.pageCount - 1}
              onClick={() => requestPage(Math.max(0, (info.pageCount ?? 0) - 1))}
            >
              <ChevronsRight aria-hidden className="size-4 rtl:rotate-180" />
            </Button>
          )}
          {showJump && info.canJump && info.pageCount !== undefined && (
            <PageJump
              key={`${state.pageIndex}:${state.pageSize}:${info.pageCount}`}
              page={page}
              pageCount={info.pageCount}
              disabled={disabled}
              labels={copy}
              onJump={requestPage}
            />
          )}
        </div>
        <div
          data-slot="pagination-size"
          className="col-start-2 row-start-1 flex items-center justify-end gap-2 @min-[390px]/pagination:col-start-3"
        >
          <SelectField
            label={copy.pageSize}
            hideLabel
            className="w-16 shrink-0"
            value={String(state.pageSize)}
            options={options.map((size) => ({ value: String(size), label: String(size) }))}
            disabled={disabled}
            onValueChange={(value) => {
              const size = Number(value);
              if (!disabled && options.includes(size) && size !== state.pageSize)
                onChange(withPageSize(state, size));
            }}
          />
        </div>
      </div>
    </nav>
  );
}
