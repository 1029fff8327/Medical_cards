"use client";

import { useEffect, useState, type RefObject } from "react";

type Size = { width: number; height: number };

export function useResizeObserver<T extends HTMLElement>(ref: RefObject<T>) {
  const [rect, setRect] = useState<Size>({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;

      const { width, height } = entry.contentRect;
      setRect({ width, height });
    });

    ro.observe(el);

    // initial size
    setRect({ width: el.clientWidth, height: el.clientHeight });

    return () => ro.disconnect();
  }, [ref]);

  return rect;
}
