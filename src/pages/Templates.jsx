import React, { useState, useMemo, useEffect } from 'react';
import { LAYOUTS, THEMES, THEME_COLLECTIONS } from '../utils/templatesData';
import { Search, Heart, X } from 'lucide-react';
import ScrollableTabs from '../components/ScrollableTabs';
import TemplateMiniPreview from '../components/TemplateMiniPreview';
import {
  formatShotCountLabel,
  getAvailableShotCounts,
  useProgressiveVisible,
  ProgressiveGridSentinel,
} from '../components/ProgressiveLoader';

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
  const [selectedShotCount, setSelectedShotCount] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState(() => readStorageArray(FAVORITES_KEY));
  const [recentIds, setRecentIds] = useState(() => readStorageArray(RECENT_KEY));

  useEffect(() => {
    setSelectedSubCollection('all');
    setSelectedShotCount('all');
  }, [selectedCollection]);

  const layoutMap = useMemo(() => {
    const map = new Map();
    LAYOUTS.forEach((l) => map.set(l.id, l));
    return map;
  }, []);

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

  const collectionIds = useMemo(
    () => THEME_COLLECTIONS.map((c) => c.id).filter((id) => id !== 'all'),
    []
  );

  const subCollections = useMemo(() => {
    if (!collectionIds.includes(selectedCollection)) {
      return [];
    }
    const subs = new Set();
    THEMES.filter((t) => t.collection === selectedCollection).forEach((t) => {
      if (t.subCollection) subs.add(t.subCollection);
    });
    return ['all', ...Array.from(subs)];
  }, [selectedCollection, collectionIds]);

  const baseThemes = useMemo(() => {
    if (selectedCollection === 'layouts') return [];
    const q = searchQuery.trim().toLowerCase();

    return THEMES.filter((t) => {
      if (selectedCollection === 'featured' && !t.featured) return false;
      if (selectedCollection === 'favorites' && !favorites.includes(t.id)) return false;
      if (selectedCollection === 'recent' && !recentIds.includes(t.id)) return false;
      if (collectionIds.includes(selectedCollection)) {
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
  }, [selectedCollection, selectedSubCollection, searchQuery, favorites, recentIds, collectionIds]);

  const baseLayouts = useMemo(() => {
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

  const availableShotCounts = useMemo(() => (
    selectedCollection === 'layouts'
      ? getAvailableShotCounts(baseLayouts, (l) => l.slotsCount)
      : getAvailableShotCounts(baseThemes, (t) => (layoutMap.get(t.recommendedLayout) || LAYOUTS[0])?.slotsCount)
  ), [selectedCollection, baseLayouts, baseThemes, layoutMap]);

  const filteredThemes = useMemo(() => {
    if (selectedShotCount === 'all') return baseThemes;
    return baseThemes.filter((t) => {
      const matched = layoutMap.get(t.recommendedLayout) || LAYOUTS[0];
      return matched?.slotsCount === selectedShotCount;
    });
  }, [baseThemes, selectedShotCount, layoutMap]);

  const filteredLayouts = useMemo(() => {
    if (selectedShotCount === 'all') return baseLayouts;
    return baseLayouts.filter((l) => l.slotsCount === selectedShotCount);
  }, [baseLayouts, selectedShotCount]);

  const activeTotalCount = selectedCollection === 'layouts' ? filteredLayouts.length : filteredThemes.length;
  const { visibleCount, hasMore, sentinelRef, showMore } = useProgressiveVisible(
    activeTotalCount,
    `${selectedCollection}-${selectedSubCollection}-${selectedShotCount}-${searchQuery}`,
    16
  );
  const visibleThemes = useMemo(() => filteredThemes.slice(0, visibleCount), [filteredThemes, visibleCount]);
  const visibleLayouts = useMemo(() => filteredLayouts.slice(0, visibleCount), [filteredLayouts, visibleCount]);

  const primaryTabs = [
    { id: 'all', label: `All Themes (${THEMES.length})` },
    { id: 'featured', label: 'Featured' },
    ...THEME_COLLECTIONS.filter((c) => c.id !== 'all'),
    { id: 'favorites', label: `Favorites (${favorites.length})` },
    { id: 'recent', label: 'Recently Used' },
    { id: 'layouts', label: `Layouts (${LAYOUTS.length})` },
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

      {/* Primary Gallery Navigation (Clean underline navigation bar) */}
      <ScrollableTabs className="border-b border-studio-200">
        {primaryTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedCollection(tab.id)}
            className={`flex-shrink-0 px-3 py-2.5 border-b-2 text-xs whitespace-nowrap transition-colors select-none ${
              selectedCollection === tab.id
                ? 'border-studio-900 text-studio-900 font-semibold'
                : 'border-transparent text-studio-500 hover:text-studio-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </ScrollableTabs>

      {/* Secondary Sub-Navigation & Photo-Count Filter Bar */}
      {(subCollections.length > 1 || availableShotCounts.length > 1 || activeTotalCount > 0) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {subCollections.length > 1 ? (
            <div className="flex items-center gap-1 p-1 bg-studio-100 rounded-xl overflow-x-auto no-scrollbar max-w-full">
              {subCollections.map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubCollection(sub)}
                  className={`flex-shrink-0 px-3 py-1 rounded-lg text-[11px] whitespace-nowrap transition-colors ${
                    selectedSubCollection === sub
                      ? 'bg-white text-studio-900 font-semibold shadow-xs'
                      : 'text-studio-600 hover:text-studio-900'
                  }`}
                >
                  {sub === 'all' ? 'All Subcategories' : sub}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-xs font-mono text-studio-500 text-left">
              Showing {activeTotalCount} {selectedCollection === 'layouts' ? 'layouts' : 'themes'}
            </p>
          )}

          {/* Photo Count Filter Control */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            {availableShotCounts.length > 1 && (
              <label className="flex items-center gap-1.5 text-xs text-studio-600 bg-white border border-studio-200 rounded-xl px-2.5 py-1.5 touch-manipulation">
                <span className="text-[10px] font-mono uppercase tracking-wider text-studio-400">
                  Photos:
                </span>
                <select
                  value={selectedShotCount === 'all' ? 'all' : String(selectedShotCount)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setSelectedShotCount(v === 'all' ? 'all' : Number(v));
                  }}
                  className="bg-transparent text-xs font-medium text-studio-900 focus:outline-none cursor-pointer touch-manipulation"
                >
                  <option value="all">All</option>
                  {availableShotCounts.map((count) => (
                    <option key={count} value={String(count)}>
                      {formatShotCountLabel(count)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {(selectedShotCount !== 'all' || selectedSubCollection !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedShotCount('all');
                  setSelectedSubCollection('all');
                  setSearchQuery('');
                }}
                className="text-[11px] font-mono text-studio-600 underline hover:text-studio-900"
              >
                Reset
              </button>
            )}
          </div>
        </div>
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
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {visibleThemes.map((theme) => {
                const layout = layoutMap.get(theme.recommendedLayout) || LAYOUTS[0];
                const isFav = favorites.includes(theme.id);

                return (
                  <div
                    key={theme.id}
                    onClick={() => handleApplyTheme(layout.id, theme.id)}
                    style={{ contentVisibility: 'auto', containIntrinsicSize: '200px 320px' }}
                    className="bg-white rounded-2xl sm:rounded-3xl p-2.5 sm:p-4 border border-studio-200 hover:border-studio-900 cursor-pointer transition-colors flex flex-col justify-between group text-left relative touch-manipulation"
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
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-mono uppercase tracking-wider">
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

                    {/* Real Proportion Miniature Composition Preview */}
                    <div className="mb-3">
                      <TemplateMiniPreview layout={layout} theme={theme} />
                    </div>

                    {/* Theme Details */}
                    <div className="space-y-2">
                      <div>
                        <h3 className="font-serif font-bold text-sm text-studio-900 truncate">
                          {theme.name}
                        </h3>
                        <p className="text-[10px] text-studio-500 font-mono truncate">
                          {formatShotCountLabel(layout.slotsCount)} · {layout.name}
                        </p>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApplyTheme(layout.id, theme.id);
                        }}
                        className="w-full py-2 px-3 rounded-xl bg-studio-900 text-white font-medium text-xs flex items-center justify-center hover:bg-studio-800 active:scale-95 transition-all shadow-xs"
                      >
                        <span>Use Template</span>
                      </button>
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
          )}
        </>
      )}

      {/* Layouts-Only Grid */}
      {selectedCollection === 'layouts' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleLayouts.map((layout) => {
            const matchingTheme = THEMES[0];
            return (
              <div
                key={layout.id}
                onClick={() => handleApplyTheme(layout.id, matchingTheme.id)}
                style={{ contentVisibility: 'auto', containIntrinsicSize: '260px 360px' }}
                className="bg-white rounded-3xl p-5 border border-studio-200 hover:border-studio-900 cursor-pointer transition-colors flex flex-col justify-between group text-left"
              >
                <div className="mb-4">
                  <TemplateMiniPreview layout={layout} theme={matchingTheme} />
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
                    className="w-full py-2.5 px-4 rounded-xl bg-studio-900 text-white font-medium text-xs flex items-center justify-center hover:bg-studio-800 active:scale-95 transition-all shadow-xs"
                  >
                    <span>Use This Layout</span>
                  </button>
                </div>
              </div>
            );
          })}
          <ProgressiveGridSentinel
            hasMore={hasMore}
            sentinelRef={sentinelRef}
            onShowMore={showMore}
            remaining={filteredLayouts.length - visibleLayouts.length}
          />
        </div>
      )}
    </div>
  );
}
