"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import styles from "./VirtualList.module.css";
import { useResizeObserver } from "../../lib/hooks/useResizeObserver";

import { clamp } from "./lib/ranges";
import { useVirtualLoader, type LoadRangeArgs } from "./lib/useVirtualLoader";
import { useScrollbar } from "./lib/useScrollbar";

type VirtualListProps<T> = {
  totalCount: number;
  itemHeight: number;
  overscan?: number;
  className?: string;

  loadRange: (args: LoadRangeArgs) => Promise<T[]>;
  renderRow: (index: number, item: T | undefined) => React.ReactNode;
  renderSkeletonRow: () => React.ReactNode;

  onEndReached?: (args: { endIndex: number; totalCount: number }) => void;
  endReachedOffset?: number;
};

export function VirtualList<T>(props: VirtualListProps<T>) {
  const {
    totalCount,
    itemHeight,
    overscan = 6,
    className,
    loadRange,
    renderRow,
    renderSkeletonRow,
    onEndReached,
    endReachedOffset = 12,
  } = props;

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const { height: viewportHeight } = useResizeObserver(scrollerRef);
  const { height: trackHeight } = useResizeObserver(trackRef);

  const [scrollTop, setScrollTop] = useState(0);
  const rafRef = useRef<number | null>(null);

  const pageSize = useMemo(() => {
    if (!viewportHeight) return 1;
    return Math.max(1, Math.ceil(viewportHeight / itemHeight));
  }, [viewportHeight, itemHeight]);

  const batchSize = useMemo(() => clamp(pageSize * 3, 20, 400), [pageSize]);

  const totalHeight = totalCount * itemHeight;

  const { startIndex, endIndex } = useMemo(() => {
    if (totalCount <= 0) return { startIndex: 0, endIndex: -1 };

    const rawStart = Math.floor(scrollTop / itemHeight);
    const visibleCount = pageSize;

    const maxIndex = totalCount - 1;

    const start = clamp(rawStart - overscan, 0, maxIndex);
    const end = clamp(rawStart + visibleCount + overscan - 1, 0, maxIndex);

    return { startIndex: start, endIndex: end };
  }, [scrollTop, itemHeight, pageSize, overscan, totalCount]);

  const indices = useMemo(() => {
    if (endIndex < startIndex) return [];
    const arr: number[] = [];
    for (let i = startIndex; i <= endIndex; i++) arr.push(i);
    return arr;
  }, [startIndex, endIndex]);

  const onScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;

    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      setScrollTop(el.scrollTop);
      rafRef.current = null;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTop = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setScrollTop(0);
  }, []);

  const { items } = useVirtualLoader<T>({
    viewportHeight,
    startIndex,
    endIndex,
    batchSize,
    loadRange,
  });

  const {
    thumbTop,
    thumbHeight,
    showScrollbar,
    onTrackPointerDown,
    onThumbPointerDown,
    onThumbPointerMove,
    onThumbPointerUp,
  } = useScrollbar({
    scrollTop,
    setScrollTop,
    viewportHeight,
    trackHeight,
    totalHeight,
    scrollerRef,
    trackRef,
  });

  const lastEndCallRef = useRef<number>(-1);

  useEffect(() => {
    if (!onEndReached) return;
    if (totalCount <= 0) return;
    if (endIndex < 0) return;

    const threshold = Math.max(0, totalCount - 1 - endReachedOffset);
    const isNearEnd = endIndex >= threshold;

    if (!isNearEnd) return;

    if (lastEndCallRef.current === totalCount) return;
    lastEndCallRef.current = totalCount;

    onEndReached({ endIndex, totalCount });
  }, [onEndReached, endIndex, totalCount, endReachedOffset]);

  return (
    <div className={styles.wrapper}>
      <div
        ref={scrollerRef}
        onScroll={onScroll}
        className={`${styles.scroller} ${className ?? ""}`}
      >
        <div className={styles.spacer} style={{ height: totalHeight }}>
          {indices.map((i) => {
            const top = i * itemHeight;
            const item = items.get(i);

            return (
              <div
                key={i}
                className={styles.rowWrap}
                style={{ transform: `translateY(${top}px)` }}
              >
                {item ? renderRow(i, item) : renderSkeletonRow()}
              </div>
            );
          })}
        </div>
      </div>

      <div
        ref={trackRef}
        className={styles.scrollbarTrack}
        style={{
          opacity: showScrollbar ? 1 : 0,
          pointerEvents: showScrollbar ? "auto" : "none",
        }}
        onPointerDown={onTrackPointerDown}
        aria-hidden="true"
      >
        <div
          className={styles.scrollbarThumb}
          style={{ height: thumbHeight, transform: `translateY(${thumbTop}px)` }}
          onPointerDown={onThumbPointerDown}
          onPointerMove={onThumbPointerMove}
          onPointerUp={onThumbPointerUp}
          onPointerCancel={onThumbPointerUp}
        />
      </div>
    </div>
  );
}
