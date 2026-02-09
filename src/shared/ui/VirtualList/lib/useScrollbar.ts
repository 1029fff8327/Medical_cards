"use client";

import { useCallback, useMemo, useRef } from "react";

import { clamp } from "./ranges";

type Params = {
  scrollTop: number;
  setScrollTop: (v: number) => void;

  viewportHeight: number;
  trackHeight: number;
  totalHeight: number;

  scrollerRef: React.RefObject<HTMLDivElement | null>;
  trackRef: React.RefObject<HTMLDivElement | null>;
};

export function useScrollbar({
  scrollTop,
  setScrollTop,
  viewportHeight,
  trackHeight,
  totalHeight,
  scrollerRef,
  trackRef,
}: Params) {
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startScrollTop: number;
    maxScrollTop: number;
    trackHeight: number;
    thumbHeight: number;
  } | null>(null);

  const { thumbTop, thumbHeight, showScrollbar, maxScrollTop } = useMemo(() => {
    const vh = viewportHeight || 0;
    const trH = trackHeight || 0;

    if (!vh || !trH) {
      return { thumbTop: 0, thumbHeight: 0, showScrollbar: false, maxScrollTop: 0 };
    }

    const hasScroll = totalHeight > vh;
    if (!hasScroll) {
      return { thumbTop: 0, thumbHeight: trH, showScrollbar: false, maxScrollTop: 0 };
    }

    const MIN_THUMB = 170;
    const maxST = Math.max(1, totalHeight - vh);

    const rawThumb = (vh / totalHeight) * trH;
    const th = clamp(rawThumb, MIN_THUMB, trH);
    const tt = (scrollTop / maxST) * (trH - th);

    return { thumbTop: tt, thumbHeight: th, showScrollbar: true, maxScrollTop: maxST };
  }, [viewportHeight, trackHeight, totalHeight, scrollTop]);

  const onTrackPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!showScrollbar) return;

      const el = scrollerRef.current;
      const trackEl = trackRef.current;
      if (!el || !trackEl) return;

      const rect = trackEl.getBoundingClientRect();
      const y = e.clientY - rect.top;

      const maxThumbTop = Math.max(1, rect.height - thumbHeight);
      const targetThumbTop = clamp(y - thumbHeight / 2, 0, maxThumbTop);

      const nextScrollTop = (targetThumbTop / maxThumbTop) * maxScrollTop;

      el.scrollTop = nextScrollTop;
      setScrollTop(nextScrollTop);
    },
    [showScrollbar, scrollerRef, trackRef, thumbHeight, maxScrollTop, setScrollTop]
  );

  const onThumbPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!showScrollbar) return;

      const el = scrollerRef.current;
      const trackEl = trackRef.current;
      if (!el || !trackEl) return;

      e.preventDefault();
      e.stopPropagation();

      const rect = trackEl.getBoundingClientRect();

      dragRef.current = {
        pointerId: e.pointerId,
        startY: e.clientY,
        startScrollTop: el.scrollTop,
        maxScrollTop,
        trackHeight: rect.height,
        thumbHeight,
      };

      (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    },
    [showScrollbar, scrollerRef, trackRef, thumbHeight, maxScrollTop]
  );

  const onThumbPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = scrollerRef.current;
    const drag = dragRef.current;
    if (!el || !drag) return;
    if (e.pointerId !== drag.pointerId) return;

    const maxThumbTop = Math.max(1, drag.trackHeight - drag.thumbHeight);
    const dy = e.clientY - drag.startY;

    const deltaScroll = (dy / maxThumbTop) * drag.maxScrollTop;
    const next = clamp(drag.startScrollTop + deltaScroll, 0, drag.maxScrollTop);

    el.scrollTop = next;
    setScrollTop(next);
  }, [scrollerRef, setScrollTop]);

  const onThumbPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (e.pointerId !== drag.pointerId) return;
    dragRef.current = null;
  }, []);

  return {
    thumbTop,
    thumbHeight,
    showScrollbar,
    maxScrollTop,
    onTrackPointerDown,
    onThumbPointerDown,
    onThumbPointerMove,
    onThumbPointerUp,
  };
}
