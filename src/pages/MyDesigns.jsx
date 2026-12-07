import React from 'react';
import { Heart, Sparkles, Download, Printer, Trash2, ShieldCheck, ArrowRight, Camera, UploadCloud } from 'lucide-react';
import { downloadCompositionImage, exportToPdf } from '../utils/canvasExport';
import { printComposition } from '../utils/printUtils';

export default function MyDesigns({ 
  sessionDesigns = [], 
  onClearSessionDesigns, 
  onLoadDesignToStudio,
  onOpenStudio 
}) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-8 pb-20 text-left">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-studio-200">
        <div>
          <h1 className="font-serif font-bold text-2xl sm:text-4xl text-studio-900 flex items-center gap-2">
            <Heart className="w-6 h-6 text-rosewood" />
            My Session Designs
          </h1>
          <p className="text-xs sm:text-sm text-studio-500 mt-1">
            Designs created during your active visit. Stored purely in temporary device memory.
          </p>
        </div>

        {sessionDesigns.length > 0 && (
          <button
            onClick={onClearSessionDesigns}
            className="self-start sm:self-auto px-3.5 py-1.5 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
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
              Create a 4-cut strip or photo booth collage in Studio. Once you download or print, your creations appear here for quick access.
            </p>
          </div>
          <button
            onClick={onOpenStudio}
            className="py-2.5 px-6 rounded-full bg-studio-900 text-white font-medium text-xs inline-flex items-center gap-2 hover:bg-studio-800 active:scale-95 transition-all shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Open Studio</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {sessionDesigns.map((design, index) => (
            <div
              key={design.id || index}
              className="bg-white rounded-3xl p-4 border border-studio-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between text-xs mb-2 text-studio-500 font-mono">
                  <span>Design #{index + 1}</span>
                  <span>{new Date(design.timestamp || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>

                <div className="w-full aspect-[2/3] bg-studio-100 rounded-2xl overflow-hidden flex items-center justify-center border border-studio-200/80 p-2">
                  <p className="font-serif font-black tracking-widest text-xs text-studio-700 text-center uppercase">
                    {design.caption || 'POSE.'}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => downloadCompositionImage(design, 'png')}
                    className="py-2 px-3 rounded-xl bg-studio-900 text-white text-xs font-medium flex items-center justify-center gap-1 hover:bg-studio-800 active:scale-95 transition-all"
                  >
                    <Download className="w-3 h-3" />
                    <span>PNG</span>
                  </button>
                  <button
                    onClick={() => exportToPdf(design)}
                    className="py-2 px-3 rounded-xl bg-studio-100 text-studio-900 text-xs font-medium flex items-center justify-center gap-1 border border-studio-200 hover:bg-studio-200 active:scale-95 transition-all"
                  >
                    <span>PDF</span>
                  </button>
                </div>

                <button
                  onClick={() => printComposition(design)}
                  className="w-full py-2 px-3 rounded-xl bg-white border border-studio-300 text-studio-800 text-xs font-medium flex items-center justify-center gap-1 hover:bg-studio-50 active:scale-95 transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Directly</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
