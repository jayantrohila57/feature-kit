"use client";

import { siteSwitcherGroup, siteSwitcherItem } from "@modules/website/catalog";
import { Button } from "@packages/ui/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@packages/ui/components/dropdown-menu";
import { ToggleGroup, ToggleGroupItem } from "@packages/ui/components/toggle-group";
import { cn } from "@packages/ui/lib/utils";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { type PackageManager, packageManagers } from "./install.config";

const storageKey = "feature-kit:package-manager";
const listeners = new Set<() => void>();
let memoryPreference: PackageManager = "pnpm";
let storageUnavailable = false;

function isPackageManager(value: string | null): value is PackageManager {
  return packageManagers.some((option) => option.id === value);
}

function getPreference(): PackageManager {
  if (!storageUnavailable) {
    try {
      const value = window.localStorage.getItem(storageKey);
      return isPackageManager(value) ? value : "pnpm";
    } catch {
      storageUnavailable = true;
    }
  }
  return memoryPreference;
}

function notify() {
  for (const listener of listeners) listener();
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === null) notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

function getServerPreference(): PackageManager {
  return "pnpm";
}

function setPreference(value: PackageManager) {
  memoryPreference = value;
  if (!storageUnavailable) {
    try {
      window.localStorage.setItem(storageKey, value);
    } catch {
      storageUnavailable = true;
    }
  }
  notify();
}

export function useInstallPackageManager() {
  return [
    useSyncExternalStore(subscribe, getPreference, getServerPreference),
    setPreference,
  ] as const;
}

// Local brand SVGs sourced from https://github.com/pheralb/svgl/tree/main/static/library.
// pnpm uses the upstream theme-specific pnpm.svg and pnpm_dark.svg marks.
export function PackageManagerIcon({ manager }: { manager: PackageManager }) {
  const logo = manager === "pnpm" ? "pnpm-light" : manager;
  return (
    <span aria-hidden className="flex size-4 shrink-0 items-center justify-center">
      <Image
        src={`/brands/${logo}.svg`}
        alt=""
        width={16}
        height={16}
        unoptimized
        className={cn("size-4 object-contain", manager === "pnpm" && "dark:hidden")}
      />
      {manager === "pnpm" && (
        <Image
          src="/brands/pnpm-dark.svg"
          alt=""
          width={16}
          height={16}
          unoptimized
          className="hidden size-4 object-contain dark:block"
        />
      )}
    </span>
  );
}

export function ManagerSwitcher({
  manager,
  onChange,
  compact = false,
}: {
  manager: PackageManager;
  onChange: (value: PackageManager) => void;
  compact?: boolean;
}) {
  return (
    <ToggleGroup
      aria-label={compact ? "Package manager for this command" : "Package manager"}
      multiple={false}
      variant="default"
      size="sm"
      spacing={0}
      value={[manager]}
      onValueChange={(next) => {
        const selection = next[0];
        if (selection && isPackageManager(selection)) onChange(selection);
      }}
      className={cn(siteSwitcherGroup, "min-w-0")}
    >
      {packageManagers.map((option) => (
        <ToggleGroupItem
          key={option.id}
          type="button"
          value={option.id}
          aria-label={option.label}
          title={option.label}
          className={cn(siteSwitcherItem, "gap-1 px-1.5 text-xs")}
        >
          <PackageManagerIcon manager={option.id} />
          {manager === option.id && (
            <span className="min-w-8 font-mono text-[11px] leading-none">{option.label}</span>
          )}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

/** Compact contextual chooser, using the same site-wide manager preference. */
export function PackageManagerMenu({
  manager,
  onChange,
}: {
  manager: PackageManager;
  onChange: (value: PackageManager) => void;
}) {
  const label = packageManagers.find((option) => option.id === manager)?.label ?? "pnpm";
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Package manager: ${label}`}
            title={`Package manager: ${label}`}
            className="size-8 shrink-0"
          />
        }
      >
        <PackageManagerIcon manager={manager} />
      </DropdownMenuTrigger>
      <DropdownMenuContent layered align="end" className="w-36 min-w-32 max-w-[calc(100vw-1rem)]">
        <DropdownMenuRadioGroup
          aria-label="Package manager"
          value={manager}
          onValueChange={(value) => {
            if (isPackageManager(value)) onChange(value);
          }}
        >
          {packageManagers.map((option) => (
            <DropdownMenuRadioItem key={option.id} value={option.id} className="min-h-10">
              <PackageManagerIcon manager={option.id} />
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
