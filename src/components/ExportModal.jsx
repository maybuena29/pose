import React, { useState } from 'react';
import { Download, Printer, FileText, Image as ImageIcon, X, Check, Loader2 } from 'lucide-react';
import { PRINT_SIZES } from '../utils/templatesData';
import { downloadCompositionImage, exportToPdf } from '../utils/canvasExport';
import { printComposition } from '../utils/printUtils';

export default function ExportModal({ options, onClose, onSavedToSession }) {
  const [selectedPrintSizeId, setSelectedPrintSizeId] = useState(
    options.printSizeId || 'strip_2x6'
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const currentSize = PRINT_SIZES.find((p) => p.id === selectedPrintSizeId) || PRINT_SIZES[0];

  const handleDownload = async (format) => {
    try {
      setIsProcessing(true);
      const exportOptions = {
        ...options,
        printSizeId: selectedPrintSizeId,
      };

      if (format === 'pdf') {
        await exportToPdf(exportOptions);
      } else {
        await downloadCompositionImage(exportOptions, format);
      }

      if (onSavedToSession) {
        onSavedToSession(exportOptions);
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
      await printComposition(exportOptions);

      if (onSavedToSession) {
        onSavedToSession(exportOptions);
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
            {PRINT_SIZES.map((size) => {
              const isSelected = selectedPrintSizeId === size.id;
              return (
                <button
                  key={size.id}
                  onClick={() => setSelectedPrintSizeId(size.id)}
                  className={`p-2.5 rounded-2xl border text-left transition-all ${
                    isSelected
                      ? 'border-studio-900 bg-studio-100/70 ring-1 ring-studio-900/20'
                      : 'border-studio-200 bg-white hover:border-studio-300'
                  }`}
                >
                  <p className="text-xs font-semibold text-studio-900 truncate">{size.name}</p>
                  <p className="text-[10px] font-mono text-studio-500 mt-0.5">
                    {size.canvasWidth} × {size.canvasHeight}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Success toast */}
        {successMessage && (
          <div className="mt-3 p-2.5 bg-emerald-50 text-emerald-800 text-xs rounded-xl flex items-center gap-2 border border-emerald-200">
            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            onClick={() => handleDownload('png')}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-900 text-white font-medium text-xs flex items-center justify-center gap-1.5 hover:bg-studio-800 active:scale-95 transition-all disabled:opacity-50"
          >
            {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>PNG</span>
          </button>

          <button
            onClick={() => handleDownload('jpg')}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-100 hover:bg-studio-200/80 text-studio-900 font-medium text-xs flex items-center justify-center gap-1.5 border border-studio-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <ImageIcon className="w-4 h-4 text-studio-600" />
            <span>JPG</span>
          </button>

          <button
            onClick={() => handleDownload('pdf')}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-100 hover:bg-studio-200/80 text-studio-900 font-medium text-xs flex items-center justify-center gap-1.5 border border-studio-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <FileText className="w-4 h-4 text-rosewood" />
            <span>PDF</span>
          </button>

          <button
            onClick={handlePrint}
            disabled={isProcessing}
            className="py-3 px-3 rounded-2xl bg-studio-100 hover:bg-studio-200/80 text-studio-900 font-medium text-xs flex items-center justify-center gap-1.5 border border-studio-200 active:scale-95 transition-all disabled:opacity-50"
          >
            <Printer className="w-4 h-4 text-studio-700" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
}
