"use client";

import { useSyncExternalStore } from "react";

const storageKey = "feature-kit:code-wrap";
const listeners = new Set<() => void>();
let memoryPreference: boolean | null = null;
let storageUnavailable = false;

function getPreference(): boolean | null {
  if (!storageUnavailable) {
    try {
      const value = window.localStorage.getItem(storageKey);
      return value === "true" ? true : value === "false" ? false : null;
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

function getServerPreference(): null {
  return null;
}

export function setCodeWrapPreference(value: boolean) {
  memoryPreference = value;
  if (!storageUnavailable) {
    try {
      window.localStorage.setItem(storageKey, String(value));
    } catch {
      storageUnavailable = true;
    }
  }
  notify();
}

export function useCodeWrapPreference(defaultWrap: boolean) {
  const preference = useSyncExternalStore(subscribe, getPreference, getServerPreference);
  const wrap = preference ?? defaultWrap;
  return [wrap, () => setCodeWrapPreference(!wrap)] as const;
}
