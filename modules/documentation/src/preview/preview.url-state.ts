"use client";

import { useSyncExternalStore } from "react";
import type { PackageManager } from "../install/install.config";
import type { ConsumerAlias } from "./preview.consumer-code";

export type PreviewUrlState = {
  view?: "preview" | "code" | "agent-prompt";
  file?: string;
  target?: ConsumerAlias;
  manager?: PackageManager;
  device?: 375 | 768 | 1280;
  locale?: "en-US" | "ur-PK";
  theme?: "site" | "light" | "dark";
  wrap?: boolean;
  expanded?: boolean;
};
export type PreviewUrlPatch = { [K in keyof PreviewUrlState]?: PreviewUrlState[K] | undefined };
export type PreviewUrlWriteOptions = {
  /** Effective current values for a reproducible URL when first claiming this example. */
  snapshot?: PreviewUrlState;
  history?: "push" | "replace";
};

const scopeKey = "example";
const keys = {
  view: "pv-view",
  file: "pv-file",
  target: "pv-target",
  manager: "pv-manager",
  device: "pv-device",
  locale: "pv-locale",
  theme: "pv-theme",
  wrap: "pv-wrap",
  expanded: "pv-expanded",
} as const satisfies Record<keyof PreviewUrlState, string>;
const validExampleId = /^p-[a-z0-9]+$/;
const validFileId = /^[a-z0-9][a-z0-9-]*:[A-Za-z0-9_./-]+$/;
const eventName = "feature-kit:preview-query";

function one(params: URLSearchParams, key: string) {
  const values = params.getAll(key);
  return values.length === 1 ? values[0] : undefined;
}

function member<T extends string>(value: string | undefined, values: readonly T[]): T | undefined {
  return values.find((candidate) => candidate === value);
}

function fileCandidate(value: string | undefined): string | undefined {
  if (value === "example") return value;
  if (!value || value.length > 512 || !validFileId.test(value)) return undefined;
  const path = value.slice(value.indexOf(":") + 1);
  if (
    path.startsWith("/") ||
    path.split("/").some((part) => !part || part === "." || part === "..")
  )
    return undefined;
  return value;
}

function booleanValue(value: string | undefined) {
  return value === "1" ? true : value === "0" ? false : undefined;
}

/** Only an exact, uniquely identified authored preview can consume its URL state. */
export function parsePreviewUrlState(
  params: URLSearchParams,
  exampleId: string,
  validFiles?: readonly string[],
): PreviewUrlState {
  if (!validExampleId.test(exampleId) || one(params, scopeKey) !== exampleId) return {};
  const view = member(one(params, keys.view), ["preview", "code", "agent-prompt"] as const);
  const candidate = fileCandidate(one(params, keys.file));
  const file = candidate && (!validFiles || validFiles.includes(candidate)) ? candidate : undefined;
  const target = member(one(params, keys.target), ["root", "source", "workspace"] as const);
  const manager = member(one(params, keys.manager), ["pnpm", "npm", "yarn", "bun"] as const);
  const deviceValue = member(one(params, keys.device), ["375", "768", "1280"] as const);
  const device = deviceValue
    ? ({ "375": 375, "768": 768, "1280": 1280 } as const)[deviceValue]
    : undefined;
  const locale = member(one(params, keys.locale), ["en-US", "ur-PK"] as const);
  const theme = member(one(params, keys.theme), ["site", "light", "dark"] as const);
  const wrap = booleanValue(one(params, keys.wrap));
  const expanded = booleanValue(one(params, keys.expanded));
  return {
    ...(view ? { view } : {}),
    ...(file ? { file } : {}),
    ...(target ? { target } : {}),
    ...(manager ? { manager } : {}),
    ...(device ? { device } : {}),
    ...(locale ? { locale } : {}),
    ...(theme ? { theme } : {}),
    ...(wrap !== undefined ? { wrap } : {}),
    ...(expanded !== undefined ? { expanded } : {}),
  };
}

/** Select only exact published/existing file IDs; never fetch from raw URL strings. */
export function resolvePreviewQueryFile(file: string | undefined, validFiles: readonly string[]) {
  return file && fileCandidate(file) && validFiles.includes(file) ? file : "example";
}

