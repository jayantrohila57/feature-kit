"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** The identifier depends on the canonical page and authored example, not its current
 * interactive state, selected copy alias, or React mount order. */
export function previewExpansionId(pathname: string, title: string, code: string) {
  let hash = 2166136261;
  const identity = JSON.stringify([pathname, title, code]);
  for (let i = 0; i < identity.length; i += 1) {
    hash = Math.imul(hash ^ identity.charCodeAt(i), 16777619);
  }
  return `p-${(hash >>> 0).toString(36)}`;
}

const portalSelector =
  "[data-floating-ui-portal], [data-base-ui-portal], [data-radix-portal], [data-sonner-toaster]";
const popupSelector =
  '[data-slot="select-content"], [data-slot="combobox-content"], [data-slot="popover-content"], [data-slot="dropdown-menu-content"], [data-slot="dialog-content"], [data-slot="sheet-content"], [data-slot="alert-dialog-content"]';
const focusableSelector =
  'a[href], button, input, select, textarea, summary, [contenteditable="true"], [tabindex]';

let activePanel: HTMLDivElement | null = null;

function isVisible(element: HTMLElement) {
  return (
    element.getClientRects().length > 0 &&
    getComputedStyle(element).visibility !== "hidden" &&
    !element.closest("[inert], [hidden], [aria-hidden=true]")
  );
}

function focusableElements(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(focusableSelector)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(":disabled, [aria-disabled=true], input[type=hidden]") &&
      isVisible(element),
  );
}

/** Keep unrelated branches inert, while leaving portal roots usable for Select,
 * Combobox and other popup controls opened from the expanded example. */
function isolatePanel(panel: HTMLElement) {
  const changed: HTMLElement[] = [];
  for (let node: HTMLElement | null = panel; node?.parentElement; node = node.parentElement) {
    const parent: HTMLElement = node.parentElement;
    for (const sibling of Array.from(parent.children)) {
      if (
        sibling === node ||
        !(sibling instanceof HTMLElement) ||
        sibling.inert ||
        sibling.matches(portalSelector) ||
        sibling.matches("script, style, link, meta, template, noscript") ||
        (parent === document.body && sibling.querySelector(popupSelector))
      )
        continue;
      sibling.inert = true;
      changed.push(sibling);
    }
    if (parent === document.body) break;
  }
  return () => {
    for (const sibling of changed) sibling.inert = false;
  };
}

function hasOpenPortal(panel: HTMLElement) {
  return Array.from(document.querySelectorAll<HTMLElement>(popupSelector)).some(
    (element) =>
      !panel.contains(element) &&
      !element.matches('[data-closed], [data-state="closed"]') &&
      isVisible(element),
  );
}

function selectedPreview(id: string) {
  const selected = new URL(window.location.href).searchParams.getAll("preview");
  return selected.length === 1 && selected[0] === id;
}

export function usePreviewExpansion({
  pathname,
  title,
  code,
  queryExpanded,
  onExpandedChange,
}: {
  pathname: string;
  title: string;
  code: string;
  queryExpanded?: boolean | undefined;
  onExpandedChange?: ((expanded: boolean) => void) | undefined;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const standaloneRef = useRef(false);
  const onChangeRef = useRef(onExpandedChange);
  useEffect(() => {
    onChangeRef.current = onExpandedChange;
  }, [onExpandedChange]);
  const [expanded, setExpanded] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const previewId = previewExpansionId(pathname, title, code);
  const standaloneHref = `${pathname}?preview=${previewId}`;

  function expand() {
    if (activePanel && activePanel !== panelRef.current) return;
    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setExpanded(true);
    onChangeRef.current?.(true);
  }

  const exit = useCallback(() => {
    if (standaloneRef.current && selectedPreview(previewId)) {
      const url = new URL(window.location.href);
      url.searchParams.delete("preview");
      // This only clears the selected example's view mode. Other query values
      // and fragments remain intact; the user stays on the documentation page.
      window.history.replaceState(window.history.state, "", url);
    }
    standaloneRef.current = false;
    setStandalone(false);
    setExpanded(false);
    onChangeRef.current?.(false);
  }, [previewId]);

  // Ignore unknown or malformed identifiers. There is no extra route and the
  // documentation's server-generated canonical URL stays unchanged.
  useEffect(() => {
    if (selectedPreview(previewId)) {
      standaloneRef.current = true;
      setStandalone(true);
      setExpanded(true);
    }
  }, [previewId]);

  useEffect(() => {
    if (!standaloneRef.current && queryExpanded !== undefined) setExpanded(queryExpanded);
  }, [queryExpanded]);

  useEffect(() => {
    if (!standalone) return;
    const existing = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const robots = existing ?? document.createElement("meta");
    const previous = existing?.getAttribute("content");
    robots.name = "robots";
    robots.content = "noindex, follow";
    if (!existing) document.head.append(robots);
    return () => {
      if (!existing) robots.remove();
      else if (previous === null || previous === undefined) robots.removeAttribute("content");
      else robots.content = previous;
    };
  }, [standalone]);

  useEffect(() => {
    const currentPanel = panelRef.current;
    if (!expanded || !currentPanel) return;
    const panel: HTMLDivElement = currentPanel;
    // A repeated identical preview on the same page can only claim the view once.
    if (activePanel && activePanel !== panel) {
      setExpanded(false);
      setStandalone(false);
      standaloneRef.current = false;
      return;
    }
    activePanel = panel;
    const root = document.documentElement;
    const body = document.body;
    const previousRootOverflow = root.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    root.setAttribute("data-preview-expanded", "");
    const restoreInert = isolatePanel(panel);
    const frame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));

    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || activePanel !== panel) return;
      // Popup controls mounted in a portal own their own keyboard interaction.
      // Escape must dismiss the child popup before the expanded example.
      if (hasOpenPortal(panel)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        exit();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = focusableElements(panel);
      const first = focusable[0];
      const last = focusable.at(-1);
      if (!first || !last) {
        event.preventDefault();
        closeRef.current?.focus();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!panel.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKeyDown);
      restoreInert();
      root.style.overflow = previousRootOverflow;
      body.style.overflow = previousBodyOverflow;
      root.removeAttribute("data-preview-expanded");
      if (activePanel === panel) activePanel = null;
      const original = previousFocus.current;
      previousFocus.current = null;
      if (original?.isConnected) {
        original.focus({ preventScroll: true });
      } else {
        panel.querySelector<HTMLElement>("[data-preview-expand]")?.focus({ preventScroll: true });
      }
    };
  }, [expanded, exit]);

  return {
    panelRef,
    closeRef,
    expanded,
    standalone,
    previewId,
    standaloneHref,
    expand,
    exit,
    panelProps: {
      ref: panelRef,
      "data-preview-expanded-panel": expanded ? "" : undefined,
      "data-preview-standalone": standalone ? "" : undefined,
      "data-preview-id": previewId,
      "data-lenis-prevent": expanded ? "" : undefined,
      role: expanded ? ("dialog" as const) : undefined,
      "aria-modal": expanded ? true : undefined,
    },
  };
}
