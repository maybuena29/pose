import React, { useState, useEffect, useMemo } from 'react';
import { PRESETS, PRESET_CATEGORIES, renderFilterThumbnail } from '../utils/imageProcessing';
import { Sliders, Sparkles, Check, Search, RotateCcw } from 'lucide-react';
import ScrollableTabs from './ScrollableTabs';

export default function FilterPanel({
  currentPresetId = 'original',
  onSelectPreset,
  filterIntensity = 100,
  onChangeIntensity,
  samplePhotoUrl,
  applyToAll = true,
  onToggleApplyToAll,
  selectedSlotIndex = 0,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [thumbnails, setThumbnails] = useState({});

  // Generate real Canvas-processed thumbnails for visible presets when samplePhotoUrl changes
  useEffect(() => {
    if (!samplePhotoUrl) {
      setThumbnails({});
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const generated = {};
      PRESETS.forEach((preset) => {
        try {
          const thumb = renderFilterThumbnail(img, preset.id, 96);
          if (thumb) generated[preset.id] = thumb;
        } catch (e) {
          // Fallback to CSS filter preview if canvas tainted
        }
      });
      if (!cancelled) {
        setThumbnails(generated);
      }
    };
    img.src = samplePhotoUrl;

    return () => {
      cancelled = true;
    };
  }, [samplePhotoUrl]);

  const filteredPresets = useMemo(() => {
    return PRESETS.filter((p) => {
      const matchCat = activeCategory === 'all' || p.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="space-y-2.5">
      {/* Scope Toggle: Apply to Whole Layout vs This Slot Only */}
      {onToggleApplyToAll && (
        <div className="flex items-center p-1 bg-studio-100 rounded-xl text-[11px] font-medium">
          <button
            onClick={() => onToggleApplyToAll(true)}
            className={`flex-1 py-1.5 rounded-lg transition-all touch-manipulation ${
              applyToAll ? 'bg-white text-studio-900 shadow-xs font-semibold' : 'text-studio-500'
            }`}
          >
            Whole Layout (All)
          </button>
          <button
            onClick={() => onToggleApplyToAll(false)}
            className={`flex-1 py-1.5 rounded-lg transition-all touch-manipulation ${
              !applyToAll ? 'bg-white text-studio-900 shadow-xs font-semibold' : 'text-studio-500'
            }`}
          >
            Slot #{(selectedSlotIndex ?? 0) + 1} Only
          </button>
        </div>
      )}

      {/* Search + Quick Reset */}
      <div className="flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-studio-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${PRESETS.length} vintage cameras...`}
            className="w-full pl-8 pr-2.5 py-1.5 rounded-xl border border-studio-200 bg-white text-xs text-studio-900 placeholder:text-studio-400 focus:outline-none focus:border-studio-900"
          />
        </div>
        {currentPresetId !== 'original' && (
          <button
            onClick={() => onSelectPreset('original')}
            className="p-1.5 rounded-xl border border-studio-200 bg-white hover:bg-studio-100 text-studio-600 transition-colors"
            title="Reset to Natural"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Category Pills with smooth horizontal scrolling */}
      <ScrollableTabs>
        {PRESET_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all select-none active:scale-95 ${
              activeCategory === cat.id
                ? 'bg-studio-900 text-white shadow-xs font-semibold'
                : 'bg-studio-100 text-studio-600 hover:bg-studio-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </ScrollableTabs>

      {/* Filter Intensity Slider */}
      <div className="bg-studio-100/70 p-2.5 rounded-2xl border border-studio-200/60 space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-studio-700 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-studio-500" />
            Filter Intensity
          </span>
          <span className="font-mono text-studio-900 font-semibold">{filterIntensity}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={filterIntensity}
          onChange={(e) => onChangeIntensity(Number(e.target.value))}
          className="w-full accent-studio-900 cursor-pointer h-1.5 bg-studio-200 rounded-lg appearance-none"
        />
      </div>

      {/* Preset Grid Cards */}
      <div className="grid grid-cols-3 gap-2 max-h-64 md:max-h-none overflow-y-auto md:overflow-visible thin-scrollbar pr-0.5 pb-4">
        {filteredPresets.map((preset) => {
          const isSelected = currentPresetId === preset.id;
          const thumbUrl = thumbnails[preset.id];

          return (
            <div
              key={preset.id}
              onClick={() => onSelectPreset(preset.id)}
              className={`relative flex flex-col items-center p-1.5 rounded-2xl cursor-pointer transition-all border ${
                isSelected
                  ? 'border-studio-900 bg-white ring-2 ring-studio-900/10 shadow-sm scale-[0.98]'
                  : 'border-studio-200/80 bg-white hover:border-studio-400'
              }`}
            >
              {/* Preset preview thumbnail */}
              <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-studio-100">
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt={preset.name}
                    className="w-full h-full object-cover"
                  />
                ) : samplePhotoUrl ? (
                  <img
                    src={samplePhotoUrl}
                    alt={preset.name}
                    style={{ filter: preset.filter !== 'none' ? preset.filter : 'none' }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div
                    style={{ filter: preset.filter !== 'none' ? preset.filter : 'none' }}
                    className="w-full h-full bg-gradient-to-tr from-rosewood/40 via-latte/40 to-sage/40 flex items-center justify-center"
                  >
                    <Sparkles className="w-4 h-4 text-studio-700" />
                  </div>
                )}

                {isSelected && (
                  <div className="absolute top-1 right-1 w-4 h-4 rounded-full bg-studio-900 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                )}
              </div>

              <p className="text-[11px] font-semibold text-studio-900 mt-1.5 truncate max-w-full text-center leading-tight">
                {preset.name}
              </p>
              <p className="text-[9px] text-studio-400 truncate max-w-full text-center font-mono">
                {preset.subtitle}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