function serializeState(params: URLSearchParams, state: PreviewUrlPatch) {
  for (const key of Object.keys(keys) as (keyof PreviewUrlState)[]) {
    params.delete(keys[key]);
    const value = state[key];
    if (value === undefined) continue;
    params.set(keys[key], typeof value === "boolean" ? (value ? "1" : "0") : String(value));
  }
}

/** Pure URL writer: a different example never inherits the previous one's settings. */
export function writePreviewUrlState(
  current: URL,
  exampleId: string,
  patch: PreviewUrlPatch,
  snapshot: PreviewUrlState = {},
): URL {
  const next = new URL(current.href);
  if (!validExampleId.test(exampleId)) return next;
  const previous = parsePreviewUrlState(current.searchParams, exampleId);
  next.searchParams.set(scopeKey, exampleId);
  // Serialize and parse once more: even an unexpected runtime input must follow
  // the same allowlist as an externally shared link.
  serializeState(next.searchParams, { ...snapshot, ...previous, ...patch });
  const validated = parsePreviewUrlState(next.searchParams, exampleId);
  serializeState(next.searchParams, validated);
  return next;
}

/** Preserve the documentation route/hash and unrelated query values in a separate tab. */
export function createStandalonePreviewHref(
  current: URL,
  exampleId: string,
  snapshot: PreviewUrlState = {},
) {
  if (!validExampleId.test(exampleId)) return `${current.pathname}${current.search}${current.hash}`;
  const next = writePreviewUrlState(current, exampleId, { expanded: undefined }, snapshot);
  next.searchParams.set("preview", exampleId);
  return `${next.pathname}${next.search}${next.hash}`;
}

const subscribers = new Set<() => void>();
let historyVersion = 0;
function onPopState() {
  historyVersion += 1;
  notify();
}
function notify() {
  for (const listener of subscribers) listener();
}
function subscribe(listener: () => void) {
  subscribers.add(listener);
  if (subscribers.size === 1) {
    window.addEventListener("popstate", onPopState);
    window.addEventListener("hashchange", notify);
    window.addEventListener(eventName, notify);
  }
  return () => {
    subscribers.delete(listener);
    if (subscribers.size === 0) {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("hashchange", notify);
      window.removeEventListener(eventName, notify);
    }
  };
}

function readLocation() {
  return typeof window === "undefined"
    ? "0\n"
    : `${historyVersion}\n${window.location.pathname}${window.location.search}${window.location.hash}`;
}
function readServerLocation() {
  return "0\n";
}

/** Notify URL consumers after an independently authorized history/hash update. */
export function notifyPreviewUrlChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(eventName));
}

/**
 * SSR keeps the authored default; hydration reads the exact current URL. The
 * native History API never scrolls, changes route, or stores submitted values.
 */
export function usePreviewUrlState(exampleId: string, pathname: string) {
  const snapshot = useSyncExternalStore(subscribe, readLocation, readServerLocation);
  const separator = snapshot.indexOf("\n");
  const navigationVersion = Number(snapshot.slice(0, separator));
  const location = snapshot.slice(separator + 1);
  const current = new URL(location || "?", "https://preview.invalid/");
  const routeMatches = current.pathname === pathname;
  const active =
    routeMatches &&
    validExampleId.test(exampleId) &&
    one(current.searchParams, scopeKey) === exampleId;
  const state = active ? parsePreviewUrlState(current.searchParams, exampleId) : {};
  return {
    active,
    state,
    navigationVersion,
    readFile: (validFiles: readonly string[]) => resolvePreviewQueryFile(state.file, validFiles),
    setQueryState: (patch: PreviewUrlPatch, options: PreviewUrlWriteOptions = {}) => {
      if (typeof window === "undefined") return;
      const before = new URL(window.location.href);
      if (before.pathname !== pathname) return;
      const next = writePreviewUrlState(before, exampleId, patch, options.snapshot);
      if (before.href === next.href) return;
      const href = `${next.pathname}${next.search}${next.hash}`;
      if (options.history === "replace")
        window.history.replaceState(window.history.state, "", href);
      else window.history.pushState(window.history.state, "", href);
      notifyPreviewUrlChange();
    },
    standaloneHref: (pathname: string, snapshot: PreviewUrlState = {}) =>
      createStandalonePreviewHref(
        new URL(
          `${pathname}${routeMatches ? `${current.search}${current.hash}` : ""}`,
          "https://preview.invalid/",
        ),
        exampleId,
        snapshot,
      ),
  };
}
