import React, { useState } from 'react';
import { LAYOUTS } from '../utils/templatesData';
import { Check } from 'lucide-react';
import ScrollableTabs from './ScrollableTabs';

export default function LayoutSelector({ currentLayoutId = 'strip_4', onSelectLayout }) {
  const [selectedCategory, setSelectedCategory] = useState('all');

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

  const filteredLayouts = selectedCategory === 'all'
    ? LAYOUTS
    : LAYOUTS.filter((l) => l.category === selectedCategory);

  return (
    <div className="space-y-3">
      {/* Category Pills with smooth horizontal scrolling & arrow buttons */}
      <ScrollableTabs>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all select-none active:scale-95 ${
              selectedCategory === cat.id
                ? 'bg-studio-900 text-white shadow-xs font-semibold'
                : 'bg-studio-100 text-studio-600 hover:bg-studio-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </ScrollableTabs>

      <div className="flex items-center justify-between text-xs text-studio-500 font-mono">
        <span>{filteredLayouts.length} Compositions</span>
        <span className="text-[10px] text-studio-400">Tap to apply</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-2.5 max-h-60 md:max-h-none overflow-y-auto md:overflow-visible thin-scrollbar pr-1 pb-4">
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
                  {layout.slotsCount} {layout.slotsCount === 1 ? 'Shot' : 'Shots'}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
