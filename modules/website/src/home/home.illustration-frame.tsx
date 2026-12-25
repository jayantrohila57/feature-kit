"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";

export function IllustrationFrame({ children, caption }: { children: ReactNode; caption: string }) {
  const [paused, setPaused] = useState(false);
  const [replay, setReplay] = useState(0);
  const frameRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;
    let intersecting = true;
    function update() {
      setVisible(intersecting && !document.hidden);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry?.isIntersecting ?? false;
        update();
      },
      { threshold: 0.05 },
    );
    observer.observe(element);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <figure
      ref={frameRef}
      className="hairline-frame mx-auto w-full min-w-0 max-w-3xl"
      data-paused={paused}
      data-visible={visible}
    >
      <div className="relative isolate" key={replay}>
        <div aria-hidden className="dot-grid-fade -z-10" />
        {children}
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-center font-mono text-xs text-muted-foreground">
        <span>{caption}</span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:hidden"
          onClick={() => setPaused((previous) => !previous)}
          aria-label={`${paused ? "Resume" : "Pause"} illustration animation`}
        >
          {paused ? (
            <Play aria-hidden className="size-3" />
          ) : (
            <Pause aria-hidden className="size-3" />
          )}
          {paused ? "Resume" : "Pause"}
        </button>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:hidden"
          aria-label="Replay illustration flow"
          onClick={() => {
            setPaused(false);
            setReplay((previous) => previous + 1);
          }}
        >
          <RotateCcw aria-hidden className="size-3" />
          Replay
        </button>
      </figcaption>
    </figure>
  );
}
