"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { isInRanges, mergeRanges, type Range } from "./ranges";

export type LoadRangeArgs = { startIndex: number; count: number; signal?: AbortSignal };

type Params<T> = {
  viewportHeight: number;
  startIndex: number;
  endIndex: number;
  batchSize: number;
  loadRange: (args: LoadRangeArgs) => Promise<T[]>;
};

export function useVirtualLoader<T>({
  viewportHeight,
  startIndex,
  endIndex,
  batchSize,
  loadRange,
}: Params<T>) {
  const [items, setItems] = useState<Map<number, T>>(new Map());

  const inFlightRef = useRef<Range[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const unmountedRef = useRef(false);

  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      abortRef.current?.abort();
    };
  }, []);

  const ensureLoaded = useCallback(async () => {
    if (!viewportHeight) return;

    const inFlight = inFlightRef.current;

    let firstMissing = -1;
    for (let i = startIndex; i <= endIndex; i++) {
      if (!items.has(i) && !isInRanges(inFlight, i)) {
        firstMissing = i;
        break;
      }
    }
    if (firstMissing === -1) return;

    let runEnd = firstMissing;
    while (
      runEnd + 1 <= endIndex &&
      runEnd - firstMissing + 1 < batchSize &&
      !items.has(runEnd + 1) &&
      !isInRanges(inFlight, runEnd + 1)
    ) {
      runEnd++;
    }

    const start = firstMissing;
    const count = runEnd - firstMissing + 1;

    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;

    inFlightRef.current = mergeRanges([
      ...inFlightRef.current,
      { start, end: start + count - 1 },
    ]);

    try {
      const data = await loadRange({ startIndex: start, count, signal: ac.signal });

      if (unmountedRef.current) return;

      setItems((prev) => {
        const next = new Map(prev);
        for (let i = 0; i < data.length; i++) {
          next.set(start + i, data[i]!);
        }
        return next;
      });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
    } finally {
      const cur = inFlightRef.current;
      const newRanges: Range[] = [];

      for (const r of cur) {
        if (runEnd < r.start || start > r.end) {
          newRanges.push(r);
          continue;
        }
        if (start > r.start) newRanges.push({ start: r.start, end: start - 1 });
        if (runEnd < r.end) newRanges.push({ start: runEnd + 1, end: r.end });
      }

      inFlightRef.current = mergeRanges(newRanges);
    }
  }, [viewportHeight, startIndex, endIndex, items, batchSize, loadRange]);

  useEffect(() => {
    void ensureLoaded();
  }, [ensureLoaded]);

  return { items };
}
