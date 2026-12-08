import React from 'react';
import { 
  Sun, Contrast, Droplet, Eye, RotateCw, FlipHorizontal, FlipVertical, 
  RotateCcw, Thermometer, Wind, CircleDot,
  Move, ZoomIn, Crop, Trash2
} from 'lucide-react';
import { DEFAULT_ADJUSTMENTS } from '../utils/imageProcessing';

export default function AdjustmentPanel({
  adjustments = DEFAULT_ADJUSTMENTS,
  onChangeAdjustment,
  onResetAdjustments,
  setIsComparingOriginal,
  onOpenCropModal,
  onRemovePhoto,
  applyToAll = true,
  onToggleApplyToAll,
  selectedSlotIndex = 0,
}) {
  const sliders = [
    { key: 'zoom', label: 'Photo Zoom', icon: ZoomIn, min: 0.3, max: 3.5, step: 0.1, isZoom: true },
    { key: 'panX', label: 'Horizontal Position (X)', icon: Move, min: -100, max: 100, step: 1 },
    { key: 'panY', label: 'Vertical Position (Y)', icon: Move, min: -100, max: 100, step: 1 },
    { key: 'brightness', label: 'Brightness', icon: Sun, min: -100, max: 100, step: 1 },
    { key: 'contrast', label: 'Contrast', icon: Contrast, min: -100, max: 100, step: 1 },
    { key: 'saturation', label: 'Saturation', icon: Droplet, min: -100, max: 100, step: 1 },
    { key: 'exposure', label: 'Exposure', icon: Sun, min: -100, max: 100, step: 1 },
    { key: 'temperature', label: 'Warmth / Tint', icon: Thermometer, min: -100, max: 100, step: 1 },
    { key: 'grain', label: 'Film Grain', icon: Wind, min: 0, max: 100, step: 1 },
    { key: 'blur', label: 'Soft Blur', icon: CircleDot, min: 0, max: 15, step: 0.5 },
    { key: 'vignette', label: 'Vignette', icon: CircleDot, min: 0, max: 100, step: 1 },
  ];

  const handleRotate = () => {
    const current = adjustments.rotate || 0;
    const next = (current + 90) % 360;
    onChangeAdjustment('rotate', next);
  };

  const handleFlipH = () => {
    onChangeAdjustment('flipH', !adjustments.flipH);
  };

  const handleFlipV = () => {
    onChangeAdjustment('flipV', !adjustments.flipV);
  };

  const handleResetFraming = () => {
    onChangeAdjustment('panX', 0);
    onChangeAdjustment('panY', 0);
    onChangeAdjustment('zoom', 1);
  };

  return (
    <div className="space-y-3.5">
      {/* Scope Toggle: Apply color/adjustments to Whole Layout vs This Slot Only */}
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
      
      {/* Quick Action Bar: Rotate, Flip, Reset Framing, Compare & Reset All */}
      <div className="flex items-center justify-between gap-1.5 p-2 bg-studio-100/80 rounded-2xl border border-studio-200">
        <div className="flex items-center gap-1">
          <button
            onClick={handleRotate}
            className="p-2 rounded-xl bg-white hover:bg-studio-50 text-studio-700 shadow-xs active:scale-95 transition-all"
            title="Rotate 90 degrees"
          >
            <RotateCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleFlipH}
            className={`p-2 rounded-xl shadow-xs active:scale-95 transition-all ${
              adjustments.flipH ? 'bg-studio-900 text-white' : 'bg-white hover:bg-studio-50 text-studio-700'
            }`}
            title="Flip Horizontal"
          >
            <FlipHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={handleFlipV}
            className={`p-2 rounded-xl shadow-xs active:scale-95 transition-all ${
              adjustments.flipV ? 'bg-studio-900 text-white' : 'bg-white hover:bg-studio-50 text-studio-700'
            }`}
            title="Flip Vertical"
          >
            <FlipVertical className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetFraming}
            className="p-2 rounded-xl bg-white hover:bg-studio-50 text-studio-700 shadow-xs active:scale-95 transition-all"
            title="Reset Pan & Zoom Framing"
          >
            <Move className="w-4 h-4" />
          </button>
          {onOpenCropModal && (
            <button
              onClick={onOpenCropModal}
              className={`p-2 rounded-xl shadow-xs active:scale-95 transition-all ${
                adjustments.crop ? 'bg-studio-900 text-white' : 'bg-white hover:bg-studio-50 text-studio-700'
              }`}
              title="Crop Photo"
            >
              <Crop className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Hold to Compare */}
          <button
            onMouseDown={() => setIsComparingOriginal(true)}
            onMouseUp={() => setIsComparingOriginal(false)}
            onTouchStart={() => setIsComparingOriginal(true)}
            onTouchEnd={() => setIsComparingOriginal(false)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-studio-50 text-studio-700 text-xs font-medium shadow-xs active:bg-studio-900 active:text-white transition-all select-none"
            title="Hold to view original photo"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Compare</span>
          </button>

          {/* Reset All */}
          <button
            onClick={onResetAdjustments}
            className="p-1.5 text-studio-400 hover:text-studio-700 rounded-xl hover:bg-studio-200/60 transition-colors"
            title="Reset all adjustments"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-[10px] text-studio-500 font-mono">
        💡 Tip: You can also drag the photo directly inside its slot to pan, and zoom in/out!
      </p>

      {/* Sliders List */}
      <div className="space-y-3 max-h-72 md:max-h-none overflow-y-auto md:overflow-visible thin-scrollbar pr-1 pb-4">
        {sliders.map((s) => {
          const Icon = s.icon;
          const val = adjustments[s.key] !== undefined ? adjustments[s.key] : (s.isZoom ? 1 : 0);

          return (
            <div key={s.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs text-studio-700">
                <span className="flex items-center gap-1.5 font-medium">
                  <Icon className="w-3.5 h-3.5 text-studio-400" />
                  {s.label}
                </span>
                <span className="font-mono text-studio-900 font-semibold">
                  {s.isZoom ? `${val}x` : val}
                </span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={val}
                onChange={(e) => onChangeAdjustment(s.key, Number(e.target.value))}
                className="w-full accent-studio-900 cursor-pointer h-1.5 bg-studio-200 rounded-lg appearance-none"
              />
            </div>
          );
        })}
      </div>

      {/* Remove Photo from current slot */}
      {onRemovePhoto && (
        <button
          onClick={onRemovePhoto}
          className="w-full py-2.5 px-3 rounded-xl border border-red-200/80 bg-red-50/70 hover:bg-red-100 text-red-600 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all active:scale-98 shadow-xs"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Remove Photo from this Slot</span>
        </button>
      )}

    </div>
  );
}
