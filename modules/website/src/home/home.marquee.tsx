"use client";

import { Pause, Play } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import styles from "./home.marquee.module.css";

/** A visual repeat keeps native pointer links working; only the original links enter the tab order. */
export function TechnologyMarquee({
  children,
  cloneChildren,
}: {
  children: ReactNode;
  cloneChildren: ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  const viewportRef = useRef<HTMLElement>(null);
  const cloneRef = useRef<HTMLDivElement>(null);
  const { controls, viewport, track, group, clone } = styles;
  useEffect(() => {
    const element = viewportRef.current;
    const repeat = cloneRef.current;
    if (!element || !repeat) return;
    let start: { x: number; y: number } | undefined;
    function focusIn(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement) || !element || repeat?.contains(target)) return;
      // The static focus layout may not settle until this event has propagated.
      // Scroll only the marquee, not the whole page, to expose the entire link.
      requestAnimationFrame(() => {
        if (document.activeElement !== target) return;
        const link = target.getBoundingClientRect();
        const bounds = element.getBoundingClientRect();
        if (link.left < bounds.left) element.scrollLeft += link.left - bounds.left;
        else if (link.right > bounds.right) element.scrollLeft += link.right - bounds.right;
      });
    }
    function focusOut(event: FocusEvent) {
      if (element && !element.contains(event.relatedTarget as Node | null) && !paused) {
        element.scrollLeft = 0;
      }
    }
    function touchStart(event: TouchEvent) {
      const touch = event.touches.item(0);
      start = touch ? { x: touch.clientX, y: touch.clientY } : undefined;
    }
    function touchMove(event: TouchEvent) {
      if (!start || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const touch = event.touches.item(0);
      if (!touch) return;
      const x = Math.abs(touch.clientX - start.x);
      const y = Math.abs(touch.clientY - start.y);
      // A genuine horizontal swipe switches to native scrolling; a tap still
      // activates the original link, and a vertical swipe still scrolls the page.
      if (x > 12 && x > y) setPaused(true);
    }
    function touchEnd() {
      start = undefined;
    }
    // Keep the duplicate out of both the tab order and pointer-induced focus.
    // Native click/auxclick/default link behavior is deliberately not intercepted.
    function preventRepeatFocus(event: MouseEvent) {
      if (event.button === 0) event.preventDefault();
    }
    function dismissRepeatFocus(event: FocusEvent) {
      if (event.target instanceof HTMLElement) event.target.blur();
    }
    repeat.addEventListener("mousedown", preventRepeatFocus);
    repeat.addEventListener("focusin", dismissRepeatFocus);
    element.addEventListener("focusin", focusIn);
    element.addEventListener("focusout", focusOut);
    element.addEventListener("touchstart", touchStart, { passive: true });
    element.addEventListener("touchmove", touchMove, { passive: true });
    element.addEventListener("touchend", touchEnd, { passive: true });
    element.addEventListener("touchcancel", touchEnd, { passive: true });
    return () => {
      repeat.removeEventListener("mousedown", preventRepeatFocus);
      repeat.removeEventListener("focusin", dismissRepeatFocus);
      element.removeEventListener("focusin", focusIn);
      element.removeEventListener("focusout", focusOut);
      element.removeEventListener("touchstart", touchStart);
      element.removeEventListener("touchmove", touchMove);
      element.removeEventListener("touchend", touchEnd);
      element.removeEventListener("touchcancel", touchEnd);
    };
  }, [paused]);
  return (
    <div className="relative min-w-0" data-home-marquee data-paused={paused}>
      <div className={`${controls} absolute end-1 top-1 z-10`}>
        <button
          type="button"
          aria-label={paused ? "Resume technology marquee" : "Pause technology marquee"}
          aria-pressed={paused}
          onClick={() => {
            if (paused && viewportRef.current) viewportRef.current.scrollLeft = 0;
            setPaused((value) => !value);
          }}
          className="sr-only focus-visible:not-sr-only focus-visible:inline-flex focus-visible:min-h-9 focus-visible:items-center focus-visible:gap-2 focus-visible:rounded-md focus-visible:border focus-visible:border-border focus-visible:bg-background focus-visible:px-2 focus-visible:text-xs focus-visible:font-medium focus-visible:outline-2 focus-visible:outline-ring"
        >
          {paused ? (
            <Play aria-hidden className="size-4" />
          ) : (
            <Pause aria-hidden className="size-4" />
          )}
          {paused ? "Play" : "Pause"}
        </button>
      </div>
      <nav
        ref={viewportRef}
        className={viewport}
        data-marquee-viewport
        aria-label="Technology links"
      >
        <div className={`${track} rtl:[--marquee-direction:1]`} data-marquee-track>
          <div className={group} data-marquee-original>
            {children}
          </div>
          <div ref={cloneRef} className={`${group} ${clone}`} data-marquee-clone aria-hidden="true">
            {cloneChildren}
          </div>
        </div>
      </nav>
    </div>
  );
}
