"use client";

import { ListFilter, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import {
  FieldKit,
  type FieldKitLocalizationOptions,
  SelectField,
  TextField,
  type TextFieldProps,
  useFieldKit,
} from "./field-bridge";

export type FilterKitToolbarProps = {
  label: string;
  children: ReactNode;
  actions?: ReactNode;
  filter?: ReactNode;
  active?: ReactNode;
  onReset?: () => void;
  resetLabel?: string;
  resetDisabled?: boolean;
  className?: string;
  localization?: FieldKitLocalizationOptions;
};

/** Native focus order with no toolbar-role arrow-key trap. Host controls filter values and queries. */
export function FilterToolbar({
  label,
  children,
  actions,
  filter,
  active,
  onReset,
  resetLabel = "Reset filters",
  resetDisabled,
  className,
  localization,
}: FilterKitToolbarProps) {
  return (
    <fieldset
      data-slot="filter-kit-toolbar"
      className={[
        "flex min-w-0 flex-wrap items-end gap-2 border-0 p-0 [&_[data-slot=button]]:h-7 [&_[data-slot=input]]:h-7 [&_[data-slot=select-trigger]]:h-7",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <legend className="sr-only">{label}</legend>
      <FieldKit
        localization={localization}
        className="min-w-0 flex-1 flex-row flex-wrap items-end gap-2 [&>[data-slot=field]]:w-auto [&>[data-slot=field]]:min-w-0"
      >
        {children}
      </FieldKit>
      {filter && <div className="shrink-0">{filter}</div>}
      {(onReset || actions) && (
        <div className="ms-auto flex shrink-0 flex-wrap items-center gap-1">
          {onReset && (
            <Button type="button" variant="ghost" disabled={resetDisabled} onClick={onReset}>
              {resetLabel}
            </Button>
          )}
          {actions}
        </div>
      )}
      {active && <div className="w-full min-w-0">{active}</div>}
    </fieldset>
  );
}

/** Mirrors Field Kit state instead of creating another binding or validation layer. */
export const useFilterKit = useFieldKit;

/** Search changes only the native input type; value and accessibility remain Field Kit-owned. */
export function FilterSearch(props: Omit<TextFieldProps, "type">) {
  return <TextField {...props} type="search" />;
}

/** Toolbar shows one compact control; domain filters remain caller-owned drafts. */
export function FilterPopover({
  label,
  open,
  onOpenChange,
  activeCount = 0,
  children,
}: {
  label: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeCount?: number;
  children: ReactNode;
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="default"
            className="h-7 gap-1.5 px-2 text-xs sm:h-7"
            aria-label={label}
            title={label}
          >
            <ListFilter aria-hidden className="size-4" />
            <span className="hidden sm:inline">{label}</span>
            {activeCount > 0 && (
              <span className="text-xs tabular-nums text-muted-foreground">{activeCount}</span>
            )}
          </Button>
        }
      />
      <PopoverContent
        align="start"
        className="w-[min(19rem,calc(100vw-1rem))] [&_[data-slot=popover-viewport]]:p-3 [&_[data-slot=button]]:h-7 [&_[data-slot=input-control]]:h-7 [&_[data-slot=input]]:h-full [&_[data-slot=input]]:text-xs"
      >
        <PopoverTitle className="mb-3 text-sm">{label}</PopoverTitle>
        {children}
      </PopoverContent>
    </Popover>
  );
}
export type ActiveFilter = {
  id: string;
  label: string;
  value: string;
  removeLabel: string;
  onRemove: () => void;
  operator?: string;
  onEdit?: () => void;
  editLabel?: string;
};
export function ActiveFilters({
  items,
  label,
  clearLabel,
  onClear,
}: {
  items: readonly ActiveFilter[];
  label: string;
  clearLabel?: string;
  onClear?: () => void;
}) {
  if (!items.length) return null;
  return (
    <fieldset
      data-slot="filter-kit-active"
      className="mt-2 flex min-w-0 flex-wrap items-center gap-1.5 border-0 p-0"
    >
      <legend className="sr-only">{label}</legend>
      {items.map((item) => {
        const copy = (
          <span key={item.id} className="min-w-0 break-all">
            <span className="font-medium">{item.label}</span> {item.operator ?? ":"} {item.value}
          </span>
        );
        return item.onEdit ? (
          <span
            key={item.id}
            className="inline-flex min-h-7 max-w-full min-w-0 items-center gap-1 rounded-md bg-accent/70 px-1.5 text-xs sm:min-h-6"
          >
            <button
              type="button"
              onClick={item.onEdit}
              aria-label={item.editLabel ?? `${item.label}: ${item.value}`}
              className="min-w-0 py-1 text-start hover:underline focus-visible:ring-2 focus-visible:ring-ring"
            >
              {copy}
            </button>
            <button
              type="button"
              onClick={item.onRemove}
              aria-label={item.removeLabel}
              className="grid size-6 shrink-0 place-items-center rounded hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden className="size-3" />
            </button>
          </span>
        ) : (
          <button
            type="button"
            key={item.id}
            onClick={item.onRemove}
            aria-label={item.removeLabel}
            className="inline-flex min-h-7 max-w-full min-w-0 items-center gap-1.5 rounded-md bg-accent/70 px-2 py-1 text-xs focus-visible:ring-2 focus-visible:ring-ring sm:min-h-6"
          >
            {copy}
            <X aria-hidden className="size-3 shrink-0" />
          </button>
        );
      })}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          className="min-h-7 px-1.5 text-xs text-muted-foreground hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring sm:min-h-6"
        >
          {clearLabel ?? "Clear filters"}
        </button>
      )}
    </fieldset>
  );
}

/** Existing plugins are reused, not cloned. Other Field Kit plugins can be children. */
export const FilterKit = Object.freeze({
  Toolbar: FilterToolbar,
  Search: FilterSearch,
  Select: SelectField,
  Popover: FilterPopover,
  Active: ActiveFilters,
});
