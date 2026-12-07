import React, { useState, useMemo } from 'react';
import { THEMES, THEME_COLLECTIONS } from '../utils/templatesData';
import { Check, Search } from 'lucide-react';
import ScrollableTabs from './ScrollableTabs';

export default function ThemeSelector({
  currentThemeId = 'minimalist',
  onSelectTheme,
  customTheme = {},
  onChangeCustomTheme,
}) {
  const [activeTab, setActiveTab] = useState('themes'); // 'themes' | 'borders' | 'custom'
  const [selectedCollection, setSelectedCollection] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const customColors = [
    '#FAF9F6', '#FFFFFF', '#141413', '#24211E',
    '#FDF0F4', '#FAF0F2', '#FFF8E7', '#F0F7F4',
    '#EBE7DF', '#D4B996', '#98A892', '#C58F8B'
  ];

  const currentRadius = customTheme.borderRadius !== undefined ? customTheme.borderRadius : 6;

  const filteredThemes = useMemo(() => {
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
          Themes ({THEMES.length})
        </button>
        <button
          onClick={() => setActiveTab('borders')}
          className={`flex-1 py-1.5 rounded-lg transition-all ${
            activeTab === 'borders' ? 'bg-white text-studio-900 shadow-xs font-semibold' : 'text-studio-500 hover:text-studio-800'
          }`}
        >
          Borders & Radius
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

          {/* Collection Filter Pills */}
          <ScrollableTabs>
            {THEME_COLLECTIONS.map((col) => (
              <button
                key={col.id}
                onClick={() => setSelectedCollection(col.id)}
                className={`flex-shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                  selectedCollection === col.id
                    ? 'bg-studio-900 text-white font-semibold'
                    : 'bg-studio-100 text-studio-600 hover:bg-studio-200'
                }`}
              >
                {col.label}
              </button>
            ))}
          </ScrollableTabs>

          <div className="grid grid-cols-2 gap-2.5 max-h-64 md:max-h-none overflow-y-auto md:overflow-visible thin-scrollbar pr-1 pb-4">
            {filteredThemes.map((theme) => {
              const isSelected = currentThemeId === theme.id;

              return (
                <div
                  key={theme.id}
                  onClick={() => onSelectTheme(theme.id)}
                  className={`p-2.5 rounded-2xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-studio-900 bg-studio-100/60 ring-2 ring-studio-900/10 shadow-xs'
                      : 'border-studio-200 bg-white hover:border-studio-400'
                  }`}
                >
                  {/* Visual Palette Dots */}
                  <div className="flex items-center gap-1.5 mb-2">
                    <span
                      style={{
                        backgroundColor: theme.bgColor,
                        backgroundImage: theme.bgType === 'gradient' ? theme.bgValue : 'none',
                      }}
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                    />
                    <span
                      style={{ backgroundColor: theme.frameColor }}
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                    />
                    <span
                      style={{ backgroundColor: theme.textColor }}
                      className="w-4 h-4 rounded-full border border-black/10 shadow-xs"
                    />
                    {isSelected && (
                      <div className="ml-auto w-4 h-4 rounded-full bg-studio-900 text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-studio-900 leading-tight truncate">
                    {theme.name}
                  </p>
                  <p className="text-[10px] text-studio-500 mt-0.5 truncate font-mono">
                    {theme.subCollection || theme.category}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      ) : activeTab === 'borders' ? (
        /* Dedicated Frame Borders & Corner Roundness Controls */
        <div className="space-y-4 bg-studio-50/70 p-3.5 rounded-2xl border border-studio-200">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-studio-800 font-medium">
              <span>Corner Style (Radius)</span>
              <span className="font-mono text-studio-900 font-bold">{currentRadius}px</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[
                { label: 'Sharp (0)', value: 0, desc: 'Classic Square' },
                { label: 'Subtle (4)', value: 4, desc: 'Minimal' },
                { label: 'Round (10)', value: 10, desc: 'Korean Booth' },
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
            <div className="grid grid-cols-4 gap-1.5">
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
