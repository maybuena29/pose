import React, { useRef, useState } from 'react';
import { BACKGROUND_PATTERNS, BACKGROUND_CATEGORIES } from '../utils/backgroundsData';
import { UploadCloud, Check, Image as ImageIcon } from 'lucide-react';
import { createTrackedBlobUrl, isAllowedRasterImageFile } from '../utils/privacyUtils';
import ScrollableTabs from './ScrollableTabs';

export default function BackgroundSelector({
  currentTheme = {},
  onChangeBackground,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [uploadError, setUploadError] = useState(null);
  const bgFileInputRef = useRef(null);

  const customColors = [
    '#FAF9F6', '#FFFFFF', '#141413', '#24211E', 
    '#FDF0F4', '#FAF0F2', '#FFF8E7', '#F0F7F4', 
    '#EBE7DF', '#D4B996', '#98A892', '#C58F8B',
    '#87CEEB', '#E0C3FC', '#FFD1D1', '#1C1A17'
  ];

  const handleCustomBgUpload = (e) => {
    setUploadError(null);
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (!isAllowedRasterImageFile(file)) {
        setUploadError('Unsupported format. Please choose a JPG, PNG, or WebP image.');
        e.target.value = '';
        return;
      }
      const url = createTrackedBlobUrl(file);
      onChangeBackground({
        type: 'image',
        value: url,
        name: file.name
      });
      e.target.value = '';
    }
  };

  const filteredPatterns = activeTab === 'all'
    ? BACKGROUND_PATTERNS
    : BACKGROUND_PATTERNS.filter((p) => p.category === activeTab);

  return (
    <div className="space-y-4">
      <input
        ref={bgFileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/jpg"
        onChange={handleCustomBgUpload}
        className="hidden"
      />

      {/* Upload Custom Image Banner */}
      <div 
        onClick={() => bgFileInputRef.current?.click()}
        className="p-3 bg-studio-100 hover:bg-studio-200/70 border border-dashed border-studio-300 hover:border-studio-500 rounded-2xl flex items-center justify-between cursor-pointer transition-all active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white shadow-xs flex items-center justify-center text-studio-700">
            <UploadCloud className="w-5 h-5" />
          </div>
          <div className="text-left">
            <p className="text-xs font-bold text-studio-900 leading-tight">
              Upload Custom Background
            </p>
            <p className="text-[10px] text-studio-500 font-mono">
              Use any abstract art or photo from device
            </p>
          </div>
        </div>
        <span className="text-[10px] uppercase font-mono font-bold px-2 py-1 bg-white rounded-lg text-studio-800 shadow-2xs">
          Browse
        </span>
      </div>

      {uploadError && (
        <p className="text-[11px] text-red-600 font-medium px-1">{uploadError}</p>
      )}

      {/* If custom image background is currently applied */}
      {currentTheme.bgType === 'image' && (
        <div className="flex items-center justify-between p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
          <span className="font-medium truncate">
            Custom Image Background Active
          </span>
          <button
            onClick={() => onChangeBackground({ type: 'color', value: '#FAF9F6' })}
            className="text-emerald-700 hover:text-emerald-900 font-mono text-[10px] underline ml-2"
          >
            Reset
          </button>
        </div>
      )}

      {/* Pattern Category Pills */}
      <ScrollableTabs>
        {BACKGROUND_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveTab(cat.id)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all select-none active:scale-95 ${
              activeTab === cat.id
                ? 'bg-studio-900 text-white shadow-xs font-semibold'
                : 'bg-studio-100 text-studio-600 hover:bg-studio-200'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </ScrollableTabs>

      {/* Background Patterns & Aura Grid */}
      <div className="grid grid-cols-2 gap-2.5 max-h-64 md:max-h-none overflow-y-auto md:overflow-visible thin-scrollbar pr-1 pb-2">
        {filteredPatterns.map((pat) => {
          const isSelected = currentTheme.bgPatternId === pat.id;

          const previewStyle = pat.type === 'gradient'
            ? { backgroundImage: pat.preview || pat.css }
            : pat.type === 'svg'
            ? { 
                backgroundColor: pat.preview && pat.preview.startsWith('#') ? pat.preview : '#FAF8F5',
                backgroundImage: `url("${pat.url}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'repeat'
              }
            : { backgroundColor: pat.preview || '#FAF8F5' };

          return (
            <div
              key={pat.id}
              onClick={() => {
                onChangeBackground({
                  type: pat.type,
                  value: pat.type === 'gradient' ? pat.css : pat.url,
                  patternId: pat.id,
                  textColor: pat.textColor,
                  frameColor: pat.frameColor,
                  overlayType: pat.overlayType || null,
                });
              }}
              className={`p-2 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                isSelected
                  ? 'border-studio-900 ring-2 ring-studio-900/10 shadow-xs'
                  : 'border-studio-200 hover:border-studio-400'
              }`}
            >
              {/* Pattern preview square */}
              <div 
                style={previewStyle}
                className="w-full aspect-[4/3] rounded-xl mb-1.5 border border-black/10 shadow-inner relative flex items-center justify-center overflow-hidden"
              >
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-studio-900 text-white flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                )}
              </div>

              <p className="text-xs font-semibold text-studio-900 truncate">
                {pat.name}
              </p>
            </div>
          );
        })}
      </div>

      {/* Solid Studio Colors Grid */}
      <div className="pt-2 border-t border-studio-200 space-y-1.5">
        <label className="text-xs font-medium text-studio-700">Solid Studio Colors</label>
        <div className="flex flex-wrap gap-1.5">
          {customColors.map((c) => (
            <button
              key={`color-${c}`}
              onClick={() => onChangeBackground({ type: 'color', value: c })}
              style={{ backgroundColor: c }}
              className={`w-6 h-6 rounded-full border border-black/15 shadow-2xs active:scale-90 transition-transform ${
                currentTheme.bgColor === c && currentTheme.bgType !== 'pattern' && currentTheme.bgType !== 'gradient' && currentTheme.bgType !== 'image'
                  ? 'ring-2 ring-studio-900 ring-offset-1'
                  : ''
              }`}
            />
          ))}
        </div>
      </div>

    </div>
  );
}
