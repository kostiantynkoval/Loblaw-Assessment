"use client";

import { useCallback, useState } from "react";

export const REVEAL_BATCH = 8;

export function useRevealWindow(loadedLength: number, resetKey: string) {
  const [state, setState] = useState({
    resetKey,
    visibleCount: REVEAL_BATCH,
  });

  const visibleCount =
    state.resetKey === resetKey ? state.visibleCount : REVEAL_BATCH;
  const shownCount =
    loadedLength === 0 ? 0 : Math.min(visibleCount, loadedLength);
  const hasMore = loadedLength > 0 && shownCount < loadedLength;

  const revealMore = useCallback(() => {
    setState((current) => {
      const base =
        current.resetKey === resetKey ? current.visibleCount : REVEAL_BATCH;
      return {
        resetKey,
        visibleCount: Math.min(base + REVEAL_BATCH, Math.max(loadedLength, base)),
      };
    });
  }, [loadedLength, resetKey]);

  return { visibleCount: shownCount, hasMore, revealMore };
}
