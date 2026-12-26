"use client";

import { Button } from "@packages/ui/components/button";
import { Moon, Sun } from "lucide-react";
import {
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

export type PreviewTheme = "light" | "dark";

const themeListeners = new Set<() => void>();
let themeObserver: MutationObserver | undefined;

function subscribeSiteTheme(listener: () => void) {
  themeListeners.add(listener);
  if (!themeObserver) {
    themeObserver = new MutationObserver(() => {
      for (const notify of themeListeners) notify();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
  }
  return () => {
    themeListeners.delete(listener);
    if (themeListeners.size === 0) {
      themeObserver?.disconnect();
      themeObserver = undefined;
    }
  };
}

function readSiteTheme(): PreviewTheme {
  return typeof document !== "undefined" && document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
}

function readServerTheme(): PreviewTheme {
  return "light";
}

/** Follow the site until the first explicit preview-only toggle. No shared theme mutation. */
export function usePreviewTheme(queryOverride?: PreviewTheme | "site") {
  const siteTheme = useSyncExternalStore(subscribeSiteTheme, readSiteTheme, readServerTheme);
  const [override, setOverride] = useState<PreviewTheme>();
  const effective = queryOverride === "site" ? undefined : (queryOverride ?? override);
  return {
    theme: effective ?? siteTheme,
    override: effective,
    setOverride,
    toggle: () => setOverride((effective ?? siteTheme) === "dark" ? "light" : "dark"),
  };
}

export function PreviewThemeButton({
  theme,
  onToggle,
  className,
}: {
  theme: PreviewTheme;
  onToggle: () => void;
  className?: string;
}) {
  const next = theme === "dark" ? "light" : "dark";
  const label = `Preview theme: ${theme}. Switch preview to ${next} theme.`;
  const Icon = theme === "dark" ? Moon : Sun;
  return (
    <Button
      type="button"
      size="icon-sm"
      variant="ghost"
      className={className}
      aria-label={label}
      title={label}
      data-preview-theme-toggle={theme}
      onClick={onToggle}
    >
      <Icon aria-hidden className="size-4" />
    </Button>
  );
}

/**
 * Docs-only theme scope. A Base UI popup is portaled to the body, so propagate the
 * explicit value only to a portal proved related by an ARIA ID relationship.
 * Keep ownership until the portal unmounts (including its closing animation).
 */
export function PreviewThemeBoundary({
  theme,
  children,
}: {
  theme?: PreviewTheme;
  children: ReactNode;
}) {
  const scope = useRef<HTMLDivElement>(null);
  const owner = useId();
  useLayoutEffect(() => {
    if (!theme || !scope.current) return;
    const boundary = scope.current;
    const portals = new Set<HTMLElement>();
    const synchronize = () => {
      for (const portal of portals) {
        if (!portal.isConnected) portals.delete(portal);
      }
      const pending: HTMLElement[] = [boundary, ...portals];
      const visited = new Set<HTMLElement>();
      for (const root of pending) {
        if (visited.has(root)) continue;
        visited.add(root);
        for (const controller of root.querySelectorAll<HTMLElement>(
          "[aria-controls], [aria-owns]",
        )) {
          const ids =
            `${controller.getAttribute("aria-controls") ?? ""} ${controller.getAttribute("aria-owns") ?? ""}`
              .split(/\s+/)
              .filter(Boolean);
          for (const id of ids) {
            const portal = document
              .getElementById(id)
              ?.closest<HTMLElement>("[data-base-ui-portal]");
            if (!portal || boundary.contains(portal)) continue;
            const previousOwner = portal.getAttribute("data-preview-theme-owner");
            if (previousOwner && previousOwner !== owner) continue;
            if (portal.getAttribute("data-preview-theme") !== theme)
              portal.setAttribute("data-preview-theme", theme);
            if (previousOwner !== owner) portal.setAttribute("data-preview-theme-owner", owner);
            if (!portals.has(portal)) {
              portals.add(portal);
              pending.push(portal);
            }
          }
        }
      }
    };
    const observer = new MutationObserver(synchronize);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-controls", "aria-owns", "id"],
    });
    synchronize();
    return () => {
      observer.disconnect();
      for (const portal of portals) {
        if (portal.getAttribute("data-preview-theme-owner") === owner) {
          portal.removeAttribute("data-preview-theme");
          portal.removeAttribute("data-preview-theme-owner");
        }
      }
    };
  }, [theme, owner]);
  return (
    <div
      ref={scope}
      data-preview-theme={theme}
      data-preview-theme-boundary
      className="flex min-h-full min-w-0 flex-col bg-[var(--site-panel-body)] text-foreground"
    >
      {children}
    </div>
  );
}
