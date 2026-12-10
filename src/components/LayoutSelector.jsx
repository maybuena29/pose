import React, { useState, useMemo, useEffect } from 'react';
import { LAYOUTS } from '../utils/templatesData';
import { Check } from 'lucide-react';
import { formatShotCountLabel, getAvailableShotCounts } from './ProgressiveLoader';

export default function LayoutSelector({ currentLayoutId = 'strip_4', onSelectLayout }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedShotCount, setSelectedShotCount] = useState('all');

  useEffect(() => {
    setSelectedShotCount('all');
  }, [selectedCategory]);

  const categories = [
    { id: 'all', label: 'All Layouts' },
    { id: 'editorial', label: 'Newspaper & Editorial' },
    { id: 'vintage', label: 'Wanted & Retro' },
    { id: 'collage', label: 'Scrapbook & Postcards' },
    { id: 'booth', label: 'Strips & Receipts' },
    { id: 'classic', label: 'Polaroid & Tickets' },
    { id: 'social', label: 'IG Story & Digicam' },
    { id: 'grid', label: 'Grids' },
    { id: 'cinematic', label: 'Contact Sheets & Wide' },
    { id: 'duo', label: 'Duos' },
  ];

  const categoryLayouts = useMemo(() => (
    selectedCategory === 'all'
      ? LAYOUTS
      : LAYOUTS.filter((l) => l.category === selectedCategory)
  ), [selectedCategory]);

  const availableShotCounts = useMemo(
    () => getAvailableShotCounts(categoryLayouts, (l) => l.slotsCount),
    [categoryLayouts]
  );

  const filteredLayouts = useMemo(() => (
    selectedShotCount === 'all'
      ? categoryLayouts
      : categoryLayouts.filter((l) => l.slotsCount === selectedShotCount)
  ), [categoryLayouts, selectedShotCount]);

  const isFiltered = selectedCategory !== 'all' || selectedShotCount !== 'all';

  return (
    <div className="space-y-3">
      {/* Compact Filter Controls (clearly styled as filters, not tab rows) */}
      <div className="grid grid-cols-2 gap-2">
        <label className="block text-left min-w-0">
          <span className="block text-[9px] font-mono uppercase tracking-wider text-studio-400 mb-1">
            Style Filter
          </span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full min-w-0 truncate px-2.5 py-2 rounded-xl border border-studio-200 bg-white text-xs text-studio-800 font-medium touch-manipulation focus:outline-none focus:border-studio-900"
          >
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-left min-w-0">
          <span className="block text-[9px] font-mono uppercase tracking-wider text-studio-400 mb-1">
            Photo Count
          </span>
          <select
            value={selectedShotCount === 'all' ? 'all' : String(selectedShotCount)}
            onChange={(e) => {
              const v = e.target.value;
              setSelectedShotCount(v === 'all' ? 'all' : Number(v));
            }}
            className="w-full min-w-0 truncate px-2.5 py-2 rounded-xl border border-studio-200 bg-white text-xs text-studio-800 font-medium touch-manipulation focus:outline-none focus:border-studio-900"
          >
            <option value="all">All Photos</option>
            {availableShotCounts.map((count) => (
              <option key={count} value={String(count)}>
                {formatShotCountLabel(count)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between text-xs text-studio-500 font-mono">
        <span>{filteredLayouts.length} Compositions</span>
        {isFiltered ? (
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSelectedShotCount('all');
            }}
            className="text-[10px] text-studio-700 underline hover:text-studio-900"
          >
            Reset filters
          </button>
        ) : (
          <span className="text-[10px] text-studio-400">Tap to apply</span>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-2.5 pb-4">
        {filteredLayouts.map((layout) => {
          const isSelected = currentLayoutId === layout.id;

          return (
            <div
              key={layout.id}
              onClick={() => onSelectLayout(layout.id)}
              className={`p-2 sm:p-2.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                isSelected 
                  ? 'border-studio-900 bg-studio-100/60 ring-2 ring-studio-900/10 shadow-xs' 
                  : 'border-studio-200 bg-white hover:border-studio-400'
              }`}
            >
              {/* Mini slot representation preview */}
              <div className="relative w-full aspect-[4/5] bg-studio-200/50 rounded-lg p-1.5 overflow-hidden mb-1.5 flex items-center justify-center">
                <div className="relative w-full h-full">
                  {layout.slots.map((s, idx) => (
                    <div
                      key={idx}
                      style={{
                        left: `${s.x * 100}%`,
                        top: `${s.y * 100}%`,
                        width: `${s.w * 100}%`,
                        height: `${s.h * 100}%`,
                        transform: s.rotate ? `rotate(${s.rotate}deg)` : undefined,
                      }}
                      className="absolute bg-white rounded-xs border border-studio-300/80 shadow-xs flex items-center justify-center text-[7px] font-mono text-studio-400"
                    >
                      {idx + 1}
                    </div>
                  ))}
                </div>

                {isSelected && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-studio-900 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </div>

              {/* Title & Info */}
              <div className="min-w-0">
                <p className="text-xs font-semibold text-studio-900 leading-tight line-clamp-2">
                  {layout.name}
                </p>
                <p className="text-[10px] text-studio-400 font-mono mt-0.5">
                  {formatShotCountLabel(layout.slotsCount)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
