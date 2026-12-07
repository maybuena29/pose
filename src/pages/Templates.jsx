import React, { useState, useMemo, useEffect } from 'react';
import { LAYOUTS, THEMES, THEME_COLLECTIONS } from '../utils/templatesData';
import { Sparkles, Search, Heart, LayoutTemplate, X, Star } from 'lucide-react';
import ScrollableTabs from '../components/ScrollableTabs';

const FAVORITES_KEY = 'pose_favorite_themes_v1';
const RECENT_KEY = 'pose_recent_themes_v1';

function readStorageArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorageArray(key, arr) {
  try {
    localStorage.setItem(key, JSON.stringify(arr));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export default function Templates({ onSelectTemplateWithTheme }) {
  const [selectedCollection, setSelectedCollection] = useState('all'); // 'all' | 'featured' | 'favorites' | 'recent' | 'seasonal' | 'celebration' | 'aesthetic' | 'essential' | 'layouts'
  const [selectedSubCollection, setSelectedSubCollection] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState(() => readStorageArray(FAVORITES_KEY));
  const [recentIds, setRecentIds] = useState(() => readStorageArray(RECENT_KEY));

  useEffect(() => {
    setSelectedSubCollection('all');
  }, [selectedCollection]);

  const toggleFavorite = (e, themeId) => {
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(themeId)
        ? prev.filter((id) => id !== themeId)
        : [themeId, ...prev];
      writeStorageArray(FAVORITES_KEY, next);
      return next;
    });
  };

  const handleApplyTheme = (layoutId, themeId) => {
    if (themeId) {
      setRecentIds((prev) => {
        const next = [themeId, ...prev.filter((id) => id !== themeId)].slice(0, 12);
        writeStorageArray(RECENT_KEY, next);
        return next;
      });
    }
    onSelectTemplateWithTheme(layoutId, themeId);
  };

  const subCollections = useMemo(() => {
    if (!['vintage', 'seasonal', 'celebration', 'aesthetic', 'essential'].includes(selectedCollection)) {
      return [];
    }
    const subs = new Set();
    THEMES.filter((t) => t.collection === selectedCollection).forEach((t) => {
      if (t.subCollection) subs.add(t.subCollection);
    });
    return ['all', ...Array.from(subs)];
  }, [selectedCollection]);

  const filteredThemes = useMemo(() => {
    if (selectedCollection === 'layouts') return [];
    const q = searchQuery.trim().toLowerCase();

    return THEMES.filter((t) => {
      if (selectedCollection === 'featured' && !t.featured) return false;
      if (selectedCollection === 'favorites' && !favorites.includes(t.id)) return false;
      if (selectedCollection === 'recent' && !recentIds.includes(t.id)) return false;
      if (['vintage', 'seasonal', 'celebration', 'aesthetic', 'essential'].includes(selectedCollection)) {
        if (t.collection !== selectedCollection) return false;
        if (selectedSubCollection !== 'all' && t.subCollection !== selectedSubCollection) return false;
      }

      if (q) {
        const haystack = [
          t.name,
          t.subCollection,
          t.category,
          t.defaultCaption,
          ...(t.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      if (selectedCollection === 'recent') {
        return recentIds.indexOf(a.id) - recentIds.indexOf(b.id);
      }
      return 0;
    });
  }, [selectedCollection, selectedSubCollection, searchQuery, favorites, recentIds]);

  const filteredLayouts = useMemo(() => {
    if (selectedCollection !== 'layouts') return [];
    const q = searchQuery.trim().toLowerCase();
    return LAYOUTS.filter((l) => {
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q)
      );
    });
  }, [selectedCollection, searchQuery]);

  const primaryTabs = [
    { id: 'all', label: `All Themes (${THEMES.length})` },
    { id: 'featured', label: '✨ Featured' },
    ...THEME_COLLECTIONS.filter((c) => c.id !== 'all'),
    { id: 'favorites', label: `♥ Favorites (${favorites.length})` },
    { id: 'recent', label: '🕒 Recently Used' },
    { id: 'layouts', label: `📐 Layouts (${LAYOUTS.length})` },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-8 py-6 space-y-6 pb-24">
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="text-left space-y-1">
          <h1 className="font-serif font-bold text-2xl sm:text-4xl text-studio-900">
            Template & Design Gallery
          </h1>
          <p className="text-xs sm:text-sm text-studio-500">
            {THEMES.length} curated themes & {LAYOUTS.length} studio layouts — seasonal, celebration, editorial & analog film.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-studio-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Christmas, Y2K, Vogue..."
            className="w-full pl-10 pr-8 py-2.5 rounded-full border border-studio-200 bg-white text-xs sm:text-sm text-studio-900 placeholder:text-studio-400 focus:outline-none focus:border-studio-900 shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-studio-400 hover:text-studio-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Primary Collection Tabs */}
      <ScrollableTabs>
        {primaryTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCollection(tab.id)}
            className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all select-none active:scale-95 ${
              selectedCollection === tab.id
                ? 'bg-studio-900 text-white shadow-xs font-semibold'
                : 'bg-white border border-studio-200 text-studio-600 hover:border-studio-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </ScrollableTabs>

      {/* Sub-collection Chips (when Seasonal / Celebration / Aesthetic active) */}
      {subCollections.length > 1 && (
        <ScrollableTabs>
          {subCollections.map((sub) => (
            <button
              key={sub}
              onClick={() => setSelectedSubCollection(sub)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition-all ${
                selectedSubCollection === sub
                  ? 'bg-studio-800 text-white'
                  : 'bg-studio-100 text-studio-600 hover:bg-studio-200'
              }`}
            >
              {sub === 'all' ? 'All Subcategories' : sub}
            </button>
          ))}
        </ScrollableTabs>
      )}

      {/* Themes Grid */}
      {selectedCollection !== 'layouts' && (
        <>
          {filteredThemes.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-3xl border border-dashed border-studio-300 space-y-2">
              <p className="font-serif font-bold text-lg text-studio-800">
                {selectedCollection === 'favorites'
                  ? 'No favorite templates yet'
                  : selectedCollection === 'recent'
                  ? 'No recently used templates yet'
                  : 'No matching templates found'}
              </p>
              <p className="text-xs text-studio-500">
                {selectedCollection === 'favorites'
                  ? 'Tap the heart icon on any template card to save it here.'
                  : 'Try another search keyword or browse All Themes.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {filteredThemes.map((theme) => {
                const layout = LAYOUTS.find((l) => l.id === theme.recommendedLayout) || LAYOUTS[0];
                const isFav = favorites.includes(theme.id);

                return (
                  <div
                    key={theme.id}
                    onClick={() => handleApplyTheme(layout.id, theme.id)}
                    className="bg-white rounded-3xl p-3.5 sm:p-4 border border-studio-200 hover:border-studio-900 hover:shadow-xl active:scale-[0.99] cursor-pointer transition-all flex flex-col justify-between group text-left relative"
                  >
                    {/* Favorite & New Badges */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        {theme.isNew && (
                          <span className="px-2 py-0.5 rounded-full bg-studio-900 text-white text-[9px] font-mono uppercase tracking-wider">
                            New
                          </span>
                        )}
                        {theme.featured && !theme.isNew && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-mono uppercase tracking-wider flex items-center gap-0.5">
                            <Star className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                            Featured
                          </span>
                        )}
                        {!theme.isNew && !theme.featured && (
                          <span className="px-2 py-0.5 rounded-full bg-studio-100 text-studio-600 text-[9px] font-mono truncate max-w-[110px]">
                            {theme.subCollection || theme.category}
                          </span>
                        )}
                      </div>

                      <button
                        onClick={(e) => toggleFavorite(e, theme.id)}
                        className="p-1.5 rounded-full hover:bg-studio-100 transition-colors"
                        title={isFav ? 'Remove from favorites' : 'Save to favorites'}
                      >
                        <Heart
                          className={`w-4 h-4 transition-colors ${
                            isFav ? 'fill-rosewood text-rosewood' : 'text-studio-300 hover:text-studio-500'
                          }`}
                        />
                      </button>
                    </div>

                    {/* Visual Mini Composition Mockup */}
                    <div
                      style={{
                        backgroundColor: theme.bgColor || '#FAF9F6',
                        backgroundImage: theme.bgType === 'gradient' ? theme.bgValue : 'none',
                      }}
                      className="relative w-full aspect-[2/3] rounded-2xl p-2.5 mb-3 overflow-hidden shadow-inner flex flex-col justify-between border border-black/10"
                    >
                      {/* Sprockets if film */}
                      {theme.hasSprockets && (
                        <div className="absolute inset-y-0 left-0.5 right-0.5 flex justify-between pointer-events-none opacity-80">
                          <div className="flex flex-col justify-around">
                            {[...Array(6)].map((_, i) => (
                              <div key={i} className="w-1.5 h-2.5 bg-black/80 rounded-[1px]" />
                            ))}
                          </div>
                          <div className="flex flex-col justify-around">
                            {[...Array(6)].map((_, i) => (
                              <div key={i} className="w-1.5 h-2.5 bg-black/80 rounded-[1px]" />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="relative w-full flex-1">
                        {layout.slots.map((s, idx) => (
                          <div
                            key={idx}
                            style={{
                              left: `${s.x * 100}%`,
                              top: `${s.y * 100}%`,
                              width: `${s.w * 100}%`,
                              height: `${s.h * 100}%`,
                              backgroundColor: theme.frameColor || '#FFFFFF',
                              borderRadius: `${Math.min(10, theme.borderRadius || 4)}px`,
                              borderColor: theme.innerBorderColor || 'rgba(0,0,0,0.08)',
                            }}
                            className="absolute border shadow-2xs flex items-center justify-center overflow-hidden"
                          >
                            <span className="font-mono text-[8px] opacity-30 font-semibold">
                              #{idx + 1}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Mockup Footer */}
                      <div
                        style={{ color: theme.textColor || '#141413' }}
                        className="pt-1.5 text-center flex flex-col items-center justify-center select-none"
                      >
                        <span className="font-serif font-black text-[8px] tracking-widest uppercase">
                          POSE.
                        </span>
                        {theme.defaultCaption && (
                          <span className="text-[7px] opacity-80 truncate max-w-full px-1">
                            {theme.defaultCaption}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Theme Details */}
                    <div className="space-y-2">
                      <div>
                        <h3 className="font-serif font-bold text-sm text-studio-900 truncate">
                          {theme.name}
                        </h3>
                        <p className="text-[10px] text-studio-500 font-mono truncate">
                          {layout.name}
                        </p>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApplyTheme(layout.id, theme.id);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-studio-900 text-white font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-studio-800 active:scale-95 transition-all shadow-xs"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Use Template</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Layouts-Only Grid */}
      {selectedCollection === 'layouts' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLayouts.map((layout) => {
            const matchingTheme = THEMES[0];
            return (
              <div
                key={layout.id}
                onClick={() => handleApplyTheme(layout.id, matchingTheme.id)}
                className="bg-white rounded-3xl p-5 border border-studio-200 hover:border-studio-900 hover:shadow-xl active:scale-[0.99] cursor-pointer transition-all flex flex-col justify-between group text-left"
              >
                <div className="relative w-full aspect-[2/3] bg-studio-100 rounded-2xl p-3 mb-4 overflow-hidden shadow-inner flex flex-col justify-between items-center border border-black/5">
                  <div className="relative w-full flex-1">
                    {layout.slots.map((s, idx) => (
                      <div
                        key={idx}
                        style={{
                          left: `${s.x * 100}%`,
                          top: `${s.y * 100}%`,
                          width: `${s.w * 100}%`,
                          height: `${s.h * 100}%`,
                        }}
                        className="absolute bg-white rounded-md border border-black/10 shadow-xs flex items-center justify-center overflow-hidden"
                      >
                        <span className="font-mono text-[9px] text-studio-400 font-semibold">
                          #{idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 text-center select-none">
                    <span className="font-serif font-black text-[9px] tracking-widest uppercase text-studio-900">
                      POSE.
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif font-bold text-base text-studio-900">
                        {layout.name}
                      </h3>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-studio-100 text-studio-700">
                        {layout.slotsCount} {layout.slotsCount === 1 ? 'Photo' : 'Photos'}
                      </span>
                    </div>
                    <p className="text-xs text-studio-500 mt-1 leading-relaxed">
                      {layout.description}
                    </p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApplyTheme(layout.id, matchingTheme.id);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-studio-900 text-white font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-studio-800 active:scale-95 transition-all shadow-xs"
                  >
                    <LayoutTemplate className="w-3.5 h-3.5" />
                    <span>Use This Layout</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
