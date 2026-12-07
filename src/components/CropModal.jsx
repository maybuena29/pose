import React, { useState, useRef, useEffect } from 'react';
import { X, Check, RotateCcw, Crop } from 'lucide-react';

const ASPECT_PRESETS = [
  { id: 'free', label: 'Free', ratio: null },
  { id: 'frame', label: 'Frame', ratio: 'frame' },
  { id: '1:1', label: '1:1', ratio: 1 },
  { id: '4:5', label: '4:5', ratio: 4 / 5 },
  { id: '3:4', label: '3:4', ratio: 3 / 4 },
  { id: '4:3', label: '4:3', ratio: 4 / 3 },
  { id: '16:9', label: '16:9', ratio: 16 / 9 },
];

export default function CropModal({
  photo,
  slotAspectRatio = 1,
  onApplyCrop,
  onResetCrop,
  onClose,
}) {
  const imageWrapRef = useRef(null);
  const [imgSize, setImgSize] = useState({ w: 1, h: 1 });
  const [selectedRatioId, setSelectedRatioId] = useState('free');

  const initialCrop = photo?.adjustments?.crop || { x: 0.05, y: 0.05, width: 0.9, height: 0.9 };
  const [crop, setCrop] = useState(initialCrop);

  const dragRef = useRef(null);

  useEffect(() => {
    if (!photo?.url) return;
    const img = new Image();
    img.onload = () => {
      setImgSize({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
    };
    img.src = photo.url;
  }, [photo?.url]);

  const getTargetRatio = (ratioId) => {
    const preset = ASPECT_PRESETS.find((r) => r.id === ratioId);
    if (!preset || !preset.ratio) return null;
    if (preset.ratio === 'frame') return slotAspectRatio || 1;
    return preset.ratio;
  };

  const handleSelectRatio = (ratioId) => {
    setSelectedRatioId(ratioId);
    const targetRatio = getTargetRatio(ratioId);
    if (!targetRatio) return;

    // Convert desired pixel ratio to normalized image coordinates
    const imgRatio = imgSize.w / imgSize.h;
    const normRatio = targetRatio / imgRatio;

    let newW = crop.width;
    let newH = newW / normRatio;
    if (newH > 0.95) {
      newH = 0.95;
      newW = newH * normRatio;
    }
    if (newW > 0.95) {
      newW = 0.95;
      newH = newW / normRatio;
    }

    const cx = crop.x + crop.width / 2;
    const cy = crop.y + crop.height / 2;
    const nx = Math.max(0, Math.min(1 - newW, cx - newW / 2));
    const ny = Math.max(0, Math.min(1 - newH, cy - newH / 2));

    setCrop({ x: nx, y: ny, width: newW, height: newH });
  };

  const startDrag = (e, mode, corner = null) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = imageWrapRef.current?.getBoundingClientRect();
    if (!rect) return;

    dragRef.current = {
      mode,
      corner,
      startX: e.clientX,
      startY: e.clientY,
      rectW: rect.width,
      rectH: rect.height,
      initCrop: { ...crop },
    };

    const onMove = (moveEvt) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (moveEvt.clientX - d.startX) / d.rectW;
      const dy = (moveEvt.clientY - d.startY) / d.rectH;
      const c = d.initCrop;
      const minSize = 0.1;

      if (d.mode === 'move') {
        const nx = Math.max(0, Math.min(1 - c.width, c.x + dx));
        const ny = Math.max(0, Math.min(1 - c.height, c.y + dy));
        setCrop({ ...c, x: nx, y: ny });
      } else if (d.mode === 'resize') {
        let nx = c.x;
        let ny = c.y;
        let nw = c.width;
        let nh = c.height;

        if (d.corner.includes('r')) {
          nw = Math.max(minSize, Math.min(1 - c.x, c.width + dx));
        }
        if (d.corner.includes('l')) {
          const maxLeft = c.x + c.width - minSize;
          nx = Math.max(0, Math.min(maxLeft, c.x + dx));
          nw = c.x + c.width - nx;
        }
        if (d.corner.includes('b')) {
          nh = Math.max(minSize, Math.min(1 - c.y, c.height + dy));
        }
        if (d.corner.includes('t')) {
          const maxTop = c.y + c.height - minSize;
          ny = Math.max(0, Math.min(maxTop, c.y + dy));
          nh = c.y + c.height - ny;
        }

        const lockedRatio = getTargetRatio(selectedRatioId);
        if (lockedRatio) {
          const imgRatio = imgSize.w / imgSize.h;
          const normRatio = lockedRatio / imgRatio;
          nh = nw / normRatio;
          if (ny + nh > 1) {
            nh = 1 - ny;
            nw = nh * normRatio;
          }
        }

        setCrop({ x: nx, y: ny, width: nw, height: nh });
      }
    };

    const onUp = () => {
      dragRef.current = null;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl border border-studio-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-studio-200">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-studio-800" />
            <h3 className="font-serif font-bold text-base text-studio-900">Crop Photo</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-studio-100 text-studio-500"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Crop Canvas Area */}
        <div className="flex-1 bg-studio-950 p-4 flex items-center justify-center overflow-hidden min-h-[260px]">
          <div
            ref={imageWrapRef}
            className="relative inline-block max-w-full max-h-[50dvh] select-none touch-none"
          >
            <img
              src={photo?.url}
              alt="Crop target"
              draggable={false}
              className="max-w-full max-h-[50dvh] object-contain block pointer-events-none"
            />

            {/* Darkened outer mask using 4 strips */}
            <div
              style={{
                left: `${crop.x * 100}%`,
                top: `${crop.y * 100}%`,
                width: `${crop.width * 100}%`,
                height: `${crop.height * 100}%`,
                boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.55)',
              }}
              onPointerDown={(e) => startDrag(e, 'move')}
              className="absolute border-2 border-white cursor-move touch-none"
            >
              {/* Rule-of-thirds grid */}
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-40">
                <div className="border-r border-b border-white" />
                <div className="border-r border-b border-white" />
                <div className="border-b border-white" />
                <div className="border-r border-b border-white" />
                <div className="border-r border-b border-white" />
                <div className="border-b border-white" />
                <div className="border-r border-white" />
                <div className="border-r border-white" />
                <div />
              </div>

              {/* 4 Corner Resize Handles */}
              {[
                { key: 'tl', pos: '-top-2 -left-2 cursor-nwse-resize' },
                { key: 'tr', pos: '-top-2 -right-2 cursor-nesw-resize' },
                { key: 'bl', pos: '-bottom-2 -left-2 cursor-nesw-resize' },
                { key: 'br', pos: '-bottom-2 -right-2 cursor-nwse-resize' },
              ].map((h) => (
                <div
                  key={h.key}
                  onPointerDown={(e) => startDrag(e, 'resize', h.key)}
                  className={`absolute ${h.pos} w-4 h-4 rounded-full bg-white border-2 border-studio-900 shadow-md touch-none`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Aspect Ratio Presets */}
        <div className="px-4 py-3 border-t border-studio-200 bg-studio-50 space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar touch-pan-x">
            {ASPECT_PRESETS.map((r) => (
              <button
                key={r.id}
                onClick={() => handleSelectRatio(r.id)}
                className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-mono transition-all ${
                  selectedRatioId === r.id
                    ? 'bg-studio-900 text-white font-semibold'
                    : 'bg-white border border-studio-200 text-studio-600 hover:border-studio-400'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => {
                onResetCrop();
                onClose();
              }}
              className="px-3 py-2 rounded-xl border border-studio-200 bg-white hover:bg-studio-100 text-xs font-medium text-studio-700 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-studio-200 bg-white hover:bg-studio-100 text-xs font-medium text-studio-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onApplyCrop(crop);
                  onClose();
                }}
                className="px-5 py-2 rounded-xl bg-studio-900 hover:bg-studio-800 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xs"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply Crop</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
