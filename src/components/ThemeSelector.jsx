import React, { useState, useMemo, useEffect } from 'react';
import { LAYOUTS, THEMES, THEME_COLLECTIONS, MAX_SHEET_BORDER_RADIUS } from '../utils/templatesData';
import { Check, Search } from 'lucide-react';
import TemplateMiniPreview from './TemplateMiniPreview';
import {
  formatShotCountLabel,
  getAvailableShotCounts,
  useProgressiveVisible,
  ProgressiveGridSentinel,
} from './ProgressiveLoader';

export default function ThemeSelector({
  currentThemeId = 'minimalist',
  onSelectTheme,
  customTheme = {},
  onChangeCustomTheme,
}) {
  const [activeTab, setActiveTab] = useState('themes'); // 'themes' | 'borders' | 'custom'
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [selectedShotCount, setSelectedShotCount] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedShotCount('all');
  }, [selectedCollection]);

  const layoutMap = useMemo(() => {
    const map = new Map();
    LAYOUTS.forEach((l) => map.set(l.id, l));
    return map;
  }, []);

  const customColors = [
    '#FAF9F6', '#FFFFFF', '#141413', '#24211E',
    '#FDF0F4', '#FAF0F2', '#FFF8E7', '#F0F7F4',
    '#EBE7DF', '#D4B996', '#98A892', '#C58F8B'
  ];

  const currentRadius = customTheme.borderRadius !== undefined ? customTheme.borderRadius : 6;
  const currentSheetRadius = Math.max(
    0,
    Math.min(
      MAX_SHEET_BORDER_RADIUS,
      customTheme.sheetBorderRadius !== undefined ? Number(customTheme.sheetBorderRadius) : 0
    )
  );

  const collectionThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return THEMES.filter((t) => {
      if (selectedCollection !== 'all' && t.collection !== selectedCollection) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        (t.subCollection && t.subCollection.toLowerCase().includes(q)) ||
        (t.tags && t.tags.some((tag) => tag.toLowerCase().includes(q)))
      );
    });
  }, [selectedCollection, searchQuery]);

  const availableShotCounts = useMemo(
    () => getAvailableShotCounts(
      collectionThemes,
      (t) => (layoutMap.get(t.recommendedLayout) || LAYOUTS[0])?.slotsCount
    ),
    [collectionThemes, layoutMap]
  );

  const filteredThemes = useMemo(() => {
    if (selectedShotCount === 'all') return collectionThemes;
    return collectionThemes.filter((t) => {
      const matched = layoutMap.get(t.recommendedLayout) || LAYOUTS[0];
      return matched?.slotsCount === selectedShotCount;
    });
  }, [collectionThemes, selectedShotCount, layoutMap]);

  const { visibleCount, hasMore, sentinelRef, showMore } = useProgressiveVisible(
    filteredThemes.length,
    `${selectedCollection}-${selectedShotCount}-${searchQuery}`,
    14
  );
  const visibleThemes = useMemo(
    () => filteredThemes.slice(0, visibleCount),
    [filteredThemes, visibleCount]
  );

  return (
    <div className="space-y-3.5">
      {/* Sub-tab navigation */}
      <div className="flex p-1 bg-studio-100 rounded-xl text-xs font-medium">
        <button
          onClick={() => setActiveTab('themes')}
          className={`flex-1 py-1.5 rounded-lg transition-all ${
            activeTab === 'themes' ? 'bg-white text-studio-900 shadow-xs font-semibold' : 'text-studio-500 hover:text-studio-800'
          }`}
        >
          Themes ({filteredThemes.length})
        </button>
        <button
          onClick={() => setActiveTab('borders')}
          className={`flex-1 py-1.5 rounded-lg transition-all ${
            activeTab === 'borders' ? 'bg-white text-studio-900 shadow-xs font-semibold' : 'text-studio-500 hover:text-studio-800'
          }`}
        >
          Borders
        </button>
        <button
          onClick={() => setActiveTab('custom')}
          className={`flex-1 py-1.5 rounded-lg transition-all ${
            activeTab === 'custom' ? 'bg-white text-studio-900 shadow-xs font-semibold' : 'text-studio-500 hover:text-studio-800'
          }`}
        >
          Colors
        </button>
      </div>

      {activeTab === 'themes' ? (
        <div className="space-y-2.5">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-studio-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Christmas, Birthday, Y2K..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-studio-200 bg-white text-xs text-studio-900 placeholder:text-studio-400 focus:outline-none focus:border-studio-900"
            />
          </div>

          {/* Filter Row: Collection + Photo Count dropdowns */}
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-left min-w-0">
              <span className="block text-[9px] font-mono uppercase tracking-wider text-studio-400 mb-1">
                Collection
              </span>
              <select
                value={selectedCollection}
                onChange={(e) => setSelectedCollection(e.target.value)}
                className="w-full min-w-0 truncate px-2.5 py-2 rounded-xl border border-studio-200 bg-white text-xs text-studio-800 font-medium touch-manipulation focus:outline-none focus:border-studio-900"
              >
                {THEME_COLLECTIONS.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.label}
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

          <div className="flex items-center justify-between text-[11px] text-studio-500 font-mono">
            <span>{filteredThemes.length} Themes</span>
            {(selectedCollection !== 'all' || selectedShotCount !== 'all' || searchQuery) ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedCollection('all');
                  setSelectedShotCount('all');
                  setSearchQuery('');
                }}
                className="text-[10px] text-studio-700 underline hover:text-studio-900"
              >
                Reset filters
              </button>
            ) : (
              <span className="text-[10px] text-studio-400">Tap preview to apply</span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-2 gap-2.5 pb-4">
            {visibleThemes.map((theme) => {
              const isSelected = currentThemeId === theme.id;
              const matchedLayout = layoutMap.get(theme.recommendedLayout) || LAYOUTS[0];

              return (
                <div
                  key={theme.id}
                  onClick={() => onSelectTheme(theme.id)}
                  style={{ contentVisibility: 'auto', containIntrinsicSize: '140px 230px' }}
                  className={`p-2 rounded-2xl border text-left cursor-pointer transition-colors relative flex flex-col justify-between ${
                    isSelected
                      ? 'border-studio-900 bg-studio-100/60 ring-2 ring-studio-900/10'
                      : 'border-studio-200 bg-white hover:border-studio-400'
                  }`}
                >
                  {isSelected && (
                    <div className="absolute top-2.5 right-2.5 z-30 w-4 h-4 rounded-full bg-studio-900 text-white flex items-center justify-center shadow-xs">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </div>
                  )}

                  <div className="mb-1.5">
                    <TemplateMiniPreview layout={matchedLayout} theme={theme} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-studio-900 leading-tight truncate">
                      {theme.name}
                    </p>
                    <p className="text-[10px] text-studio-500 mt-0.5 truncate font-mono">
                      {formatShotCountLabel(matchedLayout.slotsCount)} · {theme.subCollection || theme.category}
                    </p>
                  </div>
                </div>
              );
            })}
            <ProgressiveGridSentinel
              hasMore={hasMore}
              sentinelRef={sentinelRef}
              onShowMore={showMore}
              remaining={filteredThemes.length - visibleThemes.length}
            />
          </div>
        </div>
      ) : activeTab === 'borders' ? (
        /* Dedicated Frame Borders & Corner Roundness Controls */
        <div className="space-y-4 bg-studio-50/70 p-3.5 rounded-2xl border border-studio-200">
          {/* Outer Layout Sheet Corner Radius */}
          <div className="space-y-2 pb-3 border-b border-studio-200/70">
            <div className="flex items-center justify-between text-xs text-studio-800 font-medium">
              <span>Main Layout Corner Radius</span>
              <span className="font-mono text-studio-900 font-bold">{currentSheetRadius}px</span>
            </div>
            <div className="grid grid-cols-2 xs:grid-cols-4 gap-1.5">
              {[
                { label: 'Sharp (0)', value: 0, desc: 'Print Edge' },
                { label: 'Subtle (6)', value: 6, desc: 'Crisp Trim' },
                { label: 'Card (12)', value: 12, desc: 'Soft Card' },
                { label: 'Round (18)', value: 18, desc: 'Max Curve' },
              ].map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => onChangeCustomTheme('sheetBorderRadius', r.value)}
                  className={`py-2 px-1 rounded-xl border text-center transition-all touch-manipulation ${
                    currentSheetRadius === r.value
                      ? 'bg-studio-900 text-white border-studio-900 font-bold shadow-xs'
                      : 'bg-white text-studio-700 border-studio-200 hover:border-studio-400'
                  }`}
                >
                  <span className="block text-[11px] font-mono leading-tight">{r.label}</span>
                  <span className="block text-[8px] opacity-70 mt-0.5">{r.desc}</span>
                </button>
              ))}
            </div>
            <div className="space-y-1 pt-1">
              <div className="flex items-center justify-between text-xs text-studio-600">
                <span className="text-[11px] font-mono">Outer Sheet Curve (0–{MAX_SHEET_BORDER_RADIUS}px):</span>
                <span className="text-[11px] font-mono font-bold">{currentSheetRadius}px</span>
              </div>
              <input
                type="range"
                min="0"
                max={MAX_SHEET_BORDER_RADIUS}
                value={currentSheetRadius}
                onChange={(e) => onChangeCustomTheme('sheetBorderRadius', Number(e.target.value))}
                className="w-full accent-studio-900 cursor-pointer h-1.5 bg-studio-200 rounded-lg appearance-none touch-manipulation"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-studio-800 font-medium">
              <span>Photo Frame Corner Radius</span>
              <span className="font-mono text-studio-900 font-bold">{currentRadius}px</span>
            </div>
            <div className="grid grid-cols-2 xs:grid-cols-4 gap-1.5">
              {[
                { label: 'Sharp (0)', value: 0, desc: 'Classic Square' },
                { label: 'Subtle (4)', value: 4, desc: 'Minimal' },
                { label: 'Round (10)', value: 10, desc: 'Soft Frame' },
                { label: 'Pill (20)', value: 20, desc: 'Soft Curve' },
              ].map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => onChangeCustomTheme('borderRadius', r.value)}
                  className={`py-2 px-1 rounded-xl border text-center transition-all ${
                    currentRadius === r.value
                      ? 'bg-studio-900 text-white border-studio-900 font-bold shadow-xs'
                      : 'bg-white text-studio-700 border-studio-200 hover:border-studio-400'
                  }`}
                >
                  <span className="block text-[11px] font-mono leading-tight">{r.label}</span>
                  <span className="block text-[8px] opacity-70 mt-0.5">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-1 border-t border-studio-200/60">
            <div className="flex items-center justify-between text-xs text-studio-600">
              <span className="text-[11px] font-mono">Fine-tune Corner Radius:</span>
              <span className="text-[11px] font-mono font-bold">{currentRadius}px</span>
            </div>
            <input
              type="range"
              min="0"
              max="28"
              value={currentRadius}
              onChange={(e) => onChangeCustomTheme('borderRadius', Number(e.target.value))}
              className="w-full accent-studio-900 cursor-pointer h-1.5 bg-studio-200 rounded-lg appearance-none"
            />
          </div>

          <div className="space-y-1.5 pt-1 border-t border-studio-200/60">
            <label className="text-xs font-medium text-studio-700">Border Line Width</label>
            <div className="grid grid-cols-2 xs:grid-cols-4 gap-1.5">
              {[
                { label: 'None', width: 0 },
                { label: 'Thin (1px)', width: 1 },
                { label: 'Medium (2px)', width: 2 },
                { label: 'Bold (4px)', width: 4 },
              ].map((bw) => (
                <button
                  key={bw.label}
                  type="button"
                  onClick={() => {
                    onChangeCustomTheme('borderWidth', bw.width);
                    onChangeCustomTheme('innerBorder', bw.width > 0);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                    (customTheme.borderWidth !== undefined ? customTheme.borderWidth : 1) === bw.width
                      ? 'bg-studio-900 text-white font-bold'
                      : 'bg-white border border-studio-200 text-studio-700'
                  }`}
                >
                  {bw.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Custom Colors Adjustments */
        <div className="space-y-3.5 bg-studio-50/70 p-3 rounded-2xl border border-studio-200">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-studio-700 flex items-center justify-between">
              <span>Studio Background Color</span>
              <span className="font-mono text-[10px] text-studio-400">
                {customTheme.bgColor || '#FAF9F6'}
              </span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {customColors.map((c) => (
                <button
                  key={`bg-${c}`}
                  onClick={() => {
                    onChangeCustomTheme('bgType', 'color');
                    onChangeCustomTheme('bgValue', c);
                    onChangeCustomTheme('bgColor', c);
                  }}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full border border-black/10 shadow-2xs active:scale-90 transition-transform ${
                    (customTheme.bgColor || '#FAF9F6') === c ? 'ring-2 ring-studio-900 ring-offset-1' : ''
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-studio-700 flex items-center justify-between">
              <span>Photo Frame / Border Color</span>
              <span className="font-mono text-[10px] text-studio-400">
                {customTheme.frameColor || '#FFFFFF'}
              </span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {customColors.map((c) => (
                <button
                  key={`frame-${c}`}
                  onClick={() => onChangeCustomTheme('frameColor', c)}
                  style={{ backgroundColor: c }}
                  className={`w-6 h-6 rounded-full border border-black/10 shadow-2xs active:scale-90 transition-transform ${
                    (customTheme.frameColor || '#FFFFFF') === c ? 'ring-2 ring-studio-900 ring-offset-1' : ''
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
