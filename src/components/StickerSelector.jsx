import React, { useState } from 'react';
import { ALL_STICKERS, STICKER_CATEGORIES } from '../utils/stickersData';
import { Trash2 } from 'lucide-react';
import ScrollableTabs from './ScrollableTabs';

export default function StickerSelector({ onAddSticker, stickers = [], onClearStickers }) {
  const [selectedCat, setSelectedCat] = useState('all');

  const filteredStickers = selectedCat === 'all'
    ? ALL_STICKERS
    : selectedCat === 'templates'
    ? ALL_STICKERS.filter((s) => Boolean(s.fromTemplate))
    : ALL_STICKERS.filter((s) => s.category === selectedCat);

  const handleSelectSticker = (stk) => {
    // Random placement near center with slight rotation
    const newStk = {
      id: `stk_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      text: stk.text,
      label: stk.label,
      type: stk.type,
      url: stk.url,
      bg: stk.bg,
      color: stk.color,
      x: 0.35 + Math.random() * 0.3,
      y: 0.35 + Math.random() * 0.3,
      size: stk.size || (stk.type === 'emoji' ? 0.12 : 0.22),
      aspect: stk.aspect || 1,
      rotation: Math.floor(Math.random() * 16 - 8),
      scale: 1,
    };
    onAddSticker(newStk);
  };

  return (
    <div className="space-y-3.5">
      
      {/* Sticker Filter Chips */}
      <ScrollableTabs>
        {STICKER_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`flex-shrink-0 px-2.5 py-1 rounded-lg border text-[11px] whitespace-nowrap transition-colors select-none ${
              selectedCat === cat.id
                ? 'border-studio-900 bg-studio-100 text-studio-900 font-semibold'
                : 'border-studio-200 bg-white text-studio-600 hover:border-studio-300'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </ScrollableTabs>

      <div className="flex items-center justify-between text-xs text-studio-600">
        <span className="font-mono text-[11px] text-studio-400">
          Tap sticker to place on photo
        </span>
        {stickers.length > 0 && (
          <button
            onClick={onClearStickers}
            className="text-red-500 hover:text-red-700 font-mono text-[11px]"
          >
            Clear ({stickers.length})
          </button>
        )}
      </div>

      {/* Stickers Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-3 gap-2.5 max-h-72 md:max-h-none overflow-y-auto md:overflow-visible thin-scrollbar pr-1 pb-4">
        {filteredStickers.map((stk) => (
          <button
            key={stk.id}
            onClick={() => handleSelectSticker(stk)}
            className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-white hover:bg-studio-50 border border-studio-200 hover:border-studio-400 active:scale-90 transition-all shadow-2xs group relative overflow-hidden"
          >
            {stk.type === 'svg' ? (
              <div className="w-full h-12 flex items-center justify-center">
                <img
                  src={stk.url}
                  alt={stk.label}
                  className="max-h-full max-w-full object-contain filter drop-shadow-xs group-hover:scale-110 transition-transform"
                />
              </div>
            ) : stk.type === 'emoji' ? (
              <span className="text-3xl my-1 group-hover:scale-110 transition-transform">
                {stk.text}
              </span>
            ) : (
              <span
                style={{ backgroundColor: stk.bg, color: stk.color }}
                className="px-2 py-1 rounded-lg text-[9px] font-mono font-bold tracking-wider uppercase whitespace-nowrap shadow-xs my-2"
              >
                {stk.text}
              </span>
            )}

            <span className="text-[10px] text-studio-500 mt-1 truncate max-w-full font-medium">
              {stk.label}
            </span>
          </button>
        ))}
      </div>

      <p className="text-[10px] text-studio-400 font-mono text-center">
        Tip: Tap a sticker on the canvas to rotate, resize, or press Delete to remove it.
      </p>
    </div>
  );
}
