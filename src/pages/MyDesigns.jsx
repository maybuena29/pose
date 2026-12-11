import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { downloadCompositionImage, exportToPdf, renderCompositionToCanvas, createCanvasPreviewUrl } from '../utils/canvasExport';
import { printComposition } from '../utils/printUtils';
import { LAYOUTS, THEMES } from '../utils/templatesData';
import TemplateMiniPreview from '../components/TemplateMiniPreview';

function SessionDesignThumb({ design, matchedLayout, mergedTheme }) {
  const [src, setSrc] = useState(design.previewUrl || null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setSrc(design.previewUrl || null);
    setFailed(false);
  }, [design.previewUrl, design.timestamp]);

  useEffect(() => {
    if (src && !failed) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const canvas = await renderCompositionToCanvas(design);
        const generatedUrl = await createCanvasPreviewUrl(canvas);
        canvas.width = 0;
        canvas.height = 0;
        if (!cancelled && generatedUrl) {
          setSrc(generatedUrl);
          setFailed(false);
        }
      } catch {
        // Fallback to TemplateMiniPreview on error
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [src, failed, design]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={design.layoutName || design.caption || 'Saved design'}
        onError={() => setFailed(true)}
        className="max-w-full max-h-full w-auto h-auto object-contain shadow-md ring-1 ring-black/10 transition-transform duration-200 group-hover:scale-[1.02]"
      />
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <TemplateMiniPreview layout={matchedLayout} theme={mergedTheme} />
    </div>
  );
}

export default function MyDesigns({ 
  sessionDesigns = [], 
  onClearSessionDesigns,
  onRemoveDesign,
  onLoadDesignToStudio,
  onOpenStudio 
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-8 pb-20 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-studio-200">
        <div>
          <h1 className="font-serif font-bold text-2xl sm:text-4xl text-studio-900">
            My Session Designs
          </h1>
          <p className="text-xs sm:text-sm text-studio-500 mt-1">
            Designs created during your active visit. Stored purely in temporary device memory.
          </p>
        </div>

        {sessionDesigns.length > 0 && (
          <button
            onClick={onClearSessionDesigns}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium transition-colors touch-manipulation"
          >
            <span>Clear Session</span>
          </button>
        )}
      </div>

      {/* Privacy Notice Box */}
      <div className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <p className="font-semibold">Temporary In-Memory Storage</p>
          <p className="text-amber-800/80 mt-0.5">
            To guarantee your absolute privacy, POSE. never uploads your creations to a server or stores them in permanent databases. These designs will disappear when you close or refresh this browser tab. Be sure to download or print your favorites!
          </p>
        </div>
      </div>

      {/* Designs Grid or Empty State */}
      {sessionDesigns.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white rounded-3xl border border-dashed border-studio-300 space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-studio-100 flex items-center justify-center text-studio-400">
            <Sparkles className="w-8 h-8" />
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-studio-900">
              No exported designs yet
            </h3>
            <p className="text-xs text-studio-500 max-w-sm mx-auto mt-1">
              Create a strip or photo booth collage in Studio. Once you download or print, your saved designs appear here so you can re-edit or re-export anytime.
            </p>
          </div>
          <button
            onClick={onOpenStudio}
            className="py-2.5 px-6 rounded-full bg-studio-900 text-white font-medium text-xs inline-flex items-center hover:bg-studio-800 active:scale-95 transition-all shadow-sm touch-manipulation"
          >
            <span>Open Studio</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {sessionDesigns.map((design, index) => {
            const matchedLayout = LAYOUTS.find((l) => l.id === design.layoutId) || LAYOUTS[0];
            const baseTheme = THEMES.find((t) => t.id === design.themeId) || THEMES[0];
            const mergedTheme = { ...baseTheme, ...(design.customThemeSettings || {}) };

            return (
              <div
                key={design.id || index}
                className="bg-white rounded-3xl p-4 border border-studio-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs mb-2 text-studio-500 font-mono">
                    <span className="truncate font-semibold text-studio-700">
                      #{sessionDesigns.length - index} · {design.layoutName || matchedLayout.name}
                    </span>
                    <span className="flex-shrink-0">
                      {new Date(design.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  {/* Clickable Rendered Layout Preview */}
                  <button
                    type="button"
                    onClick={() => onLoadDesignToStudio?.(design)}
                    style={{
                      backgroundImage: 'radial-gradient(rgba(20, 20, 19, 0.08) 1px, transparent 1px)',
                      backgroundSize: '14px 14px',
                    }}
                    className="w-full aspect-[2/3] bg-[#E8E4DC] rounded-2xl overflow-hidden flex items-center justify-center border border-studio-200/90 p-3 relative group cursor-pointer touch-manipulation"
                    title="Click to reopen and edit in Studio"
                  >
                    <SessionDesignThumb
                      design={design}
                      matchedLayout={matchedLayout}
                      mergedTheme={mergedTheme}
                    />
                    <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-studio-900/85 text-white text-[10px] font-medium opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shadow-sm">
                      Tap to Edit
                    </span>
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => onLoadDesignToStudio?.(design)}
                    className="w-full py-2.5 px-3 rounded-xl bg-studio-900 text-white text-xs font-semibold flex items-center justify-center hover:bg-studio-800 active:scale-95 transition-all touch-manipulation"
                  >
                    <span>Edit in Studio</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => downloadCompositionImage(design, 'png')}
                      className="py-2 px-3 rounded-xl bg-studio-100 text-studio-900 text-xs font-medium flex items-center justify-center border border-studio-200 hover:bg-studio-200 active:scale-95 transition-all touch-manipulation"
                    >
                      <span>PNG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportToPdf(design)}
                      className="py-2 px-3 rounded-xl bg-studio-100 text-studio-900 text-xs font-medium flex items-center justify-center border border-studio-200 hover:bg-studio-200 active:scale-95 transition-all touch-manipulation"
                    >
                      <span>PDF</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => printComposition(design)}
                      className="py-2 px-3 rounded-xl bg-white border border-studio-300 text-studio-800 text-xs font-medium flex items-center justify-center hover:bg-studio-50 active:scale-95 transition-all touch-manipulation"
                    >
                      <span>Print Directly</span>
                    </button>
                    {onRemoveDesign && (
                      <button
                        type="button"
                        onClick={() => onRemoveDesign(design.id, index)}
                        className="py-2 px-3 rounded-xl bg-white border border-red-200 text-red-600 text-xs font-medium flex items-center justify-center hover:bg-red-50 active:scale-95 transition-all touch-manipulation"
                        title="Remove saved design"
                      >
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
