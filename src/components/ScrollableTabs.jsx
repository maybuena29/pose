import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function ScrollableTabs({ children, className = '' }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(checkScroll);
    ro.observe(el);
    return () => ro.disconnect();
  }, [checkScroll, children]);

  // Non-passive wheel listener so horizontal wheel scrolling does NOT also scroll the parent panel vertically
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const onNativeWheel = (e) => {
      if (el.scrollWidth > el.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        e.stopPropagation();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, []);

  const scrollByAmount = (delta) => {
    scrollRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className={`relative flex items-center group ${className}`}>
      {canScrollLeft && (
        <button
          type="button"
          onClick={() => scrollByAmount(-140)}
          className="hidden sm:flex absolute left-0 z-10 w-6 h-6 items-center justify-center rounded-full bg-white/95 border border-studio-200 shadow-sm text-studio-700 hover:bg-studio-100 transition-all"
          title="Scroll left"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className={`flex items-center gap-1.5 overflow-x-auto thin-scrollbar pb-1.5 pt-0.5 touch-pan-x overscroll-x-contain scroll-smooth w-full ${
          canScrollLeft ? 'sm:pl-6' : ''
        } ${canScrollRight ? 'sm:pr-6' : ''}`}
      >
        {children}
      </div>

      {canScrollRight && (
        <button
          type="button"
          onClick={() => scrollByAmount(140)}
          className="hidden sm:flex absolute right-0 z-10 w-6 h-6 items-center justify-center rounded-full bg-white/95 border border-studio-200 shadow-sm text-studio-700 hover:bg-studio-100 transition-all"
          title="Scroll right"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
