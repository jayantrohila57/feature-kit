"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

export function IllustrationFrame({ children, caption }: { children: ReactNode; caption: string }) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const target = ref.current;
    if (!target) return;
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? false;
        update();
      },
      { threshold: 0.05 },
    );
    observer.observe(target);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <figure
      ref={ref}
      className="plotter-frame mx-auto w-full min-w-0 max-w-3xl"
      data-visible={visible}
    >
      {children}
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
