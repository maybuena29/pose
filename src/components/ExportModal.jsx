import React, { useState, useEffect } from 'react';
import { Download, Printer, FileText, Image as ImageIcon, X, Check, Loader2, Sparkles, AlertTriangle } from 'lucide-react';
import { PRINT_SIZES, LAYOUTS } from '../utils/templatesData';
import { downloadCompositionImage, exportToPdf } from '../utils/canvasExport';
import { printComposition } from '../utils/printUtils';

function parseRatio(str) {
  if (!str || typeof str !== 'string') return 2 / 3;
  const parts = str.split('/').map((s) => parseFloat(s.trim()));
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) return parts[0] / parts[1];
  return 2 / 3;
}

export default function ExportModal({ options, onClose, onSavedToSession }) {
  const activeLayout = LAYOUTS.find((l) => l.id === options.layoutId);
  const recommendedPrintSizeId = options.printSizeId || activeLayout?.defaultPrintSize || 'strip_2x6';
  const layoutAspectRatio = parseRatio(options.layoutAspectRatio || activeLayout?.aspectRatio);

  const [selectedPrintSizeId, setSelectedPrintSizeId] = useState(recommendedPrintSizeId);
  const [saveAsNew, setSaveAsNew] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    setSelectedPrintSizeId(recommendedPrintSizeId);
  }, [recommendedPrintSizeId, options.layoutId, options.themeId]);

  const currentSize = PRINT_SIZES.find((p) => p.id === selectedPrintSizeId) || PRINT_SIZES[0];
  const recommendedSize = PRINT_SIZES.find((p) => p.id === recommendedPrintSizeId) || PRINT_SIZES[0];
  const sizeAspectRatio = parseRatio(currentSize.aspectRatio);
  const isAspectMismatch =
    selectedPrintSizeId !== recommendedPrintSizeId &&
    Math.abs(layoutAspectRatio - sizeAspectRatio) / Math.max(0.1, layoutAspectRatio) > 0.14;

  // Put the Recommended Print Size first so users see the exact match immediately
  const orderedPrintSizes = [
    ...PRINT_SIZES.filter((s) => s.id === recommendedPrintSizeId),
    ...PRINT_SIZES.filter((s) => s.id !== recommendedPrintSizeId),
  ];

  const handleDownload = async (format) => {
    try {
      setIsProcessing(true);
      const exportOptions = {
        ...options,
        printSizeId: selectedPrintSizeId,
      };

      const exportResult = format === 'pdf'
        ? await exportToPdf(exportOptions)
        : await downloadCompositionImage(exportOptions, format);

      if (onSavedToSession) {
        onSavedToSession({
          ...exportOptions,
          saveAsNew,
          previewUrl: exportResult?.previewUrl || null,
        });
      }

      setSuccessMessage(`Saved ${format.toUpperCase()} (${currentSize.canvasWidth}×${currentSize.canvasHeight}px)`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Export error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePrint = async () => {
    try {
      setIsProcessing(true);
      const exportOptions = {
        ...options,
        printSizeId: selectedPrintSizeId,
      };
      const printResult = await printComposition(exportOptions);

      if (onSavedToSession) {
        onSavedToSession({
          ...exportOptions,
          saveAsNew,
          previewUrl: printResult?.previewUrl || null,
        });
      }
    } catch (err) {
      console.error('Print error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 shadow-2xl border border-studio-200 text-left relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-studio-200/80">
          <h3 className="font-serif font-bold text-lg text-studio-900">
            Export & Print
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-studio-100 text-studio-400 hover:text-studio-700 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Paper Size Selector */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-studio-800">Print Size</span>
            <span className="font-mono text-studio-500 text-[11px]">
              {currentSize.canvasWidth} × {currentSize.canvasHeight} px · 300 DPI
            </span>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 gap-2">
            {orderedPrintSizes.map((size) => {
              const isSelected = selectedPrintSizeId === size.id;
              const isRecommended = size.id === recommendedPrintSizeId;
              return (
                <button
                  key={size.id}
                  onClick={() => setSelectedPrintSizeId(size.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all relative ${
                    isSelected
                      ? 'border-studio-900 bg-studio-100/70 ring-1 ring-studio-900/20'
                      : 'border-studio-200 bg-white hover:border-studio-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-xs font-semibold text-studio-900 truncate">{size.name}</p>
                    {isRecommended && (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded-full bg-rosewood/15 text-rosewood text-[9px] font-bold uppercase tracking-wide flex-shrink-0">
                        Best
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-mono text-studio-500 mt-0.5">
                    {size.canvasWidth} × {size.canvasHeight}
                  </p>
                </button>
              );
            })}
          </div>

          {isAspectMismatch && (
            <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] text-amber-900 flex items-start justify-between gap-2">
              <div className="flex items-start gap-1.5 leading-snug">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                <span>
                  Aspect ratio differs from <strong>{activeLayout?.name || 'this layout'}</strong>. Margins may appear to keep items aligned.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPrintSizeId(recommendedPrintSizeId)}
                className="px-2 py-1 rounded-lg bg-amber-900 text-white text-[10px] font-semibold flex-shrink-0 hover:bg-amber-800 transition-colors"
              >
                Use {recommendedSize.name.split(' (')[0]}
              </button>
            </div>
          )}
        </div>

        {/* Success toast */}
        {successMessage && (
          <div className="mt-3 p-2.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2 border border-emerald-200">
            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Optional Copy Toggle when editing an existing session design */}
        {options.sessionDesignId && (
          <label className="mt-4 flex items-center gap-2 text-xs text-studio-700 bg-studio-50 border border-studio-200/80 rounded-xl px-3 py-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={saveAsNew}
              onChange={(e) => setSaveAsNew(e.target.checked)}
              className="w-3.5 h-3.5 rounded accent-studio-900 cursor-pointer"
            />
            <span>Save as a new separate card in Session Designs</span>
          </label>
        )}

        {/* Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            onClick={() => handleDownload('png')}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-900 text-white font-medium text-xs flex items-center justify-center hover:bg-studio-800 active:scale-95 transition-all disabled:opacity-50"
          >
            <span>{isProcessing ? 'Exporting...' : 'PNG'}</span>
          </button>

          <button
            onClick={() => handleDownload('jpg')}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-100 hover:bg-studio-200/80 text-studio-900 font-medium text-xs flex items-center justify-center border border-studio-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <span>JPG</span>
          </button>

          <button
            onClick={() => handleDownload('pdf')}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-100 hover:bg-studio-200/80 text-studio-900 font-medium text-xs flex items-center justify-center border border-studio-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <span>PDF</span>
          </button>

          <button
            onClick={handlePrint}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-100 hover:bg-studio-200/80 text-studio-900 font-medium text-xs flex items-center justify-center border border-studio-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
