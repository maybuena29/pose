import React, { useState, useEffect, useRef } from 'react';

/**
 * Formats photo slot count into clean tab/subtitle labels (e.g. "1 Photo", "4 Photos").
 */
export function formatShotCountLabel(count) {
  return `${count} ${count === 1 ? 'Photo' : 'Photos'}`;
}

/**
 * Computes sorted unique photo counts present in a collection of layouts or themes.
 */
export function getAvailableShotCounts(items, getCountFn) {
  const counts = new Set();
  items.forEach((item) => {
    const count = getCountFn(item);
    if (typeof count === 'number' && count > 0) {
      counts.add(count);
    }
  });
  return Array.from(counts).sort((a, b) => a - b);
}

/**
 * Progressively reveals heavy preview cards in batches to keep mobile scrolling at 60fps.
 */
export function useProgressiveVisible(totalCount, resetKey, batchSize = 16) {
  const [visibleCount, setVisibleCount] = useState(batchSize);
  const sentinelRef = useRef(null);

  useEffect(() => {
    setVisibleCount(batchSize);
  }, [resetKey, batchSize]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || visibleCount >= totalCount) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisibleCount(totalCount);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((prev) => Math.min(totalCount, prev + batchSize));
        }
      },
      { rootMargin: '280px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visibleCount, totalCount, batchSize]);

  return {
    visibleCount: Math.min(visibleCount, totalCount),
    hasMore: visibleCount < totalCount,
    sentinelRef,
    showMore: () => setVisibleCount((prev) => Math.min(totalCount, prev + batchSize)),
  };
}

/**
 * Invisible sentinel + fallback button for progressively loaded grids.
 */
export function ProgressiveGridSentinel({ hasMore, sentinelRef, onShowMore, remaining }) {
  if (!hasMore) return null;
  return (
    <div ref={sentinelRef} className="col-span-full flex justify-center py-3">
      <button
        type="button"
        onClick={onShowMore}
        className="px-4 py-1.5 rounded-full bg-studio-100 hover:bg-studio-200 text-studio-600 text-xs font-mono transition-colors"
      >
        Load More ({remaining} left)
      </button>
    </div>
  );
}
