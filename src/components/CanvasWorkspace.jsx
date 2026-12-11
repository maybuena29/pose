import React, { useRef, useState, useCallback, useEffect } from 'react';
import { 
  ZoomIn, ZoomOut, Maximize2, Move, RotateCw, RotateCcw, 
  Trash2, Plus, Crop, Copy, ClipboardPaste, ArrowUp, ArrowDown, RefreshCw
} from 'lucide-react';
import { LAYOUTS, THEMES, NEWSPAPER_COPY, WANTED_GRUNGE_SPECKS, getEffectiveSheetRadius, getLocalDateParts, getCalendarGridData, RECEIPT_QR_MATRIX, GAZETTE_CROSSWORD_CELLS, getPolaroidMatBox } from '../utils/templatesData';
import { buildCssFilter, PRESETS } from '../utils/imageProcessing';
import { createTrackedBlobUrl, isAllowedRasterImageFile } from '../utils/privacyUtils';
import { NEWSPRINT_SPECKLES } from '../utils/newspaperArtwork';

export default function CanvasWorkspace({
  layoutId = 'strip_4',
  themeId = 'minimalist',
  photos = [],
  selectedSlotIndex = 0,
  onSelectSlot,
  onUpdatePhotoAdjustment,
  onRemovePhotoFromSlot,
  onDropPhotoToSlot,
  interactionMode = 'photo', // 'photo' | 'frame'
  slotOverrides = {},
  extraFrames = [],
  hasCopiedPhoto = false,
  hasCopiedFrame = false,
  onCopySlot,
  onPasteToSlot,
  onUpdateSlotOverride,
  onResetSlotOverride,
  onDeleteFrame,
  onOpenCropModal,
  caption = null,
  captionSize = 13,
  dateText = '',
  showDate = true,
  showBarcode = true,
  showLogo = true,
  logoPosition = 'bottom',
  stickers = [],
  selectedStickerId = null,
  onSelectSticker = null,
  onUpdateSticker,
  onRemoveSticker,
  onDuplicateSticker,
  onMoveStickerLayer,
  onTriggerUploadOrCamera,
  isComparingOriginal = false,
  customTheme = {},
  isMobileSheetOpen = false,
}) {
  const containerRef = useRef(null);
  const layout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];
  const theme = { ...(THEMES.find((t) => t.id === themeId) || THEMES[0]), ...customTheme };
  const effectiveSlots = [...layout.slots, ...extraFrames].map((s, idx) =>
    slotOverrides && slotOverrides[idx] ? { ...s, ...slotOverrides[idx] } : s
  );

  const [zoomScale, setZoomScale] = useState(1);
  const [internalStickerId, setInternalStickerId] = useState(null);
  const activeStickerId = onSelectSticker ? selectedStickerId : internalStickerId;
  const setActiveStickerId = onSelectSticker || setInternalStickerId;
  const [containerWidth, setContainerWidth] = useState(360);
  const [containerHeight, setContainerHeight] = useState(540);
  const [croppedPreviews, setCroppedPreviews] = useState({});
  const [pixelatedPreviews, setPixelatedPreviews] = useState({});
  const [photoDimensions, setPhotoDimensions] = useState({});
  const [alignGuides, setAlignGuides] = useState({
    canvasX: null,
    canvasY: null,
    slotIndex: null,
    slotCenterX: false,
    slotCenterY: false,
  });

  // Canva-style soft, non-forced alignment helpers
  const clearAlignGuides = () =>
    setAlignGuides({ canvasX: null, canvasY: null, slotIndex: null, slotCenterX: false, slotCenterY: false });

  const getAlignmentTargets = (excludeSlotIndex = null) => {
    const xTargets = [0.5];
    const yTargets = [0.5];
    effectiveSlots.forEach((s, idx) => {
      if (idx === excludeSlotIndex || s?.deleted) return;
      xTargets.push(s.x, s.x + s.w / 2, s.x + s.w);
      yTargets.push(s.y, s.y + s.h / 2, s.y + s.h);
    });
    return { xTargets, yTargets };
  };

  const snapFramePosition = (slotIndex, rawX, rawY, w, h) => {
    const tol = 0.012;
    const { xTargets, yTargets } = getAlignmentTargets(slotIndex);

    let nx = rawX;
    let ny = rawY;
    let gx = null;
    let gy = null;

    let bestDx = tol;
    xTargets.forEach((tx) => {
      [
        { val: rawX, apply: tx },
        { val: rawX + w / 2, apply: tx - w / 2 },
        { val: rawX + w, apply: tx - w },
      ].forEach((cand) => {
        const d = Math.abs(cand.val - tx);
        if (d < bestDx) {
          bestDx = d;
          nx = Math.max(0, Math.min(1 - w, cand.apply));
          gx = tx;
        }
      });
    });

    let bestDy = tol;
    yTargets.forEach((ty) => {
      [
        { val: rawY, apply: ty },
        { val: rawY + h / 2, apply: ty - h / 2 },
        { val: rawY + h, apply: ty - h },
      ].forEach((cand) => {
        const d = Math.abs(cand.val - ty);
        if (d < bestDy) {
          bestDy = d;
          ny = Math.max(0, Math.min(1 - h, cand.apply));
          gy = ty;
        }
      });
    });

    return { nx, ny, gx, gy };
  };

  const snapFrameResize = (slotIndex, nx, ny, nw, nh, dir, minW, minH) => {
    const tol = 0.012;
    const { xTargets, yTargets } = getAlignmentTargets(slotIndex);
    let rx = nx;
    let ry = ny;
    let rw = nw;
    let rh = nh;
    let gx = null;
    let gy = null;

    if (dir.includes('e')) {
      let bestDx = tol;
      xTargets.forEach((tx) => {
        const d = Math.abs(nx + nw - tx);
        if (d < bestDx && tx - nx >= minW && tx <= 1) {
          bestDx = d;
          rw = tx - nx;
          gx = tx;
        }
      });
    } else if (dir.includes('w')) {
      let bestDx = tol;
      const right = nx + nw;
      xTargets.forEach((tx) => {
        const d = Math.abs(nx - tx);
        if (d < bestDx && right - tx >= minW && tx >= 0) {
          bestDx = d;
          rx = tx;
          rw = right - tx;
          gx = tx;
        }
      });
    }

    if (dir.includes('s')) {
      let bestDy = tol;
      yTargets.forEach((ty) => {
        const d = Math.abs(ny + nh - ty);
        if (d < bestDy && ty - ny >= minH && ty <= 1) {
          bestDy = d;
          rh = ty - ny;
          gy = ty;
        }
      });
    } else if (dir.includes('n')) {
      let bestDy = tol;
      const bottom = ny + nh;
      yTargets.forEach((ty) => {
        const d = Math.abs(ny - ty);
        if (d < bestDy && bottom - ty >= minH && ty >= 0) {
          bestDy = d;
          ry = ty;
          rh = bottom - ty;
          gy = ty;
        }
      });
    }

    return { nx: rx, ny: ry, nw: rw, nh: rh, gx, gy };
  };

  const snapStickerPosition = (rawX, rawY) => {
    const tol = 0.015;
    const xTargets = [0.5];
    const yTargets = [0.5];
    effectiveSlots.forEach((s) => {
      if (s?.deleted) return;
      xTargets.push(s.x + s.w / 2);
      yTargets.push(s.y + s.h / 2);
    });
    let nx = rawX;
    let ny = rawY;
    let gx = null;
    let gy = null;
    xTargets.forEach((tx) => {
      if (Math.abs(rawX - tx) < tol) {
        nx = tx;
        gx = tx;
      }
    });
    yTargets.forEach((ty) => {
      if (Math.abs(rawY - ty) < tol) {
        ny = ty;
        gy = ty;
      }
    });
    return { nx, ny, gx, gy };
  };

  const snapPanCenter = (val) => (Math.abs(val) <= 2.5 ? 0 : val);

  // Track exact rendered width of composition container so preview & 300 DPI export scale identically
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.width > 0) {
          setContainerWidth(entry.contentRect.width);
          setContainerHeight(entry.contentRect.height || entry.contentRect.width * 1.5);
        }
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Generate crisp non-destructive cropped preview URLs when photo.adjustments.crop changes
  useEffect(() => {
    let cancelled = false;
    photos.forEach((photo) => {
      const crop = photo?.adjustments?.crop;
      if (!photo?.url || !crop || !crop.width || !crop.height) return;
      const cacheKey = `${photo.url}_${crop.x.toFixed(4)}_${crop.y.toFixed(4)}_${crop.width.toFixed(4)}_${crop.height.toFixed(4)}`;
      if (croppedPreviews[photo.id]?.key === cacheKey) return;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        const imgW = img.naturalWidth || img.width;
        const imgH = img.naturalHeight || img.height;
        const sx = crop.x * imgW;
        const sy = crop.y * imgH;
        const sw = Math.max(1, crop.width * imgW);
        const sh = Math.max(1, crop.height * imgH);
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(sw * scale));
        c.height = Math.max(1, Math.round(sh * scale));
        const cx = c.getContext('2d');
        cx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.9);
        c.width = 0;
        c.height = 0;
        if (!cancelled) {
          setCroppedPreviews((prev) => ({
            ...prev,
            [photo.id]: { key: cacheKey, url: dataUrl },
          }));
        }
      };
      img.src = photo.url;
    });
    return () => {
      cancelled = true;
    };
  }, [photos, croppedPreviews]);

  // Generate crisp pixelated previews for low-res / digicam / VHS filters
  useEffect(() => {
    let cancelled = false;
    photos.forEach((photo) => {
      if (!photo?.url) return;
      const preset = PRESETS.find((p) => p.id === (photo.presetId || 'original'));
      const lowRes = preset?.effects?.lowRes;
      const intensity = (photo.adjustments?.filterIntensity ?? 100) / 100;
      if (!lowRes || intensity <= 0.2) return;

      const crop = photo.adjustments?.crop;
      const baseKey = crop
        ? `${photo.url}_${crop.x.toFixed(3)}_${crop.y.toFixed(3)}_${crop.width.toFixed(3)}_${crop.height.toFixed(3)}`
        : photo.url;
      const cacheKey = `${baseKey}_${preset.id}_${lowRes.pixelScale}`;
      if (pixelatedPreviews[photo.id]?.key === cacheKey) return;

      const srcUrl = (crop && croppedPreviews[photo.id]?.url) || photo.url;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        const imgW = img.naturalWidth || img.width;
        const imgH = img.naturalHeight || img.height;
        const targetW = Math.max(20, Math.round(220 * lowRes.pixelScale));
        const targetH = Math.max(20, Math.round(targetW * (imgH / Math.max(1, imgW))));
        const c = document.createElement('canvas');
        c.width = targetW;
        c.height = targetH;
        const cx = c.getContext('2d');
        cx.imageSmoothingEnabled = false;
        cx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = c.toDataURL('image/png');
        c.width = 0;
        c.height = 0;
        if (!cancelled) {
          setPixelatedPreviews((prev) => ({
            ...prev,
            [photo.id]: { key: cacheKey, url: dataUrl },
          }));
        }
      };
      img.src = srcUrl;
    });
    return () => {
      cancelled = true;
    };
  }, [photos, croppedPreviews, pixelatedPreviews]);

  // Multi-touch pinch & pan gesture tracking for photo slots
  const gestureRef = useRef({
    activeSlot: null,
    mode: null, // 'touch_pinch' | 'touch_pan' | 'mouse_pan'
    initDistance: 0,
    initZoom: 1,
    startX: 0,
    startY: 0,
    initPanX: 0,
    initPanY: 0,
    slotW: 200,
    slotH: 200,
  });

  // Dragging states for stickers
  const dragRef = useRef({
    type: null,
    id: null,
    startX: 0,
    startY: 0,
    initStkX: 0,
    initStkY: 0,
    containerW: 1,
    containerH: 1,
  });

  const [isDraggingNow, setIsDraggingNow] = useState(false);
  const [dragOverSlot, setDragOverSlot] = useState(null);

  // 1. Photo & Frame Gesture Handlers
  const handleSlotTouchStart = (e, slotIndex) => {
    if (e.target.closest('[data-frame-control]')) return;
    onSelectSlot(slotIndex);

    // Frame movement mode
    if (interactionMode === 'frame' && e.touches.length === 1) {
      const t0 = e.touches[0];
      const rect = containerRef.current?.getBoundingClientRect();
      const slot = effectiveSlots[slotIndex];
      gestureRef.current = {
        activeSlot: slotIndex,
        mode: 'frame_touch_move',
        startX: t0.clientX,
        startY: t0.clientY,
        initSlotX: slot.x,
        initSlotY: slot.y,
        slotW: slot.w,
        slotH: slot.h,
        containerW: rect?.width || 360,
        containerH: rect?.height || 540,
      };
      setIsDraggingNow(true);
      return;
    }

    const photo = photos[slotIndex];
    if (!photo || !photo.url) return;

    const slotElement = e.currentTarget;
    const rect = slotElement.getBoundingClientRect();
    const currentZoom = photo.adjustments?.zoom || 1;
    const currentPanX = photo.adjustments?.panX || 0;
    const currentPanY = photo.adjustments?.panY || 0;

    if (e.touches.length === 2) {
      // 2-finger Pinch-to-Zoom & Midpoint Pan
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;

      gestureRef.current = {
        activeSlot: slotIndex,
        mode: 'touch_pinch',
        initDistance: Math.max(dist, 10),
        initZoom: currentZoom,
        startX: midX,
        startY: midY,
        initPanX: currentPanX,
        initPanY: currentPanY,
        slotW: rect.width || 200,
        slotH: rect.height || 200,
      };
      setIsDraggingNow(true);
    } else if (e.touches.length === 1) {
      // 1-finger Pan
      const t0 = e.touches[0];
      gestureRef.current = {
        activeSlot: slotIndex,
        mode: 'touch_pan',
        startX: t0.clientX,
        startY: t0.clientY,
        initPanX: currentPanX,
        initPanY: currentPanY,
        initZoom: currentZoom,
        slotW: rect.width || 200,
        slotH: rect.height || 200,
      };
      setIsDraggingNow(true);
    }
  };

  const handleSlotTouchMove = (e, slotIndex) => {
    if (gestureRef.current.activeSlot !== slotIndex) return;

    const g = gestureRef.current;

    if (g.mode === 'touch_pinch' && e.touches.length >= 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const scaleRatio = dist / g.initDistance;

      // Scale zoom smoothly between 0.3x and 3.5x (allows zooming out large photos!)
      const newZoom = Math.min(3.5, Math.max(0.3, +(g.initZoom * scaleRatio).toFixed(2)));

      // Midpoint pan delta while pinching
      const midX = (t0.clientX + t1.clientX) / 2;
      const midY = (t0.clientY + t1.clientY) / 2;
      const dx = midX - g.startX;
      const dy = midY - g.startY;

      const deltaPanX = (dx / (g.slotW * 0.5)) * 100;
      const deltaPanY = (dy / (g.slotH * 0.5)) * 100;
      const newPanX = Math.round(Math.max(-100, Math.min(100, g.initPanX + deltaPanX)));
      const newPanY = Math.round(Math.max(-100, Math.min(100, g.initPanY + deltaPanY)));

      if (onUpdatePhotoAdjustment) {
        onUpdatePhotoAdjustment(slotIndex, {
          zoom: newZoom,
          panX: newPanX,
          panY: newPanY,
        });
      }
    } else if (g.mode === 'frame_touch_move' && e.touches.length === 1) {
      const t0 = e.touches[0];
      const dx = (t0.clientX - g.startX) / g.containerW;
      const dy = (t0.clientY - g.startY) / g.containerH;
      const rawX = Math.max(0, Math.min(1 - g.slotW, g.initSlotX + dx));
      const rawY = Math.max(0, Math.min(1 - g.slotH, g.initSlotY + dy));
      const { nx, ny, gx, gy } = snapFramePosition(slotIndex, rawX, rawY, g.slotW, g.slotH);
      setAlignGuides({ canvasX: gx, canvasY: gy, slotIndex: null, slotCenterX: false, slotCenterY: false });
      onUpdateSlotOverride?.(slotIndex, { x: nx, y: ny });
    } else if (g.mode === 'touch_pan' && e.touches.length === 1) {
      const t0 = e.touches[0];
      const dx = t0.clientX - g.startX;
      const dy = t0.clientY - g.startY;

      const deltaPanX = (dx / (g.slotW || 200)) * 100;
      const deltaPanY = (dy / (g.slotH || 200)) * 100;
      const rawPanX = Math.round(Math.max(-80, Math.min(80, g.initPanX + deltaPanX)));
      const rawPanY = Math.round(Math.max(-80, Math.min(80, g.initPanY + deltaPanY)));
      const newPanX = snapPanCenter(rawPanX);
      const newPanY = snapPanCenter(rawPanY);
      setAlignGuides({
        canvasX: null,
        canvasY: null,
        slotIndex,
        slotCenterX: newPanX === 0,
        slotCenterY: newPanY === 0,
      });

      if (onUpdatePhotoAdjustment) {
        onUpdatePhotoAdjustment(slotIndex, {
          panX: newPanX,
          panY: newPanY,
        });
      }
    }
  };

  const handleSlotTouchEnd = () => {
    clearAlignGuides();
    if (gestureRef.current.activeSlot !== null) {
      gestureRef.current = {
        activeSlot: null,
        mode: null,
        initDistance: 0,
        initZoom: 1,
        startX: 0,
        startY: 0,
        initPanX: 0,
        initPanY: 0,
        slotW: 200,
        slotH: 200,
      };
      setIsDraggingNow(false);
    }
  };

  // Desktop Mouse Drag / Pan Handler (Supports both Move Photo and Move Frame modes)
  const handleSlotMouseDown = (e, slotIndex) => {
    if (e.button !== 0) return;
    if (e.target.closest('[data-frame-control]')) return;
    e.stopPropagation();
    onSelectSlot(slotIndex);

    if (interactionMode === 'frame') {
      const rect = containerRef.current?.getBoundingClientRect();
      const slot = effectiveSlots[slotIndex];
      const startX = e.clientX;
      const startY = e.clientY;
      const cW = rect?.width || 360;
      const cH = rect?.height || 540;
      setIsDraggingNow(true);

      const onMove = (moveEvt) => {
        const dx = (moveEvt.clientX - startX) / cW;
        const dy = (moveEvt.clientY - startY) / cH;
        const rawX = Math.max(0, Math.min(1 - slot.w, slot.x + dx));
        const rawY = Math.max(0, Math.min(1 - slot.h, slot.y + dy));
        const { nx, ny, gx, gy } = snapFramePosition(slotIndex, rawX, rawY, slot.w, slot.h);
        setAlignGuides({ canvasX: gx, canvasY: gy, slotIndex: null, slotCenterX: false, slotCenterY: false });
        onUpdateSlotOverride?.(slotIndex, { x: nx, y: ny });
      };
      const onUp = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        clearAlignGuides();
        setIsDraggingNow(false);
      };
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      return;
    }

    const photo = photos[slotIndex];
    if (!photo || !photo.url) return;

    const slotElement = e.currentTarget;
    const rect = slotElement.getBoundingClientRect();

    gestureRef.current = {
      activeSlot: slotIndex,
      mode: 'mouse_pan',
      startX: e.clientX,
      startY: e.clientY,
      initPanX: photo.adjustments?.panX || 0,
      initPanY: photo.adjustments?.panY || 0,
      initZoom: photo.adjustments?.zoom || 1,
      slotW: rect.width || 200,
      slotH: rect.height || 200,
    };
    setIsDraggingNow(true);

    const onMouseMove = (moveEvt) => {
      if (gestureRef.current.activeSlot !== slotIndex || gestureRef.current.mode !== 'mouse_pan') return;
      const dx = moveEvt.clientX - gestureRef.current.startX;
      const dy = moveEvt.clientY - gestureRef.current.startY;
      const deltaPanX = (dx / (gestureRef.current.slotW || 200)) * 100;
      const deltaPanY = (dy / (gestureRef.current.slotH || 200)) * 100;
      const rawPanX = Math.round(Math.max(-80, Math.min(80, gestureRef.current.initPanX + deltaPanX)));
      const rawPanY = Math.round(Math.max(-80, Math.min(80, gestureRef.current.initPanY + deltaPanY)));
      const newPanX = snapPanCenter(rawPanX);
      const newPanY = snapPanCenter(rawPanY);
      setAlignGuides({
        canvasX: null,
        canvasY: null,
        slotIndex,
        slotCenterX: newPanX === 0,
        slotCenterY: newPanY === 0,
      });
      onUpdatePhotoAdjustment?.(slotIndex, { panX: newPanX, panY: newPanY });
    };

    const onMouseUp = () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      clearAlignGuides();
      gestureRef.current = { activeSlot: null, mode: null };
      setIsDraggingNow(false);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  };

  // Quick Photo Zoom in Slot
  const handleSlotZoom = useCallback((slotIndex, delta) => {
    const photo = photos[slotIndex];
    const currentZoom = photo?.adjustments?.zoom || 1;
    const nextZoom = Math.min(3.5, Math.max(0.3, +(currentZoom + delta).toFixed(1)));
    if (onUpdatePhotoAdjustment) {
      onUpdatePhotoAdjustment(slotIndex, { zoom: nextZoom });
    }
  }, [photos, onUpdatePhotoAdjustment]);

  // 8-direction Frame Resize Handler (corners + edges)
  const startFrameResize = (e, slotIndex, slot, dir) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    const cW = rect?.width || 360;
    const cH = rect?.height || 540;
    const startX = e.clientX;
    const startY = e.clientY;
    const initX = slot.x;
    const initY = slot.y;
    const initW = slot.w;
    const initH = slot.h;
    const minW = 0.12;
    const minH = 0.08;

    const onMove = (mEvt) => {
      const dx = (mEvt.clientX - startX) / cW;
      const dy = (mEvt.clientY - startY) / cH;
      let nx = initX;
      let ny = initY;
      let nw = initW;
      let nh = initH;

      if (dir.includes('e')) {
        nw = Math.max(minW, Math.min(1 - initX, initW + dx));
      }
      if (dir.includes('s')) {
        nh = Math.max(minH, Math.min(1 - initY, initH + dy));
      }
      if (dir.includes('w')) {
        const clampedX = Math.max(0, Math.min(initX + initW - minW, initX + dx));
        nw = initW + (initX - clampedX);
        nx = clampedX;
      }
      if (dir.includes('n')) {
        const clampedY = Math.max(0, Math.min(initY + initH - minH, initY + dy));
        nh = initH + (initY - clampedY);
        ny = clampedY;
      }

      const snapped = snapFrameResize(slotIndex, nx, ny, nw, nh, dir, minW, minH);
      setAlignGuides({
        canvasX: snapped.gx,
        canvasY: snapped.gy,
        slotIndex: null,
        slotCenterX: false,
        slotCenterY: false,
      });
      onUpdateSlotOverride?.(slotIndex, { x: snapped.nx, y: snapped.ny, w: snapped.nw, h: snapped.nh });
    };

    const onUp = () => {
      clearAlignGuides();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // Direct Drag-and-Drop onto Slot Containers
  const handleSlotDragOver = (e, slotIndex) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (dragOverSlot !== slotIndex) {
      setDragOverSlot(slotIndex);
    }
  };

  const handleSlotDragLeave = (e, slotIndex) => {
    e.preventDefault();
    e.stopPropagation();
    if (dragOverSlot === slotIndex && !e.currentTarget.contains(e.relatedTarget)) {
      setDragOverSlot(null);
    }
  };

  const handleSlotDrop = (e, slotIndex) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverSlot(null);
    if (!onDropPhotoToSlot) return;

    const sessionIndexStr = e.dataTransfer?.getData('text/pose-photo-index');
    if (sessionIndexStr !== undefined && sessionIndexStr !== '') {
      const sourceIndex = parseInt(sessionIndexStr, 10);
      if (!Number.isNaN(sourceIndex)) {
        onDropPhotoToSlot(slotIndex, { sourceIndex });
        return;
      }
    }

    const files = Array.from(e.dataTransfer?.files || []);
    const imageFile = files.find((f) => isAllowedRasterImageFile(f));
    if (imageFile) {
      const url = createTrackedBlobUrl(imageFile);
      const newPhoto = {
        id: `photo_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        url,
        name: imageFile.name,
        presetId: 'original',
        adjustments: {
          brightness: 0,
          contrast: 0,
          saturation: 0,
          warmth: 0,
          grain: 0,
          vignette: 0,
          fade: 0,
          zoom: 1,
          panX: 0,
          panY: 0,
          rotation: 0,
          flipH: false,
          flipV: false,
          filterIntensity: 100,
        },
      };
      onDropPhotoToSlot(slotIndex, { newPhoto });
    }
  };

  const handleSlotZoomRef = useRef(handleSlotZoom);
  handleSlotZoomRef.current = handleSlotZoom;

  // Non-passive wheel listener for smooth mouse-wheel zoom without passive event warnings
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const onNativeWheel = (e) => {
      const slotEl = e.target.closest('[data-slot-index]');
      if (!slotEl) return;
      e.preventDefault();
      const idx = Number(slotEl.getAttribute('data-slot-index'));
      if (!Number.isNaN(idx)) {
        handleSlotZoomRef.current(idx, e.deltaY < 0 ? 0.15 : -0.15);
      }
    };

    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => el.removeEventListener('wheel', onNativeWheel);
  }, []);

  const handleResetSlotPan = (slotIndex) => {
    if (onUpdatePhotoAdjustment) {
      onUpdatePhotoAdjustment(slotIndex, { panX: 0, panY: 0, zoom: 1 });
    }
  };

  // 2. Sticker Drag Handlers
  const handleStickerPointerDown = (e, stk) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (e.target.closest('[data-sticker-control]')) return;
    e.stopPropagation();
    setActiveStickerId(stk.id);
    onSelectSlot?.(null);

    const rect = containerRef.current?.getBoundingClientRect();
    const containerW = rect ? rect.width : 400;
    const containerH = rect ? rect.height : 600;

    dragRef.current = {
      type: 'sticker',
      id: stk.id,
      startX: e.clientX,
      startY: e.clientY,
      initStkX: stk.x,
      initStkY: stk.y,
      containerW,
      containerH,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingNow(true);
  };

  const handleStickerPointerMove = (e, stkId) => {
    if (!isDraggingNow || dragRef.current.type !== 'sticker' || dragRef.current.id !== stkId) return;
    e.stopPropagation();

    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;

    const deltaX = dx / dragRef.current.containerW;
    const deltaY = dy / dragRef.current.containerH;

    const rawX = Math.max(0.04, Math.min(0.96, dragRef.current.initStkX + deltaX));
    const rawY = Math.max(0.04, Math.min(0.96, dragRef.current.initStkY + deltaY));
    const { nx, ny, gx, gy } = snapStickerPosition(rawX, rawY);
    setAlignGuides({ canvasX: gx, canvasY: gy, slotIndex: null, slotCenterX: false, slotCenterY: false });

    if (onUpdateSticker) {
      onUpdateSticker(stkId, { x: nx, y: ny });
    }
  };

  const handleStickerPointerUp = (e) => {
    if (dragRef.current.type === 'sticker') {
      try { e.currentTarget.releasePointerCapture(e.pointerId); } catch (err) {}
      dragRef.current.type = null;
      clearAlignGuides();
      setIsDraggingNow(false);
    }
  };

  // Sticker Transform Helpers (Rotate, Scale)
  const handleRotateSticker = (stkId, deltaDeg) => {
    const stk = stickers.find((s) => s.id === stkId);
    if (!stk || !onUpdateSticker) return;
    const newRot = ((stk.rotation || 0) + deltaDeg) % 360;
    onUpdateSticker(stkId, { rotation: newRot });
  };

  const handleScaleSticker = (stkId, deltaScale) => {
    const stk = stickers.find((s) => s.id === stkId);
    if (!stk || !onUpdateSticker) return;
    const newScale = Math.max(0.3, Math.min(3.5, +( (stk.scale || 1) + deltaScale ).toFixed(2)));
    onUpdateSticker(stkId, { scale: newScale });
  };

  // Determine typography class
  let fontClass = 'font-sans';
  if (theme.fontStyle === 'serif') fontClass = 'font-serif';
  if (theme.fontStyle === 'mono') fontClass = 'font-mono';
  if (theme.fontStyle === 'handwriting') fontClass = 'font-handwriting';
  if (theme.fontStyle === 'script') fontClass = 'font-script';
  if (theme.fontStyle === 'display') fontClass = 'font-display';
  if (theme.fontStyle === 'korean') fontClass = 'font-korean';

  const userCaption = caption !== null && caption !== undefined ? caption : (theme.defaultCaption || '');
  const userDate = dateText || (showDate ? getLocalDateParts().dotted : '');

  const getAspectRatioStyle = () => {
    // Bound canvas by BOTH height and available width (without breaking aspect-ratio on narrow mobile screens)
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
    const baseVh = isMobile ? (isMobileSheetOpen ? 46 : 66) : 78;
    const scaledH = `${+(baseVh * zoomScale).toFixed(1)}dvh`;
    const strRatio = (layout.id === 'polaroid' || layout.id === 'grid_9') ? '1 / 1.15' : (layout.aspectRatio || '2 / 3');
    const parts = strRatio.split('/').map((s) => parseFloat(s.trim()));
    const ratioNum = parts.length === 2 && parts[0] > 0 && parts[1] > 0 ? parts[0] / parts[1] : 2 / 3;
    const widthExpr = `calc(${scaledH} * ${ratioNum.toFixed(4)})`;

    return {
      aspectRatio: strRatio,
      width: zoomScale <= 1 ? `min(100%, ${widthExpr})` : widthExpr,
      height: 'auto',
      flexShrink: 0,
    };
  };

  return (
    <div 
      onClick={() => {
        setActiveStickerId(null);
        onSelectSlot?.(null);
      }}
      className="relative w-full h-full flex flex-col items-center select-none overflow-hidden"
    >
      
      {/* Desktop Zoom / Viewport controls (hidden on mobile where it lives in the external bottom bar) */}
      <div className="hidden sm:flex absolute top-2 right-2 z-30 items-center gap-1 bg-white/85 backdrop-blur-md px-2 py-1 rounded-full border border-studio-200 shadow-subtle text-studio-700 text-xs">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setZoomScale((prev) => Math.max(0.7, +(prev - 0.1).toFixed(1)));
          }}
          className="p-1 hover:text-studio-900 active:scale-95 transition-transform"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <span className="font-mono text-[11px] px-1">{Math.round(zoomScale * 100)}%</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setZoomScale((prev) => Math.min(2.0, +(prev + 0.1).toFixed(1)));
          }}
          className="p-1 hover:text-studio-900 active:scale-95 transition-transform"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            setZoomScale(1);
          }}
          className="p-1 hover:text-studio-900 active:scale-95 transition-transform border-l border-studio-200 pl-1.5 ml-0.5"
          title="Reset zoom"
        >
          <Maximize2 className="w-3 h-3" />
        </button>
      </div>

      {/* Scrollable Composition Stage (allows scrolling up/down/sideways when zoomed in) */}
      <div className="flex-1 w-full min-h-0 overflow-auto overscroll-contain flex p-2 sm:p-4 thin-scrollbar">
        {/* Main Composition Canvas Frame */}
        <div 
          ref={containerRef}
          style={{
            transition: isDraggingNow ? 'none' : 'width 0.15s ease-out, height 0.15s ease-out',
            borderRadius: `${getEffectiveSheetRadius(theme.sheetBorderRadius ?? 0, containerWidth, containerHeight).toFixed(2)}px`,
            ...getAspectRatioStyle()
          }}
          className="relative m-auto ring-1 ring-studio-900/15 shadow-[0_0_0_1px_rgba(20,20,19,0.08),0_14px_34px_-4px_rgba(20,20,19,0.22),0_4px_12px_rgba(20,20,19,0.10)] overflow-hidden flex flex-col"
        >
        {/* Composition Background */}
        <div 
          style={{
            backgroundColor: customTheme.bgType === 'color' ? (customTheme.bgValue || theme.bgColor) : (theme.bgColor || '#FAF9F6'),
            backgroundImage:
              customTheme.bgType === 'gradient'
                ? customTheme.bgValue
                : (customTheme.bgType === 'svg' || customTheme.bgType === 'image')
                ? `url("${customTheme.bgValue}")`
                : (!customTheme.bgType && theme.bgType === 'gradient' ? theme.bgValue : 'none'),
            backgroundSize:
              customTheme.bgType === 'svg'
                ? '50px 50px'
                : (customTheme.bgType === 'image' ? 'cover' : 'auto'),
            backgroundPosition: 'center',
            backgroundRepeat: customTheme.bgType === 'svg' ? 'repeat' : 'no-repeat',
          }}
          className={`absolute inset-0 z-0 ${theme.pattern === 'grain' ? 'film-grain' : ''}`}
        />

        {/* Decorative Theme Pattern Layer (dots, snow, stars, hearts, confetti, grid, stripes, checker) */}
        {!customTheme.bgType && theme.pattern && theme.pattern !== 'none' && theme.pattern !== 'grain' && (
          <div
            style={{
              opacity: 0.25,
              backgroundImage:
                theme.pattern === 'dots'
                  ? `radial-gradient(${theme.accentColor || '#000'} 1.5px, transparent 1.5px)`
                  : theme.pattern === 'grid'
                  ? `linear-gradient(to right, ${theme.accentColor || '#000'} 1px, transparent 1px), linear-gradient(to bottom, ${theme.accentColor || '#000'} 1px, transparent 1px)`
                  : theme.pattern === 'stripes'
                  ? `repeating-linear-gradient(45deg, ${theme.accentColor || '#000'}, ${theme.accentColor || '#000'} 2px, transparent 2px, transparent 14px)`
                  : theme.pattern === 'checker'
                  ? `repeating-conic-gradient(${theme.accentColor || '#000'} 0% 25%, transparent 0% 50%)`
                  : theme.pattern === 'snow'
                  ? `radial-gradient(#FFFFFF 2px, transparent 2px), radial-gradient(#FFFFFF 1.5px, transparent 1.5px)`
                  : theme.pattern === 'stars'
                  ? `radial-gradient(${theme.accentColor || '#FFD700'} 1.8px, transparent 1.8px)`
                  : theme.pattern === 'confetti'
                  ? `radial-gradient(${theme.accentColor || '#F59E0B'} 2.2px, transparent 2.2px), radial-gradient(#EC4899 2px, transparent 2px)`
                  : theme.pattern === 'hearts'
                  ? `radial-gradient(${theme.accentColor || '#D84B6F'} 2px, transparent 2px)`
                  : undefined,
              backgroundSize:
                theme.pattern === 'grid' ? '22px 22px' :
                theme.pattern === 'checker' ? '20px 20px' :
                theme.pattern === 'snow' ? '30px 30px' : '18px 18px',
              backgroundPosition: theme.pattern === 'snow' || theme.pattern === 'confetti' ? '0 0, 12px 12px' : undefined,
            }}
            className="absolute inset-0 z-0 pointer-events-none"
          />
        )}

        {/* 35mm Film Sprocket Perforations */}
        {theme.hasSprockets && (
          <div className="absolute inset-y-0 left-0 right-0 pointer-events-none flex justify-between px-1.5 py-4 z-10">
            <div className="flex flex-col justify-around h-full">
              {[...Array(8)].map((_, i) => (
                <div key={`sprocket-l-${i}`} className="w-2.5 h-4 bg-black/90 rounded-xs border border-white/10" />
              ))}
            </div>
            <div className="flex flex-col justify-around h-full">
              {[...Array(8)].map((_, i) => (
                <div key={`sprocket-r-${i}`} className="w-2.5 h-4 bg-black/90 rounded-xs border border-white/10" />
              ))}
            </div>
          </div>
        )}

        {/* Top Official POSE. Logo (if selected) */}
        {showLogo && logoPosition === 'top' && (
          <div 
            style={{ color: theme.textColor || '#141413' }}
            className="relative z-10 w-full flex flex-col items-center justify-center pt-2.5 pb-1 text-center select-none"
          >
            <div className="flex items-center gap-1.5">
              <span 
                style={{ 
                  backgroundColor: theme.textColor || '#141413', 
                  color: theme.bgColor || '#FAF9F6' 
                }}
                className="w-4 h-4 rounded-full flex items-center justify-center font-serif font-black text-[9px] shadow-2xs leading-none"
              >
                P.
              </span>
              <span className="font-serif font-black tracking-widest text-xs uppercase">
                POSE.
              </span>
            </div>
            {userDate && showDate && (
              <div 
                style={{ color: theme.accentColor || theme.textColor || '#8E877B' }}
                className={`text-[9px] tracking-wider mt-0.5 ${
                  theme.fontStyle === 'mono' ? 'font-mono' : 'font-sans'
                }`}
              >
                {userDate}
              </div>
            )}
          </div>
        )}

        {/* Template Variant Underlays Behind Photo Slots (Taped strip mat, receipt sheen, botanical backdrop) */}
        {(theme.templateVariant === 'scrapbook_botanical' || theme.templateVariant === 'taped_strip' || theme.templateVariant === 'receipt_tracklist') && (
          <div className="absolute inset-0 z-[5] pointer-events-none overflow-hidden">

            {theme.templateVariant === 'taped_strip' && (
              <div
                style={{ left: '24.5%', top: '4.5%', width: '51%', height: '88.5%' }}
                className="absolute bg-white border border-black/10 shadow-[0_6px_18px_rgba(0,0,0,0.15)]"
              />
            )}

            {theme.templateVariant === 'receipt_tracklist' && (
              <div
                style={{
                  backgroundImage:
                    'linear-gradient(15deg, transparent 22%, rgba(0,0,0,0.03) 34%, rgba(255,255,255,0.45) 45%, transparent 56%, rgba(0,0,0,0.025) 72%, transparent 86%)',
                }}
                className="absolute inset-0"
              />
            )}

            {theme.templateVariant === 'scrapbook_botanical' && (
              <>
                {/* Organic dry-brush white gouache paint strokes on left + right */}
                <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
                  <path
                    d="M18 228 Q62 212 118 222 L152 216 L186 226 L176 238 L198 248 L184 260 L205 270 L182 288 L195 300 L158 314 L126 308 L92 318 L48 310 L26 318 L34 304 L12 294 L28 278 L16 264 L32 248 Z"
                    fill="#FAF9F6"
                    opacity="0.93"
                  />
                  <path
                    d="M235 122 L268 112 L305 118 L348 110 L386 122 L374 134 L392 146 L378 158 L394 172 L376 186 L390 202 L372 222 L386 244 L368 264 L344 274 L298 266 L258 274 L228 258 L242 232 L222 198 L240 162 Z"
                    fill="#FAF9F6"
                    opacity="0.93"
                  />
                </svg>

                {/* Dusty-rose jagged torn paper scrap right */}
                <svg
                  viewBox="0 0 100 110"
                  preserveAspectRatio="none"
                  style={{ left: '77%', top: '42%', width: '20%', height: '24%', transform: 'rotate(14deg)' }}
                  className="absolute drop-shadow-xs"
                >
                  <polygon
                    points="6,4 22,2 38,5 54,1 72,6 92,3 97,18 93,34 98,52 94,70 96,88 92,106 74,103 55,108 36,104 18,107 4,102 8,82 3,62 7,42 2,22"
                    fill="#D79CA0"
                  />
                </svg>

                {/* Upper-right pressed dried blue thistle sprig */}
                <img
                  src="/assets/scrapbook/blue-thistle.png"
                  alt=""
                  draggable={false}
                  style={{ left: '74%', top: '29%', width: '17%', height: '21%', transform: 'rotate(-5deg)' }}
                  className="absolute object-contain pointer-events-none select-none"
                />

                {/* Photorealistic Kraft Floral Envelope tucked behind upper Polaroid */}
                <img
                  src="/assets/scrapbook/kraft-envelope.png"
                  alt=""
                  draggable={false}
                  style={{ left: '-2%', top: '27%', width: '35%', height: '43%', transform: 'rotate(-16deg)' }}
                  className="absolute object-contain drop-shadow-md pointer-events-none select-none"
                />
              </>
            )}
          </div>
        )}

        {/* Photo Slots Layer (Positioned directly over frame canvas) */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {effectiveSlots.map((slot, index) => {
            if (slot.deleted) return null;
            const photo = photos[index];
            const isSelected = selectedSlotIndex === index;
            const hasSlotOverride = Boolean(slotOverrides && slotOverrides[index]);
            
            const activePreset = PRESETS.find((p) => p.id === (photo?.presetId || 'original'));
            const fx = activePreset?.effects;
            const intensity = (photo?.adjustments?.filterIntensity ?? 100) / 100;
            const isPixelated = Boolean(!isComparingOriginal && fx?.lowRes && intensity > 0.2);

            const cssFilter = isComparingOriginal 
              ? 'none' 
              : buildCssFilter(photo?.adjustments, photo?.presetId);

            const panX = photo?.adjustments?.panX || 0;
            const panY = photo?.adjustments?.panY || 0;
            const zoom = photo?.adjustments?.zoom || 1;
            const crop = photo?.adjustments?.crop;
            const cropCacheKey = crop && photo?.url
              ? `${photo.url}_${crop.x.toFixed(4)}_${crop.y.toFixed(4)}_${crop.width.toFixed(4)}_${crop.height.toFixed(4)}`
              : null;
            const baseDisplayUrl = (cropCacheKey && croppedPreviews[photo?.id]?.key === cropCacheKey)
              ? croppedPreviews[photo.id].url
              : photo?.url;
            const displayUrl = (isPixelated && pixelatedPreviews[photo?.id]?.url)
              ? pixelatedPreviews[photo.id].url
              : baseDisplayUrl;

            const baseR = theme.borderRadius !== undefined ? Number(theme.borderRadius) : 6;
            const scaledRadius = baseR === 0 ? 0 : (baseR / 360) * containerWidth;
            const hasPolaroidMat = theme.templateVariant === 'polaroid_card' || theme.templateVariant === 'scrapbook_botanical';
            const polaroidMat = hasPolaroidMat
              ? getPolaroidMatBox(slot, theme.templateVariant === 'scrapbook_botanical')
              : null;

            return (
              <React.Fragment key={`slot-${index}`}>
                {polaroidMat && (
                  <div
                    style={{
                      left: `${polaroidMat.x * 100}%`,
                      top: `${polaroidMat.y * 100}%`,
                      width: `${polaroidMat.w * 100}%`,
                      height: `${polaroidMat.h * 100}%`,
                      transform: polaroidMat.rotate ? `rotate(${polaroidMat.rotate}deg)` : undefined,
                      backgroundColor: theme.templateVariant === 'scrapbook_botanical' ? '#FFFFFF' : (theme.frameColor || '#F6F6F3'),
                      zIndex: index * 2 + 1,
                    }}
                    className="absolute border border-black/10 shadow-[0_6px_18px_rgba(0,0,0,0.16)] pointer-events-none"
                  />
                )}
              <div
                data-slot-index={index}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectSlot(index);
                }}
                onTouchStart={(e) => handleSlotTouchStart(e, index)}
                onTouchMove={(e) => handleSlotTouchMove(e, index)}
                onTouchEnd={handleSlotTouchEnd}
                onTouchCancel={handleSlotTouchEnd}
                onMouseDown={(e) => handleSlotMouseDown(e, index)}
                onDragOver={(e) => handleSlotDragOver(e, index)}
                onDragLeave={(e) => handleSlotDragLeave(e, index)}
                onDrop={(e) => handleSlotDrop(e, index)}
                style={{
                  left: `${slot.x * 100}%`,
                  top: `${slot.y * 100}%`,
                  width: `${slot.w * 100}%`,
                  height: `${slot.h * 100}%`,
                  transform: slot.rotate ? `rotate(${slot.rotate}deg)` : undefined,
                  borderRadius: `${scaledRadius}px`,
                  backgroundColor: theme.frameColor || '#FFFFFF',
                  borderColor: dragOverSlot === index
                    ? '#10B981'
                    : isSelected 
                    ? (interactionMode === 'frame' ? '#2563EB' : '#141413')
                    : theme.innerBorder 
                      ? (theme.innerBorderColor || 'rgba(0,0,0,0.06)') 
                      : 'transparent',
                  borderWidth: isSelected || dragOverSlot === index ? '2px' : `${theme.borderWidth || 1}px`,
                  borderStyle: dragOverSlot === index || (isSelected && interactionMode === 'frame') ? 'dashed' : 'solid',
                  ...(hasPolaroidMat ? { zIndex: dragOverSlot === index ? 30 : index * 2 + 2 } : {}),
                }}
                className={`absolute overflow-hidden cursor-move transition-shadow shadow-subtle group touch-none select-none pointer-events-auto ${
                  dragOverSlot === index
                    ? 'ring-2 ring-emerald-500/60 ring-offset-1 z-30'
                    : isSelected
                    ? (interactionMode === 'frame'
                        ? `ring-2 ring-blue-500/40 ring-offset-1 ${hasPolaroidMat ? '' : 'z-20'}`
                        : `ring-2 ring-studio-900/40 ring-offset-1 ${hasPolaroidMat ? '' : 'z-20'}`)
                    : 'hover:opacity-95'
                }`}
              >
                {photo && photo.url ? (
                  <div className="relative w-full h-full overflow-hidden pointer-events-none flex items-center justify-center">
                    {/* Positioned Wrapper: translates 1:1 with slot percentages */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        transform: `translate(${panX}%, ${panY}%)`,
                        transition: isDraggingNow && gestureRef.current.activeSlot === index 
                          ? 'none' 
                          : 'transform 100ms ease-out',
                      }}
                      className="flex items-center justify-center pointer-events-none"
                    >
                      {(() => {
                        const isContain = photo.adjustments?.fit === 'contain';
                        const slotPixelW = slot.w * containerWidth;
                        const slotPixelH = slot.h * containerHeight;
                        const slotAspect = slotPixelW / Math.max(1, slotPixelH);
                        const dims = photoDimensions[displayUrl];
                        const imgAspect = dims ? dims.w / Math.max(1, dims.h) : null;

                        let sizeStyle;
                        if (isContain) {
                          sizeStyle = {
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                          };
                        } else if (imgAspect) {
                          // Size by cover-fit WITHOUT pre-clipping overflowing edges, so panning reveals the real unclipped photo
                          sizeStyle = imgAspect > slotAspect
                            ? { height: '100%', width: 'auto', maxWidth: 'none', maxHeight: 'none', flexShrink: 0 }
                            : { width: '100%', height: 'auto', maxWidth: 'none', maxHeight: 'none', flexShrink: 0 };
                        } else {
                          sizeStyle = {
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                          };
                        }

                        const baseImgStyle = {
                          filter: cssFilter,
                          transformOrigin: 'center center',
                          ...sizeStyle,
                          imageRendering: isPixelated ? 'pixelated' : 'auto',
                          transform: `
                            scale(${zoom})
                            rotate(${photo.adjustments?.rotate || 0}deg)
                            scaleX(${photo.adjustments?.flipH ? -1 : 1})
                            scaleY(${photo.adjustments?.flipV ? -1 : 1})
                          `,
                        };

                        return (
                          <>
                            <img
                              src={displayUrl}
                              alt={`Slot ${index + 1}`}
                              draggable={false}
                              onLoad={(e) => {
                                const w = e.currentTarget.naturalWidth;
                                const h = e.currentTarget.naturalHeight;
                                if (w > 0 && h > 0) {
                                  setPhotoDimensions((prev) => {
                                    if (prev[displayUrl]?.w === w && prev[displayUrl]?.h === h) return prev;
                                    return { ...prev, [displayUrl]: { w, h } };
                                  });
                                }
                              }}
                              style={baseImgStyle}
                              className="select-none pointer-events-none"
                            />

                            {/* Chromatic Aberration (RGB Prism Fringing / VHS) */}
                            {!isComparingOriginal && fx?.chromaticAberration && intensity > 0 && (() => {
                              const shiftPx = Math.max(2, Math.round((fx.chromaticAberration.offset || 4) * (containerWidth / 360)));
                              const baseTransform = `scale(${zoom * 1.02}) rotate(${photo.adjustments?.rotate || 0}deg) scaleX(${photo.adjustments?.flipH ? -1 : 1}) scaleY(${photo.adjustments?.flipV ? -1 : 1})`;
                              return (
                                <>
                                  <img
                                    src={displayUrl}
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    style={{
                                      ...baseImgStyle,
                                      position: 'absolute',
                                      transform: `translate(${-shiftPx}px, 0px) ${baseTransform}`,
                                      filter: `${cssFilter} sepia(100%) saturate(400%) hue-rotate(-50deg)`,
                                      mixBlendMode: 'screen',
                                      opacity: 0.34 * intensity,
                                    }}
                                    className="select-none pointer-events-none"
                                  />
                                  <img
                                    src={displayUrl}
                                    alt=""
                                    aria-hidden="true"
                                    draggable={false}
                                    style={{
                                      ...baseImgStyle,
                                      position: 'absolute',
                                      transform: `translate(${shiftPx}px, 0px) ${baseTransform}`,
                                      filter: `${cssFilter} sepia(100%) saturate(400%) hue-rotate(155deg)`,
                                      mixBlendMode: 'screen',
                                      opacity: 0.34 * intensity,
                                    }}
                                    className="select-none pointer-events-none"
                                  />
                                </>
                              );
                            })()}

                            {/* Motion Blur / Light Trails Live Ghosts */}
                            {!isComparingOriginal && (fx?.motionBlur || fx?.lightTrails) && intensity > 0 && [1, 2, 3].map((step) => {
                              const dist = fx.motionBlur ? (fx.motionBlur.distance || 14) * 0.45 : 10;
                              const strength = fx.motionBlur ? fx.motionBlur.strength : fx.lightTrails.strength;
                              const tx = Math.round((dist * step) / 3);
                              const ty = Math.round((dist * 0.25 * step) / 3);
                              return (
                                <img
                                  key={`trail-${step}`}
                                  src={displayUrl}
                                  alt=""
                                  aria-hidden="true"
                                  draggable={false}
                                  style={{
                                    ...baseImgStyle,
                                    position: 'absolute',
                                    mixBlendMode: fx.lightTrails ? 'screen' : 'normal',
                                    opacity: (strength / 3) * 0.65 * intensity,
                                    transform: `translate(${tx}px, ${ty}px) scale(${zoom * 1.04}) rotate(${photo.adjustments?.rotate || 0}deg) scaleX(${photo.adjustments?.flipH ? -1 : 1}) scaleY(${photo.adjustments?.flipV ? -1 : 1})`,
                                  }}
                                  className="select-none pointer-events-none"
                                />
                              );
                            })}

                            {/* Double Exposure Live Ghost Layer */}
                            {!isComparingOriginal && fx?.doubleExposure && intensity > 0 && (
                              <img
                                src={displayUrl}
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                style={{
                                  ...baseImgStyle,
                                  position: 'absolute',
                                  mixBlendMode: 'screen',
                                  opacity: (fx.doubleExposure.opacity || 0.48) * intensity,
                                  transform: `
                                    translate(${(fx.doubleExposure.offsetX || 0.07) * 50}%, ${(fx.doubleExposure.offsetY || -0.04) * 50}%)
                                    scale(${zoom * 1.14})
                                    rotate(${photo.adjustments?.rotate || 0}deg)
                                    scaleX(${photo.adjustments?.flipH ? -1 : 1})
                                    scaleY(${photo.adjustments?.flipV ? -1 : 1})
                                  `,
                                }}
                                className="select-none pointer-events-none"
                              />
                            )}

                            {/* Soft Focus / Bloom Diffusion Live Layer */}
                            {!isComparingOriginal && (fx?.softFocus || fx?.bloom) && intensity > 0 && (
                              <img
                                src={displayUrl}
                                alt=""
                                aria-hidden="true"
                                draggable={false}
                                style={{
                                  ...baseImgStyle,
                                  position: 'absolute',
                                  filter: `${cssFilter} ${fx.bloom ? 'brightness(125%) contrast(135%) ' : ''}blur(${fx.bloom ? Math.max(4, Math.round((fx.bloom.radius || 12) * 0.5)) : 5}px)`,
                                  mixBlendMode: fx.bloom ? 'screen' : 'lighten',
                                  opacity: Math.min(0.75, ((fx.bloom?.strength || 0) * 0.55 + (fx.softFocus?.amount || 0) * 0.65) * intensity),
                                }}
                                className="select-none pointer-events-none"
                              />
                            )}
                          </>
                        );
                      })()}
                    </div>

                    {/* Slot selection badge */}
                    <span className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[9px] font-mono tracking-wider transition-opacity ${
                      isSelected 
                        ? 'bg-studio-900 text-white font-bold opacity-100' 
                        : 'bg-black/40 text-white/90 opacity-0 group-hover:opacity-100'
                    }`}>
                      #{index + 1}
                    </span>

                    {/* Temperature tint overlay */}
                    {!isComparingOriginal && photo.adjustments?.temperature && (
                      <div
                        style={{
                          backgroundColor: photo.adjustments.temperature > 0 
                            ? `rgba(255, 170, 70, ${(photo.adjustments.temperature / 100) * 0.25})`
                            : `rgba(100, 180, 255, ${(-photo.adjustments.temperature / 100) * 0.25})`
                        }}
                        className="absolute inset-0 pointer-events-none"
                      />
                    )}

                    {/* Vignette overlay */}
                    {!isComparingOriginal && (photo.adjustments?.vignette > 0) && (
                      <div
                        style={{
                          backgroundImage: `radial-gradient(circle, transparent 40%, rgba(0,0,0,${(photo.adjustments.vignette / 100) * 0.7}) 100%)`
                        }}
                        className="absolute inset-0 pointer-events-none"
                      />
                    )}

                    {/* Preset Optical & Analog Effects Live Overlays */}
                    {!isComparingOriginal && (() => {
                      if (!fx || intensity <= 0) return null;

                      return (
                        <>
                          {fx.blackLift > 0 && (
                            <div
                              style={{
                                backgroundColor: fx.shadowTint
                                  ? `rgb(${fx.shadowTint[0]}, ${fx.shadowTint[1]}, ${fx.shadowTint[2]})`
                                  : `rgb(${Math.round(fx.blackLift)}, ${Math.round(fx.blackLift)}, ${Math.round(fx.blackLift)})`,
                                mixBlendMode: 'lighten',
                                opacity: Math.min(0.45, (fx.blackLift / 60) * intensity),
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.dustScratches && (
                            <div
                              style={{
                                opacity: Math.min(0.5, (fx.dustScratches.density || 0.5) * 0.45 * intensity),
                                mixBlendMode: 'screen',
                                backgroundImage:
                                  'radial-gradient(circle at 22% 35%, rgba(255,250,240,0.85) 0.7px, transparent 1.2px), radial-gradient(circle at 74% 68%, rgba(255,250,240,0.75) 0.8px, transparent 1.3px), linear-gradient(95deg, transparent 49.6%, rgba(255,250,240,0.35) 50%, transparent 50.4%)',
                                backgroundSize: '85px 85px, 110px 110px, 140px 100%',
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.scanlines && (
                            <div
                              style={{
                                opacity: 0.75 * intensity,
                                backgroundImage:
                                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.24) 0px, rgba(0,0,0,0.24) 1px, transparent 1px, transparent 3px)',
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.rainbowLeak && (
                            <div
                              style={{
                                opacity: 0.72 * intensity,
                                mixBlendMode: 'screen',
                                backgroundImage:
                                  'linear-gradient(125deg, rgba(255,95,45,0.85) 0%, rgba(255,215,70,0.65) 26%, rgba(110,230,195,0.42) 52%, rgba(165,115,255,0.35) 75%, transparent 95%)',
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.polaroidBorder && intensity > 0.25 && (
                            <div
                              style={{
                                borderTop: `${Math.max(4, Math.round(slot.h * containerHeight * 0.06))}px solid rgba(252,251,248,${Math.min(1, intensity)})`,
                                borderBottom: `${Math.max(10, Math.round(slot.h * containerHeight * 0.16))}px solid rgba(252,251,248,${Math.min(1, intensity)})`,
                                borderLeft: `${Math.max(4, Math.round(slot.w * containerWidth * 0.065))}px solid rgba(252,251,248,${Math.min(1, intensity)})`,
                                borderRight: `${Math.max(4, Math.round(slot.w * containerWidth * 0.065))}px solid rgba(252,251,248,${Math.min(1, intensity)})`,
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {activePreset.tint && (
                            <div
                              style={{ backgroundColor: activePreset.tint, opacity: intensity }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.flashFalloff && (
                            <div
                              style={{
                                opacity: intensity,
                                backgroundImage: `radial-gradient(circle at 50% 45%, rgba(255,255,255,${0.14 * fx.flashFalloff.strength}) 0%, transparent 55%, rgba(0,0,0,${0.55 * fx.flashFalloff.strength}) 100%)`
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.lightLeak && (
                            <div
                              style={{
                                opacity: (fx.lightLeak.opacity || 0.6) * intensity,
                                mixBlendMode: 'screen',
                                backgroundImage: fx.lightLeak.position === 'left'
                                  ? 'radial-gradient(circle at 5% 40%, rgba(255,110,40,0.95) 0%, rgba(255,65,95,0.5) 45%, transparent 75%)'
                                  : fx.lightLeak.position === 'top'
                                  ? 'radial-gradient(circle at 50% 5%, rgba(255,150,80,0.85) 0%, rgba(255,95,145,0.4) 45%, transparent 75%)'
                                  : 'radial-gradient(circle at 95% 40%, rgba(255,110,40,0.95) 0%, rgba(255,65,95,0.5) 45%, transparent 75%)'
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.filmBurn && (
                            <>
                              <div
                                style={{
                                  opacity: (fx.filmBurn.opacity || 0.8) * 0.42 * intensity,
                                  backgroundImage:
                                    'linear-gradient(108deg, rgba(255,130,35,0.92) 0%, rgba(235,65,20,0.55) 22%, rgba(180,25,10,0.12) 44%, transparent 62%)',
                                }}
                                className="absolute inset-0 pointer-events-none"
                              />
                              <div
                                style={{
                                  opacity: (fx.filmBurn.opacity || 0.8) * 0.85 * intensity,
                                  mixBlendMode: 'screen',
                                  backgroundImage:
                                    'radial-gradient(circle at 2% 32%, rgba(255,230,145,0.95) 0%, rgba(255,115,30,0.8) 24%, rgba(210,35,15,0.25) 50%, transparent 72%), radial-gradient(circle at 5% 78%, rgba(255,190,90,0.85) 0%, rgba(240,60,20,0.4) 30%, transparent 60%)',
                                }}
                                className="absolute inset-0 pointer-events-none"
                              />
                            </>
                          )}
                          {fx.fisheye && (
                            <div
                              style={{
                                opacity: intensity,
                                backgroundImage: 'radial-gradient(circle, transparent 58%, rgba(0,0,0,0.45) 85%, rgba(0,0,0,0.9) 100%)'
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.halation && (
                            <div
                              style={{
                                opacity: (fx.halation.strength || 0.5) * 0.35 * intensity,
                                mixBlendMode: 'screen',
                                backgroundImage: `radial-gradient(circle at 50% 35%, ${fx.halation.color || 'rgba(255,72,36,0.6)'} 0%, transparent 75%)`
                              }}
                              className="absolute inset-0 pointer-events-none"
                            />
                          )}
                          {fx.dateStamp && (
                            <span
                              style={{
                                opacity: 0.9 * intensity,
                                textShadow: '0 0 6px rgba(255, 85, 0, 0.9)',
                              }}
                              className="absolute bottom-1.5 right-2 font-mono font-bold text-[10px] sm:text-xs text-[#FF8A24] tracking-wider pointer-events-none select-none"
                            >
                              {getLocalDateParts().quartz}
                            </span>
                          )}
                        </>
                      );
                    })()}

                    {/* Subtle selection highlight without obscuring the photo */}
                    {isSelected && interactionMode === 'photo' && (
                      <div className="absolute inset-0 pointer-events-none bg-studio-900/[0.03] transition-opacity" />
                    )}
                  </div>
                ) : (
                  // Empty slot prompt
                  <div 
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSlot(index);
                      if (interactionMode !== 'frame') {
                        onTriggerUploadOrCamera(index);
                      }
                    }}
                    className="w-full h-full flex flex-col items-center justify-center gap-1 bg-studio-100/50 hover:bg-studio-200/50 text-studio-400 hover:text-studio-700 transition-colors pointer-events-auto"
                  >
                    <Plus className="w-5 h-5 stroke-[2]" />
                    <span className="text-[10px] font-medium tracking-tight">
                      {dragOverSlot === index ? 'Drop photo here' : `Add Photo ${index + 1}`}
                    </span>
                    {hasCopiedPhoto && onPasteToSlot && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onPasteToSlot(index);
                        }}
                        className="mt-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-mono font-semibold shadow-xs flex items-center gap-1 hover:bg-emerald-700 active:scale-95 transition-all touch-manipulation"
                        title="Paste Copied Photo (Ctrl+V)"
                      >
                        <ClipboardPaste className="w-2.5 h-2.5" />
                        <span>Paste</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Frame Mode Controls: 8-way Resize, Reset, & Delete Frame (works on both filled and empty frames) */}
                {isSelected && interactionMode === 'frame' && (
                  <div className="absolute inset-0 pointer-events-none bg-blue-500/10 z-20">
                    {/* Edge Resize Strips */}
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'n')}
                      className="pointer-events-auto absolute top-0 left-4 right-4 h-3 cursor-ns-resize touch-none"
                      title="Drag top edge to resize"
                    />
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 's')}
                      className="pointer-events-auto absolute bottom-0 left-4 right-4 h-3 cursor-ns-resize touch-none"
                      title="Drag bottom edge to resize"
                    />
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'w')}
                      className="pointer-events-auto absolute left-0 top-4 bottom-4 w-3 cursor-ew-resize touch-none"
                      title="Drag left edge to resize"
                    />
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'e')}
                      className="pointer-events-auto absolute right-0 top-4 bottom-4 w-3 cursor-ew-resize touch-none"
                      title="Drag right edge to resize"
                    />

                    {/* 4 Corner Resize Handles */}
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'nw')}
                      className="pointer-events-auto absolute top-0.5 left-0.5 w-5 h-5 sm:w-3.5 sm:h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nwse-resize touch-none"
                      title="Resize top-left"
                    />
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'ne')}
                      className="pointer-events-auto absolute top-0.5 right-0.5 w-5 h-5 sm:w-3.5 sm:h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nesw-resize touch-none"
                      title="Resize top-right"
                    />
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'sw')}
                      className="pointer-events-auto absolute bottom-0.5 left-0.5 w-5 h-5 sm:w-3.5 sm:h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nesw-resize touch-none"
                      title="Resize bottom-left"
                    />
                    <div
                      data-frame-control="true"
                      onPointerDown={(e) => startFrameResize(e, index, slot, 'se')}
                      className="pointer-events-auto absolute bottom-0.5 right-0.5 w-5 h-5 sm:w-3.5 sm:h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md cursor-nwse-resize touch-none"
                      title="Resize bottom-right"
                    />

                    {/* Frame Mode Corner & Edge Resize Handles only (action buttons live outside the image) */}
                    {/* Centered Frame Label removed from inside image to keep photo unobstructed */}
                  </div>
                )}

                {dragOverSlot === index && photo && photo.url && (
                  <div className="absolute inset-0 pointer-events-none bg-emerald-500/20 backdrop-blur-[1px] flex items-center justify-center z-30">
                    <span className="px-2 py-1 rounded-md bg-emerald-600 text-white text-[10px] font-semibold shadow">
                      Drop to replace #{index + 1}
                    </span>
                  </div>
                )}
              </div>
              </React.Fragment>
            );
          })}

          {/* Overlapping Frame Designs Layer (Visually overlays slot borders!) */}
          {theme.overlayType && (
            <div className="absolute inset-0 pointer-events-none z-25 overflow-visible">
              {effectiveSlots.map((slot, sIdx) => {
                if (slot.deleted) return null;
                const leftPct = slot.x * 100;
                const topPct = slot.y * 100;
                const widthPct = slot.w * 100;
                const heightPct = slot.h * 100;

                if (theme.overlayType === 'washi_tape') {
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      {/* Top-Left Washi Tape */}
                      <div
                        style={{
                          left: `calc(${leftPct}% - 14px)`,
                          top: `calc(${topPct}% - 6px)`,
                          backgroundColor: sIdx % 2 === 0 ? 'rgba(255, 225, 175, 0.88)' : 'rgba(215, 235, 255, 0.88)',
                        }}
                        className="absolute w-12 sm:w-16 h-4 sm:h-5 -rotate-[22deg] shadow-xs backdrop-blur-2xs border-y border-black/5"
                      />
                      {/* Bottom-Right Washi Tape */}
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct}% - 34px)`,
                          top: `calc(${topPct + heightPct}% - 10px)`,
                          backgroundColor: sIdx % 2 === 0 ? 'rgba(255, 210, 225, 0.88)' : 'rgba(220, 255, 220, 0.88)',
                        }}
                        className="absolute w-12 sm:w-16 h-4 sm:h-5 -rotate-[15deg] shadow-xs backdrop-blur-2xs border-y border-black/5"
                      />
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'peeking_bear') {
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      {/* Left Ear */}
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct * 0.22}% - 12px)`,
                          top: `calc(${topPct}% - 12px)`,
                        }}
                        className="absolute w-6 h-6 rounded-full bg-[#EAD5B8] border border-[#D5BEA0] flex items-center justify-center shadow-xs"
                      >
                        <div className="w-3.5 h-3.5 rounded-full bg-[#FFAAA6]" />
                      </div>
                      {/* Right Ear */}
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct * 0.78}% - 12px)`,
                          top: `calc(${topPct}% - 12px)`,
                        }}
                        className="absolute w-6 h-6 rounded-full bg-[#EAD5B8] border border-[#D5BEA0] flex items-center justify-center shadow-xs"
                      >
                        <div className="w-3.5 h-3.5 rounded-full bg-[#FFAAA6]" />
                      </div>
                      {/* Paws Resting on Top Border */}
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct * 0.35}% - 8px)`,
                          top: `calc(${topPct}% - 4px)`,
                        }}
                        className="absolute w-5 h-4 rounded-b-xl bg-[#EAD5B8] border-b border-x border-[#D5BEA0] shadow-2xs"
                      />
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct * 0.65}% - 8px)`,
                          top: `calc(${topPct}% - 4px)`,
                        }}
                        className="absolute w-5 h-4 rounded-b-xl bg-[#EAD5B8] border-b border-x border-[#D5BEA0] shadow-2xs"
                      />
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'sparkle_stars') {
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      {/* Top-Right 4-Point Star */}
                      <svg
                        style={{
                          left: `calc(${leftPct + widthPct}% - 12px)`,
                          top: `calc(${topPct}% - 12px)`,
                        }}
                        className="absolute w-7 h-7 text-[#FFD700] drop-shadow-md animate-pulse"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                      </svg>
                      {/* Bottom-Left 4-Point Star */}
                      <svg
                        style={{
                          left: `calc(${leftPct}% - 10px)`,
                          top: `calc(${topPct + heightPct}% - 10px)`,
                        }}
                        className="absolute w-5 h-5 text-[#8CE8FF] drop-shadow-md"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" />
                      </svg>
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'doodle_hearts') {
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      <span
                        style={{
                          left: `calc(${leftPct + widthPct}% - 14px)`,
                          top: `calc(${topPct}% - 14px)`,
                        }}
                        className="absolute text-base sm:text-lg select-none drop-shadow-xs rotate-12"
                      >
                        💖
                      </span>
                      <span
                        style={{
                          left: `calc(${leftPct}% - 8px)`,
                          top: `calc(${topPct + heightPct}% - 10px)`,
                        }}
                        className="absolute text-xs sm:text-sm select-none drop-shadow-xs -rotate-12"
                      >
                        ✨
                      </span>
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'pushpins') {
                  return (
                    <div
                      key={`ov-${sIdx}`}
                      style={{
                        left: `calc(${leftPct + widthPct / 2}% - 7px)`,
                        top: `calc(${topPct}% - 8px)`,
                      }}
                      className="absolute w-3.5 h-3.5 rounded-full bg-red-600 border border-red-800 shadow-md flex items-center justify-center"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-white/70" />
                    </div>
                  );
                }

                if (theme.overlayType === 'photo_corners') {
                  const cornerSize = Math.max(10, Math.round(containerWidth * 0.042));
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      <div
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          width: `${cornerSize}px`,
                          height: `${cornerSize}px`,
                          backgroundColor: '#1E1A16',
                          clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                        }}
                        className="absolute shadow-xs"
                      />
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct}% - ${cornerSize}px)`,
                          top: `${topPct}%`,
                          width: `${cornerSize}px`,
                          height: `${cornerSize}px`,
                          backgroundColor: '#1E1A16',
                          clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
                        }}
                        className="absolute shadow-xs"
                      />
                      <div
                        style={{
                          left: `${leftPct}%`,
                          top: `calc(${topPct + heightPct}% - ${cornerSize}px)`,
                          width: `${cornerSize}px`,
                          height: `${cornerSize}px`,
                          backgroundColor: '#1E1A16',
                          clipPath: 'polygon(0 0, 0 100%, 100% 100%)',
                        }}
                        className="absolute shadow-xs"
                      />
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct}% - ${cornerSize}px)`,
                          top: `calc(${topPct + heightPct}% - ${cornerSize}px)`,
                          width: `${cornerSize}px`,
                          height: `${cornerSize}px`,
                          backgroundColor: '#1E1A16',
                          clipPath: 'polygon(100% 0, 0 100%, 100% 100%)',
                        }}
                        className="absolute shadow-xs"
                      />
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'masking_tape') {
                  return (
                    <div
                      key={`ov-${sIdx}`}
                      style={{
                        left: `${leftPct + widthPct * 0.5}%`,
                        top: `${topPct}%`,
                        width: `${Math.max(18, Math.round(containerWidth * 0.14))}px`,
                        height: `${Math.max(6, Math.round(containerWidth * 0.042))}px`,
                        backgroundColor: 'rgba(235, 219, 185, 0.88)',
                        transform: `translate(-50%, -50%) rotate(${sIdx % 2 === 0 ? -3 : 3}deg)`,
                      }}
                      className="absolute border-x border-black/10 shadow-xs"
                    />
                  );
                }

                if (theme.overlayType === 'wax_seal') {
                  const sealSize = Math.max(20, Math.round(containerWidth * 0.075));
                  return (
                    <div
                      key={`ov-${sIdx}`}
                      style={{
                        left: `${leftPct + widthPct}%`,
                        top: `${topPct + heightPct}%`,
                        width: `${sealSize}px`,
                        height: `${sealSize}px`,
                        transform: 'translate(-55%, -55%)',
                        backgroundColor: '#7F1D1D',
                      }}
                      className="absolute rounded-full border-2 border-[#B91C1C] shadow-md flex items-center justify-center"
                    >
                      <div className="w-[62%] h-[62%] rounded-full border border-[#FCA5A5]/40 flex items-center justify-center font-serif font-bold text-[8px] text-[#FECACA]">
                        P.
                      </div>
                    </div>
                  );
                }

                if (theme.overlayType === 'film_sprockets') {
                  const railW = Math.max(8, Math.round(containerWidth * 0.032));
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      <div
                        style={{
                          left: `${leftPct}%`,
                          top: `${topPct}%`,
                          width: `${railW}px`,
                          height: `${heightPct}%`,
                          backgroundColor: 'rgba(18, 16, 14, 0.88)',
                        }}
                        className="absolute flex flex-col justify-around items-center py-1"
                      >
                        {[...Array(4)].map((_, k) => (
                          <div key={k} className="w-[55%] h-[10%] bg-[#F5F2EB]/90 rounded-[1px]" />
                        ))}
                      </div>
                      <div
                        style={{
                          left: `calc(${leftPct + widthPct}% - ${railW}px)`,
                          top: `${topPct}%`,
                          width: `${railW}px`,
                          height: `${heightPct}%`,
                          backgroundColor: 'rgba(18, 16, 14, 0.88)',
                        }}
                        className="absolute flex flex-col justify-around items-center py-1"
                      >
                        {[...Array(4)].map((_, k) => (
                          <div key={k} className="w-[55%] h-[10%] bg-[#F5F2EB]/90 rounded-[1px]" />
                        ))}
                      </div>
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'stamp_postmark') {
                  const stampSize = Math.max(26, Math.round(containerWidth * 0.11));
                  return (
                    <div
                      key={`ov-${sIdx}`}
                      style={{
                        left: `${leftPct + widthPct}%`,
                        top: `${topPct}%`,
                        width: `${stampSize}px`,
                        height: `${stampSize}px`,
                        transform: 'translate(-65%, -35%) rotate(-12deg)',
                      }}
                      className="absolute rounded-full border-2 border-[#7C2D12]/70 flex flex-col items-center justify-center opacity-80"
                    >
                      <span className="font-mono font-bold text-[7px] text-[#7C2D12] tracking-tighter leading-none">
                        AIR MAIL
                      </span>
                      <span className="font-mono text-[6px] text-[#7C2D12] leading-none mt-0.5">
                        POSE.
                      </span>
                    </div>
                  );
                }

                if (theme.overlayType === 'torn_paper') {
                  return (
                    <React.Fragment key={`ov-${sIdx}`}>
                      <div
                        style={{
                          left: `${leftPct + widthPct * 0.72}%`,
                          top: `calc(${topPct}% - 5px)`,
                          width: `${Math.max(20, Math.round(containerWidth * 0.12))}px`,
                          height: `${Math.max(8, Math.round(containerWidth * 0.036))}px`,
                          backgroundColor: sIdx % 2 === 0 ? 'rgba(244, 157, 184, 0.75)' : 'rgba(235, 219, 185, 0.85)',
                          transform: `rotate(${sIdx % 2 === 0 ? 18 : -16}deg)`,
                        }}
                        className="absolute border-x border-black/10 shadow-2xs"
                      />
                      {sIdx === 0 && (
                        <div
                          style={{
                            left: `${leftPct + 6}%`,
                            top: `calc(${topPct}% - 8px)`,
                            width: `${Math.max(8, Math.round(containerWidth * 0.03))}px`,
                            height: `${Math.max(18, Math.round(containerWidth * 0.075))}px`,
                          }}
                          className="absolute rounded-full border-2 border-[#8C6D46] opacity-85"
                        />
                      )}
                    </React.Fragment>
                  );
                }

                if (theme.overlayType === 'pressed_flowers') {
                  const flSize = Math.max(18, Math.round(containerWidth * 0.085));
                  return (
                    <svg
                      key={`ov-${sIdx}`}
                      style={{
                        left: sIdx % 2 === 0 ? `${leftPct}%` : `${leftPct + widthPct}%`,
                        top: `${topPct + heightPct * 0.85}%`,
                        width: `${flSize}px`,
                        height: `${flSize}px`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      className="absolute drop-shadow-xs"
                      viewBox="0 0 80 80"
                    >
                      <g fill="#FFFDF7" stroke="#D6CFC2" strokeWidth="1.5">
                        <ellipse cx="40" cy="18" rx="8" ry="14" />
                        <ellipse cx="40" cy="62" rx="8" ry="14" />
                        <ellipse cx="18" cy="40" rx="14" ry="8" />
                        <ellipse cx="62" cy="40" rx="14" ry="8" />
                      </g>
                      <circle cx="40" cy="40" r="10" fill="#EAB308" />
                    </svg>
                  );
                }

                if (theme.overlayType === 'lace_ribbon' && sIdx === 0) {
                  const bowW = Math.max(36, Math.round(containerWidth * 0.22));
                  return (
                    <svg
                      key={`ov-bow-${sIdx}`}
                      style={{
                        left: '50%',
                        top: `${Math.max(1.5, topPct * 0.5)}%`,
                        width: `${bowW}px`,
                        height: `${Math.round(bowW * 0.6)}px`,
                        transform: 'translate(-50%, -15%)',
                      }}
                      className="absolute drop-shadow-xs"
                      viewBox="0 0 120 72"
                    >
                      <path d="M60 32 C30 8, 8 14, 16 36 C24 48, 46 38, 60 34 Z" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2" />
                      <path d="M60 32 C90 8, 112 14, 104 36 C96 48, 74 38, 60 34 Z" fill="#F9A8D4" stroke="#DB2777" strokeWidth="2" />
                      <path d="M54 36 L38 66 L50 61 L60 38 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
                      <path d="M66 36 L82 66 L70 61 L60 38 Z" fill="#F472B6" stroke="#DB2777" strokeWidth="1.5" />
                      <circle cx="60" cy="34" r="6" fill="#FFFDF9" stroke="#DB2777" strokeWidth="2" />
                    </svg>
                  );
                }

                return null;
              })}
            </div>
          )}

          {/* Container-level Overlay Chrome (Airmail Stripes, Banderitas, Y2K Sparkles) */}
          {theme.overlayType === 'airmail_border' && (
            <div className="absolute inset-0 pointer-events-none z-25 flex flex-col justify-between">
              <div
                style={{
                  height: `${Math.max(5, Math.round(containerHeight * 0.018))}px`,
                  backgroundImage: 'repeating-linear-gradient(125deg, #B83A3A 0px, #B83A3A 10px, transparent 10px, transparent 18px, #1E3A5F 18px, #1E3A5F 28px, transparent 28px, transparent 36px)',
                }}
              />
              <div
                style={{
                  height: `${Math.max(5, Math.round(containerHeight * 0.018))}px`,
                  backgroundImage: 'repeating-linear-gradient(125deg, #B83A3A 0px, #B83A3A 10px, transparent 10px, transparent 18px, #1E3A5F 18px, #1E3A5F 28px, transparent 28px, transparent 36px)',
                }}
              />
            </div>
          )}

          {theme.overlayType === 'banderitas' && (
            <div className="absolute inset-x-0 top-0 pointer-events-none z-25 flex justify-between px-1">
              {['#DC2626', '#2563EB', '#FACC15', '#16A34A', '#EC4899', '#DC2626', '#2563EB', '#FACC15', '#16A34A'].map((c, idx) => (
                <div
                  key={idx}
                  style={{
                    width: 0,
                    height: 0,
                    borderLeft: `${Math.max(6, Math.round(containerWidth * 0.042))}px solid transparent`,
                    borderRight: `${Math.max(6, Math.round(containerWidth * 0.042))}px solid transparent`,
                    borderTop: `${Math.max(10, Math.round(containerWidth * 0.07))}px solid ${c}`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Specialized Template Variant Layouts (Newspaper, Wanted, Receipt, Postcard, Editorial Cover, Digicam, Ticket) */}
          {(() => {
            const variant = theme.templateVariant;
            if (!variant) return null;
            const tplMeta = { ...(theme.templateMeta || {}), ...(customTheme.templateMeta || {}) };
            const inkColor = theme.textColor || '#141413';
            const mutedColor = theme.accentColor || '#6E6456';
            const refW = containerWidth;

            if (variant === 'newspaper') {
              const paperTone = theme.bgColor || '#DFCCA4';
              const isClassic = layout.id === 'newspaper_classic';
              const isFront = layout.id === 'newspaper_front';
              const slotFrameGap = `${Math.max(2, Math.round(refW * 0.006))}px`;

              return (
                <div className="absolute inset-0 pointer-events-none z-15 overflow-hidden" style={{ color: inkColor }}>
                  {/* Authentic Aged Newsprint Patina + Ink Fiber Speckles */}
                  <div
                    className="absolute inset-0 opacity-35 mix-blend-multiply"
                    style={{
                      background:
                        'radial-gradient(ellipse at 20% 24%, rgba(162,130,82,0.28) 0%, transparent 42%), radial-gradient(ellipse at 80% 78%, rgba(154,120,72,0.34) 0%, transparent 48%), linear-gradient(180deg, rgba(110,85,50,0.08) 0%, transparent 15%, transparent 85%, rgba(110,85,50,0.1) 100%)',
                    }}
                  />
                  <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-85" viewBox="0 0 100 150" preserveAspectRatio="none">
                    {NEWSPRINT_SPECKLES.map((pt, idx) => (
                      <circle key={idx} cx={pt.x * 100} cy={pt.y * 150} r={pt.r * 100} fill={inkColor} opacity={pt.alpha} />
                    ))}
                  </svg>

                  {/* Double-Ruled Broadsheet Etched Frame around active photo slots */}
                  {effectiveSlots.map((slot, idx) => (
                    <div
                      key={`np-slot-frame-${idx}`}
                      style={{
                        left: `calc(${slot.x * 100}% - ${slotFrameGap})`,
                        top: `calc(${slot.y * 100}% - ${slotFrameGap})`,
                        width: `calc(${slot.w * 100}% + ${slotFrameGap} * 2)`,
                        height: `calc(${slot.h * 100}% + ${slotFrameGap} * 2)`,
                        borderColor: inkColor,
                        borderWidth: `${Math.max(1.2, Math.round(refW * 0.0032))}px`,
                        padding: `${Math.max(1, Math.round(refW * 0.0028))}px`,
                      }}
                      className="absolute border pointer-events-none"
                    >
                      <div style={{ borderColor: inkColor }} className="w-full h-full border opacity-80" />
                    </div>
                  ))}

                  {/* TOP BROADSHEET HEADER */}
                  {isClassic ? (
                    <div
                      style={{ height: '20.5%', color: inkColor }}
                      className="absolute inset-x-0 top-0 px-[6%] pt-[2.8%] flex flex-col justify-end overflow-hidden"
                    >
                      <div
                        style={{ fontSize: `${(refW * 0.106).toFixed(2)}px` }}
                        className="font-blackletter text-center leading-none tracking-normal truncate pb-[2.2%]"
                      >
                        {tplMeta.masthead || 'Manila Old Press'}
                      </div>
                      <div style={{ borderColor: inkColor }} className="border-t-2 pt-[1.1%]">
                        <div
                          style={{ fontSize: `${(refW * 0.021).toFixed(2)}px`, borderColor: inkColor }}
                          className="flex justify-between items-center font-serif font-bold uppercase tracking-wider border-b pb-[1.1%]"
                        >
                          <span className="truncate">{tplMeta.subheadline || 'POSE. DIGITAL SELF-PHOTO STUDIO'}</span>
                          <span className="flex-shrink-0 pl-2">{userDate}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{ height: '23.4%', color: inkColor }}
                      className="absolute inset-x-0 top-0 px-[6%] pt-[2.6%] flex flex-col justify-between overflow-hidden"
                    >
                      <div style={{ borderColor: inkColor }} className="border-t-2 pt-[1.1%]">
                        <div
                          style={{ fontSize: `${(refW * 0.02).toFixed(2)}px`, borderColor: inkColor }}
                          className="flex justify-between items-center font-serif font-bold uppercase tracking-wider border-b pb-[1.1%]"
                        >
                          <span className="truncate">{tplMeta.subheadline || 'VOL. CXXVII • POSE. DIGITAL STUDIO'}</span>
                          <span className="flex-shrink-0 pl-2">{userDate}</span>
                        </div>
                      </div>
                      <div
                        style={{ fontSize: `${(refW * 0.088).toFixed(2)}px` }}
                        className="font-blackletter text-center leading-none tracking-normal truncate"
                      >
                        {tplMeta.masthead || 'The Manila Chronicle'}
                      </div>
                      <div style={{ borderColor: inkColor }} className="border-y-2 py-[1%] text-center">
                        <div
                          style={{ fontSize: `${(refW * 0.054).toFixed(2)}px` }}
                          className="font-woodcut uppercase tracking-wide leading-none truncate"
                        >
                          {tplMeta.headline || userCaption || 'SEIZE THE MOMENT'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* REFERENCE-1 BROADSHEET FRONT PAGE (manila_chronicle / newspaper_front) */}
                  {isFront && (
                    <>
                      {/* Italic Newspaper Photo Captions beneath main plate & strip clippings */}
                      <div
                        style={{
                          left: '6%',
                          top: '54.3%',
                          width: '56.2%',
                          color: inkColor,
                          fontSize: `${(refW * 0.0138).toFixed(2)}px`,
                        }}
                        className="absolute font-serif italic opacity-85 truncate text-left"
                      >
                        {NEWSPAPER_COPY.front.captionMain}
                      </div>
                      <div
                        style={{
                          left: '6%',
                          top: '76.4%',
                          width: '56.2%',
                          color: inkColor,
                          fontSize: `${(refW * 0.0138).toFixed(2)}px`,
                        }}
                        className="absolute font-serif italic opacity-85 truncate text-left"
                      >
                        {NEWSPAPER_COPY.front.captionClippings}
                      </div>

                      {/* Hairline Vertical Column Gutter Divider */}
                      <div
                        style={{ left: '63.8%', top: '25%', height: '53.2%', borderColor: inkColor }}
                        className="absolute border-l opacity-75"
                      />

                      {/* Right Column: Dark Ink Script Box + Old Roll Feature + Etched Bellows Camera */}
                      <div
                        style={{ left: '65.2%', top: '25%', width: '28.8%', height: '53.2%', color: inkColor }}
                        className="absolute flex flex-col justify-between overflow-hidden text-left"
                      >
                        {/* Dark Ink Script Callout Box ("Free Studio") */}
                        <div style={{ backgroundColor: inkColor, borderColor: inkColor }} className="p-[2.6%] border-2 flex-shrink-0">
                          <div style={{ borderColor: paperTone, color: paperTone }} className="border p-[5%] text-center space-y-[2%]">
                            <div style={{ fontSize: `${(refW * 0.05).toFixed(2)}px` }} className="font-script leading-none">
                              {NEWSPAPER_COPY.front.boxScriptTitle}
                            </div>
                            <p style={{ fontSize: `${(refW * 0.0145).toFixed(2)}px` }} className="font-serif leading-[1.24] text-left opacity-95">
                              {NEWSPAPER_COPY.front.boxBody}
                            </p>
                          </div>
                        </div>

                        {/* Old Roll Column Story + Real Transparent Rolleiflex Camera Print */}
                        <div className="flex-1 flex flex-col gap-[2%] pt-[2.5%] overflow-hidden">
                          <div
                            style={{ fontSize: `${(refW * 0.0195).toFixed(2)}px`, borderColor: inkColor }}
                            className="font-woodcut uppercase tracking-tight leading-tight border-b pb-[1.5%]"
                          >
                            {tplMeta.locationText || 'OLD ROLL FILM'}
                          </div>
                          <p style={{ fontSize: `${(refW * 0.0124).toFixed(2)}px` }} className="font-serif italic leading-[1.15] opacity-85 pt-[1%]">
                            {NEWSPAPER_COPY.front.rollIntro}
                          </p>
                          <img
                            src="/assets/newspaper/rolleiflex-camera.png"
                            alt="Vintage Rolleiflex twin-lens camera"
                            style={{ filter: 'contrast(1.06) sepia(0.14)' }}
                            className="w-[74%] max-h-[38%] mx-auto object-contain mix-blend-multiply opacity-[0.92] flex-shrink-0 my-auto"
                          />
                          <div className="space-y-[1.5%]">
                            <div
                              style={{ fontSize: `${(refW * 0.0122).toFixed(2)}px`, borderColor: inkColor }}
                              className="font-mono font-bold uppercase tracking-wider border-t pt-[1.5%] opacity-85 truncate"
                            >
                              {NEWSPAPER_COPY.front.filmBullet}
                            </div>
                            <p style={{ fontSize: `${(refW * 0.0126).toFixed(2)}px` }} className="font-serif leading-[1.16] text-justify opacity-92">
                              {NEWSPAPER_COPY.front.filmBody}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Bottom Double-Bordered Broadsheet Feature Box ("POSE. STUDIO EDITIONS" + Movie Camera) */}
                      <div
                        style={{
                          left: '6%',
                          top: '79.6%',
                          width: '88%',
                          height: '17%',
                          borderColor: inkColor,
                          color: inkColor,
                        }}
                        className="absolute border-2 p-[0.55%] overflow-hidden"
                      >
                        <div style={{ borderColor: inkColor }} className="w-full h-full border px-[2.2%] py-[1.4%] flex items-center justify-between gap-[2.2%]">
                          <div className="flex-1 flex flex-col gap-[2%] h-full overflow-hidden text-left">
                            <div
                              style={{ fontSize: `${(refW * 0.028).toFixed(2)}px`, borderColor: inkColor }}
                              className="font-woodcut uppercase tracking-wide leading-none truncate border-b pb-[1.2%]"
                            >
                              {NEWSPAPER_COPY.front.footerTitle}
                            </div>
                            <div style={{ fontSize: `${(refW * 0.0118).toFixed(2)}px` }} className="grid grid-cols-2 gap-[3%] font-serif leading-[1.14] opacity-92 pt-[0.5%]">
                              <p className="text-justify">{NEWSPAPER_COPY.front.footerCol1}</p>
                              <div className="text-left space-y-[1.5%]">
                                <div style={{ fontSize: `${(refW * 0.0108).toFixed(2)}px` }} className="font-mono font-bold uppercase tracking-wider">
                                  {NEWSPAPER_COPY.front.footerCol2Title}
                                </div>
                                <p className="text-justify">{NEWSPAPER_COPY.front.footerCol2}</p>
                              </div>
                            </div>
                          </div>
                          <div className="w-[23%] h-full flex flex-col items-center justify-between flex-shrink-0 py-[0.5%]">
                            <img
                              src="/assets/newspaper/movie-camera.png"
                              alt="Vintage twin-reel motion picture camera"
                              style={{ filter: 'contrast(1.06) sepia(0.14)' }}
                              className="w-full h-[84%] object-contain mix-blend-multiply opacity-[0.92]"
                            />
                            <span style={{ fontSize: `${(refW * 0.0108).toFixed(2)}px` }} className="font-serif italic opacity-80 truncate max-w-full leading-none">
                              {NEWSPAPER_COPY.front.footerFigCaption}
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* REFERENCE-2 CLASSIC BROADSHEET (manila_old_press / newspaper_classic) */}
                  {isClassic && (
                    <>
                      {/* Vertical Gutter Divider Rule between Left and Right Press Columns */}
                      <div
                        style={{ left: '53%', top: '22%', height: '74%', borderColor: inkColor }}
                        className="absolute border-l opacity-60"
                      />

                      {/* Left Column: Unclipped Woodcut Headline -> Double-Framed Photo -> Italic Caption -> Drop Cap Dense Story -> Rotary Phone Box */}
                      <div style={{ left: '6%', top: '22%', width: '45.5%', color: inkColor }} className="absolute text-left overflow-hidden">
                        <div style={{ fontSize: `${(refW * 0.0315).toFixed(2)}px` }} className="font-woodcut uppercase tracking-tight leading-none truncate">
                          {tplMeta.headline || userCaption || 'SEIZE THE MOMENT'}
                        </div>
                      </div>

                      <div
                        style={{
                          left: '6%',
                          top: '50.6%',
                          width: '45.5%',
                          color: inkColor,
                          fontSize: `${(refW * 0.0132).toFixed(2)}px`,
                        }}
                        className="absolute font-serif italic opacity-85 truncate text-left"
                      >
                        {NEWSPAPER_COPY.classic.captionHero}
                      </div>

                      <div
                        style={{
                          left: '6%',
                          top: '53%',
                          width: '45.5%',
                          height: '25.2%',
                          color: inkColor,
                          fontSize: `${(refW * 0.0114).toFixed(2)}px`,
                        }}
                        className="absolute font-serif leading-[1.11] text-justify flex flex-col gap-[1.4%] overflow-hidden opacity-92"
                      >
                        <div className="space-y-[1.2%]">
                          <p>
                            <span
                              style={{ fontSize: `${(refW * 0.0285).toFixed(2)}px` }}
                              className="float-left font-black leading-[0.82] pr-[1.5%] pt-[0.4%]"
                            >
                              {NEWSPAPER_COPY.classic.storyP1.charAt(0)}
                            </span>
                            {NEWSPAPER_COPY.classic.storyP1.slice(1)}
                          </p>
                          <p>{NEWSPAPER_COPY.classic.storyP2}</p>
                          <p>{NEWSPAPER_COPY.classic.storyP3}</p>
                        </div>
                        <div style={{ borderColor: inkColor }} className="border-t pt-[1.2%] space-y-[1%]">
                          <div style={{ fontSize: `${(refW * 0.0108).toFixed(2)}px` }} className="font-mono font-bold uppercase tracking-wider opacity-85">
                            {NEWSPAPER_COPY.classic.storySubhead}
                          </div>
                          <p>{NEWSPAPER_COPY.classic.storyP4}</p>
                          <p>{NEWSPAPER_COPY.classic.storyP5}</p>
                          <p>{NEWSPAPER_COPY.classic.storyP6}</p>
                        </div>
                      </div>

                      {/* Bottom-Left Double-Bordered Real Rotary Telephone + POSE. DESK */}
                      <div
                        style={{ left: '6%', top: '79.2%', width: '45.5%', height: '16.5%', color: inkColor }}
                        className="absolute flex items-stretch gap-[3.5%] overflow-hidden text-left"
                      >
                        <div style={{ borderColor: inkColor }} className="w-[38%] h-full border-2 p-[1.8%] flex-shrink-0">
                          <div style={{ borderColor: inkColor }} className="w-full h-full border flex items-center justify-center p-[3%]">
                            <img
                              src="/assets/newspaper/rotary-phone.png"
                              alt="Vintage rotary dial telephone"
                              style={{ filter: 'contrast(1.06) sepia(0.14)' }}
                              className="w-full h-full object-contain mix-blend-multiply opacity-[0.92]"
                            />
                          </div>
                        </div>
                        <div className="flex-1 flex flex-col gap-[1.6%] overflow-hidden py-[0.3%]">
                          <div>
                            <div style={{ fontSize: `${(refW * 0.0205).toFixed(2)}px` }} className="font-woodcut uppercase leading-tight truncate">
                              {NEWSPAPER_COPY.classic.hotlineTitle}
                            </div>
                            <div style={{ fontSize: `${(refW * 0.0175).toFixed(2)}px` }} className="font-serif font-extrabold leading-tight">
                              {NEWSPAPER_COPY.classic.hotlineCode}
                            </div>
                            <div style={{ fontSize: `${(refW * 0.0108).toFixed(2)}px`, borderColor: inkColor }} className="font-mono font-semibold opacity-80 border-b border-dashed pb-[1%]">
                              {NEWSPAPER_COPY.classic.hotlineSub}
                            </div>
                          </div>
                          <div style={{ fontSize: `${(refW * 0.0110).toFixed(2)}px` }} className="font-serif leading-[1.11] text-justify opacity-92 space-y-[2%]">
                            <p>{NEWSPAPER_COPY.classic.hotlineBody}</p>
                            <p>{NEWSPAPER_COPY.classic.hotlineBody2}</p>
                          </div>
                        </div>
                      </div>

                      {/* Right Column: Tall Double-Bordered "CAMERAS..." Box + Tripod Cinema Camera + Specs Strip */}
                      <div
                        style={{
                          left: '54.5%',
                          top: '22.4%',
                          width: '39.5%',
                          height: '54.2%',
                          borderColor: inkColor,
                          color: inkColor,
                        }}
                        className="absolute border-2 p-[0.8%] overflow-hidden"
                      >
                        <div style={{ borderColor: inkColor }} className="w-full h-full border px-[5.5%] py-[4%] flex flex-col justify-between text-left">
                          <div className="space-y-[2.5%]">
                            <div style={{ fontSize: `${(refW * 0.035).toFixed(2)}px` }} className="font-woodcut uppercase tracking-wide text-center leading-none truncate">
                              {tplMeta.locationText || 'CAMERAS...'}
                            </div>
                            <p style={{ fontSize: `${(refW * 0.0132).toFixed(2)}px` }} className="font-serif leading-[1.17] text-justify opacity-92">
                              {NEWSPAPER_COPY.classic.camerasBody}
                            </p>
                          </div>
                          <img
                            src="/assets/newspaper/cinema-tripod.png"
                            alt="Vintage tripod twin-reel cinema camera"
                            style={{ filter: 'contrast(1.06) sepia(0.14)' }}
                            className="w-[88%] max-h-[56%] mx-auto my-auto object-contain mix-blend-multiply opacity-[0.92] flex-shrink-0"
                          />
                          <div style={{ borderColor: inkColor }} className="border-t pt-[2.5%] text-center space-y-[1%]">
                            <div style={{ fontSize: `${(refW * 0.0122).toFixed(2)}px` }} className="font-serif font-bold uppercase tracking-wider">
                              {NEWSPAPER_COPY.classic.camerasSubhead}
                            </div>
                            <div style={{ fontSize: `${(refW * 0.0112).toFixed(2)}px` }} className="font-mono uppercase tracking-wider opacity-80">
                              {NEWSPAPER_COPY.classic.camerasCaption}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          left: '54.5%',
                          top: '78%',
                          width: '39.5%',
                          height: '17.8%',
                          color: inkColor,
                          fontSize: `${(refW * 0.0110).toFixed(2)}px`,
                        }}
                        className="absolute font-serif leading-[1.11] text-justify flex flex-col justify-between overflow-hidden opacity-92"
                      >
                        <div className="space-y-[1.1%]">
                          <div style={{ fontSize: `${(refW * 0.0114).toFixed(2)}px`, borderColor: inkColor }} className="font-mono font-bold uppercase tracking-wider border-b pb-[0.7%]">
                            {NEWSPAPER_COPY.classic.rightFooterTitle}
                          </div>
                          <p>{NEWSPAPER_COPY.classic.rightFooterBody}</p>
                          <p>{NEWSPAPER_COPY.classic.rightFooterBody2}</p>
                          <p>{NEWSPAPER_COPY.classic.rightFooterBody3}</p>
                          <p>{NEWSPAPER_COPY.classic.rightFooterBody4}</p>
                        </div>
                        <div style={{ fontSize: `${(refW * 0.0106).toFixed(2)}px`, borderColor: inkColor }} className="font-mono uppercase tracking-wider border-t pt-[0.9%] opacity-80 truncate mt-auto">
                          {NEWSPAPER_COPY.classic.bottomFolio}
                        </div>
                      </div>
                    </>
                  )}

                  {/* Fallback subtle folio for custom user-chosen layouts */}
                  {!isFront && !isClassic && (
                    <div
                      style={{
                        left: '6%',
                        bottom: '2.2%',
                        width: '88%',
                        color: inkColor,
                        borderColor: inkColor,
                        fontSize: `${(refW * 0.019).toFixed(2)}px`,
                      }}
                      className="absolute border-t pt-[2px] flex justify-between font-mono uppercase tracking-wider opacity-85"
                    >
                      <span>POSE. DIGITAL SELF-PHOTO STUDIO</span>
                      <span>PRINTED IN 300 DPI</span>
                    </div>
                  )}
                </div>
              );
            }

            if (variant === 'wanted') {
              const headlineStr = tplMeta.headline || 'DEAD or ALIVE';
              const orMatch = headlineStr.match(/^(.*?)\s+(or)\s+(.*)$/i);
              const pad = refW * 0.018;

              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
                  {/* Heavy Charred Burnt Edge Vignette + Mottled Age Spots */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(ellipse at 50% 48%, transparent 48%, rgba(74,48,26,0.28) 76%, rgba(28,16,8,0.82) 100%)',
                    }}
                  />

                  {/* Distressed Dry-Brush Grunge Border around Wanted Slot */}
                  {effectiveSlots.map((slot, sIdx) => {
                    const fx = slot.x * 100;
                    const fy = slot.y * 100;
                    const fw = slot.w * 100;
                    const fh = slot.h * 100;
                    const bleedX = 2.6;
                    const bleedY = 2.2;
                    return (
                      <svg
                        key={`wanted-grunge-${sIdx}`}
                        viewBox="0 0 200 200"
                        preserveAspectRatio="none"
                        style={{
                          left: `${fx - bleedX}%`,
                          top: `${fy - bleedY}%`,
                          width: `${fw + bleedX * 2}%`,
                          height: `${fh + bleedY * 2}%`,
                        }}
                        className="absolute overflow-visible"
                      >
                        <rect
                          x="8"
                          y="8"
                          width="184"
                          height="184"
                          fill="none"
                          stroke={inkColor}
                          strokeWidth="3.5"
                          opacity="0.88"
                        />
                        {WANTED_GRUNGE_SPECKS.map((sp, k) => {
                          let rx = 0;
                          let ry = 0;
                          let rw = 2;
                          let rh = 2;
                          if (sp.side === 'top') {
                            rx = 6 + sp.t * 184;
                            ry = 6 + sp.off * 184;
                            rw = sp.len * 184;
                            rh = sp.thick * 184;
                          } else if (sp.side === 'bottom') {
                            rx = 6 + sp.t * 184;
                            ry = 191 + sp.off * 184;
                            rw = sp.len * 184;
                            rh = sp.thick * 184;
                          } else if (sp.side === 'left') {
                            rx = 6 + sp.off * 184;
                            ry = 6 + sp.t * 184;
                            rw = sp.thick * 184;
                            rh = sp.len * 184;
                          } else {
                            rx = 191 + sp.off * 184;
                            ry = 6 + sp.t * 184;
                            rw = sp.thick * 184;
                            rh = sp.len * 184;
                          }
                          return (
                            <rect
                              key={k}
                              x={rx}
                              y={ry}
                              width={rw}
                              height={rh}
                              fill={inkColor}
                              opacity={sp.alpha}
                            />
                          );
                        })}
                      </svg>
                    );
                  })}

                  {/* Top WANTED + DEAD or ALIVE */}
                  <div
                    style={{ top: '4.2%', paddingLeft: `${pad}px`, paddingRight: `${pad}px` }}
                    className="absolute inset-x-0 text-center leading-none"
                  >
                    <div
                      style={{ fontSize: `${(refW * 0.156).toFixed(2)}px` }}
                      className="font-woodcut uppercase tracking-[0.04em] leading-none"
                    >
                      {tplMeta.masthead || 'WANTED'}
                    </div>
                    <div
                      style={{ fontSize: `${(refW * 0.088).toFixed(2)}px`, marginTop: `${(refW * 0.016).toFixed(2)}px` }}
                      className="font-woodcut leading-none tracking-[0.03em]"
                    >
                      {orMatch ? (
                        <>
                          <span className="uppercase">{orMatch[1]} </span>
                          <span style={{ fontSize: '0.74em' }} className="lowercase">
                            {orMatch[2]}
                          </span>
                          <span className="uppercase"> {orMatch[3]}</span>
                        </>
                      ) : (
                        <span className="uppercase">{headlineStr}</span>
                      )}
                    </div>
                  </div>

                  {/* Bottom REWARD + Bounty Amount */}
                  <div
                    style={{ bottom: '4.8%', paddingLeft: `${pad}px`, paddingRight: `${pad}px` }}
                    className="absolute inset-x-0 text-center leading-none"
                  >
                    <div
                      style={{ fontSize: `${(refW * 0.084).toFixed(2)}px` }}
                      className="font-woodcut uppercase tracking-[0.06em] leading-none"
                    >
                      {tplMeta.subheadline || 'REWARD'}
                    </div>
                    {tplMeta.locationText && (
                      <div
                        style={{ fontSize: `${(refW * 0.095).toFixed(2)}px`, marginTop: `${(refW * 0.018).toFixed(2)}px` }}
                        className="font-woodcut uppercase tracking-[0.02em] leading-none truncate"
                      >
                        {tplMeta.locationText}
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            if (variant === 'receipt') {
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 flex flex-col justify-between overflow-hidden">
                  {/* Top Serrated Receipt Header */}
                  <div className="px-[8%] pt-[4%] text-center leading-tight">
                    <div style={{ fontSize: `${(refW * 0.056).toFixed(2)}px` }} className="font-mono font-bold tracking-wide uppercase truncate">
                      {tplMeta.masthead || 'RECEIPT PHOTOBOOTH'}
                    </div>
                    <div style={{ fontSize: `${(refW * 0.028).toFixed(2)}px` }} className="font-mono opacity-75 mt-[1px] truncate">
                      {userDate} • {tplMeta.subheadline || 'POSE STUDIO'}
                    </div>
                    <div style={{ borderColor: inkColor }} className="border-b border-dashed opacity-45 mt-[3px]" />
                  </div>
                  {/* Bottom Itemized Slip */}
                  <div className="px-[8%] pb-[4%] text-center leading-tight">
                    <div style={{ borderColor: inkColor }} className="border-t border-dashed opacity-45 mb-[3px]" />
                    <div style={{ fontSize: `${(refW * 0.036).toFixed(2)}px` }} className="font-mono font-bold uppercase tracking-wide truncate">
                      {tplMeta.headline || 'THANK YOU! HAVE A NICE DAY'}
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'postcard') {
              const isWideCard = layout.aspectRatio === '3 / 2';
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
                  {isWideCard ? (
                    <div
                      style={{ left: '56%', top: '10%', width: '39%', height: '80%', borderColor: inkColor }}
                      className="absolute border-l border-dashed pl-[3.5%] flex flex-col justify-between py-[2%]"
                    >
                      {/* Stamp + Postmark Top Right */}
                      <div className="flex justify-between items-start gap-[2%] min-w-0">
                        <div className="space-y-[2%] flex-1 min-w-0 pr-[2%]">
                          <div style={{ fontSize: `${(refW * 0.022).toFixed(2)}px`, color: mutedColor }} className="font-mono font-bold uppercase tracking-wider leading-[1.25] break-words">
                            {tplMeta.masthead || 'PAR AVION'}
                          </div>
                          <div style={{ fontSize: `${(refW * 0.034).toFixed(2)}px` }} className="font-serif font-bold leading-tight break-words">
                            {tplMeta.headline || 'POST CARD'}
                          </div>
                        </div>
                        <div
                          style={{ width: `${(refW * 0.105).toFixed(2)}px`, height: `${(refW * 0.13).toFixed(2)}px`, borderColor: mutedColor }}
                          className="border-2 border-dashed flex flex-col items-center justify-center p-0.5 bg-white/75 flex-shrink-0"
                        >
                          <span style={{ fontSize: `${(refW * 0.015).toFixed(2)}px`, color: mutedColor }} className="font-mono font-bold">
                            AIR MAIL
                          </span>
                          <span style={{ fontSize: `${(refW * 0.022).toFixed(2)}px` }} className="font-serif font-black">
                            50¢
                          </span>
                        </div>
                      </div>

                      {/* Destination & Address Lines */}
                      <div className="space-y-[6%]">
                        <div style={{ fontSize: `${(refW * 0.022).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase tracking-wider truncate">
                          {tplMeta.subheadline || 'MANILA, PHILIPPINES'}
                        </div>
                        <div style={{ fontSize: `${(refW * 0.03).toFixed(2)}px` }} className="font-handwriting leading-snug break-words">
                          {tplMeta.locationText || 'Wish you were here!'}
                        </div>
                        {[0, 1, 2].map((l) => (
                          <div key={l} style={{ borderColor: inkColor }} className="border-b opacity-30 w-full" />
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between px-[7%] py-[4.5%]">
                      <div className="flex justify-between items-center gap-2">
                        <span style={{ fontSize: `${(refW * 0.034).toFixed(2)}px`, color: mutedColor }} className="font-mono font-bold uppercase tracking-widest truncate">
                          ✈ {tplMeta.masthead || 'POST CARD'}
                        </span>
                        <span style={{ fontSize: `${(refW * 0.026).toFixed(2)}px` }} className="font-mono opacity-75 flex-shrink-0">
                          {tplMeta.subheadline || userDate}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (variant === 'editorial_cover') {
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 px-[6%] pt-[2.2%] flex flex-col justify-between overflow-hidden">
                  <div className="text-center leading-none">
                    <div
                      style={{ fontSize: `${(refW * 0.16).toFixed(2)}px` }}
                      className="font-serif font-black tracking-tight uppercase leading-none truncate"
                    >
                      {tplMeta.masthead || 'ATELIER'}
                    </div>
                    <div style={{ fontSize: `${(refW * 0.022).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase tracking-[0.2em] mt-[1%] truncate">
                      {tplMeta.subheadline || 'SPECIAL EDITION'}
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'digicam') {
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 flex flex-col justify-between p-[5%] overflow-hidden">
                  {/* Top Camera LCD HUD */}
                  <div className="flex items-center justify-between px-[4%] pt-[1%]">
                    <span style={{ fontSize: `${(refW * 0.028).toFixed(2)}px` }} className="font-mono font-bold flex items-center gap-1">
                      <span style={{ width: `${(refW * 0.022).toFixed(2)}px`, height: `${(refW * 0.022).toFixed(2)}px` }} className="inline-block rounded-full bg-red-500" />
                      {tplMeta.masthead || '4.0MP'}
                    </span>
                    <span style={{ fontSize: `${(refW * 0.026).toFixed(2)}px` }} className="font-mono opacity-80">
                      {tplMeta.subheadline || 'FLASH ON'}
                    </span>
                  </div>
                  {/* Bottom Metallic Digicam Controls (D-Pad + Buttons) */}
                  <div style={{ height: '32%' }} className="flex items-center justify-between px-[8%] pb-[4%]">
                    <div
                      style={{ width: `${(refW * 0.22).toFixed(2)}px`, height: `${(refW * 0.22).toFixed(2)}px` }}
                      className="rounded-full border-2 border-slate-500/70 bg-gradient-to-br from-white/80 to-slate-400/70 shadow-inner flex items-center justify-center"
                    >
                      <div className="w-[42%] h-[42%] rounded-full border border-slate-600/60 bg-slate-200/80" />
                    </div>
                    <div className="flex flex-col items-end gap-[6%]">
                      <div className="flex gap-[8%]">
                        <div style={{ width: `${(refW * 0.07).toFixed(2)}px`, height: `${(refW * 0.07).toFixed(2)}px` }} className="rounded-full bg-slate-200 border border-slate-500/60 shadow-2xs" />
                        <div style={{ width: `${(refW * 0.07).toFixed(2)}px`, height: `${(refW * 0.07).toFixed(2)}px` }} className="rounded-full bg-slate-200 border border-slate-500/60 shadow-2xs" />
                      </div>
                      <span style={{ fontSize: `${(refW * 0.024).toFixed(2)}px` }} className="font-mono font-bold tracking-wider">
                        {tplMeta.headline || 'DCIM_0418.JPG'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'ticket') {
              const isBoardingPass = layout.aspectRatio === '3 / 2';
              if (isBoardingPass) {
                return (
                  <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
                    {/* Top Boarding Header strictly above slots (3%..20% < 23% slot top) */}
                    <div
                      style={{ left: '5.5%', top: '3.5%', width: '70%', height: '16.5%', borderColor: mutedColor }}
                      className="absolute border-b border-dashed flex flex-col justify-center overflow-hidden text-left"
                    >
                      <div style={{ fontSize: `${(refW * 0.024).toFixed(2)}px` }} className="font-mono font-black tracking-normal uppercase leading-tight truncate">
                        ★ {tplMeta.masthead || 'BOARDING PASS • POSE AIRWAYS'}
                      </div>
                      <div style={{ fontSize: `${(refW * 0.0155).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase tracking-wide mt-[1%] truncate">
                        {tplMeta.subheadline || 'GATE B12 • FIRST CLASS MEMORIES'}
                      </div>
                    </div>

                    {/* Bottom Strip beneath slots (y > 81%) */}
                    <div
                      style={{ left: '5.5%', bottom: '4.5%', width: '70%', color: mutedColor, fontSize: `${(refW * 0.016).toFixed(2)}px` }}
                      className="absolute flex justify-between items-center font-mono uppercase tracking-wider truncate"
                    >
                      <span>{tplMeta.headline || 'MNL ✈ TYO'}</span>
                      <span>{userDate || 'POSE. AIRWAYS'}</span>
                    </div>

                    {/* Right Tear-Off Stub Column */}
                    <div
                      style={{ left: '77.5%', top: '6%', width: '17.5%', height: '88%', borderColor: mutedColor }}
                      className="absolute border-l border-dashed pl-[2.2%] flex flex-col justify-between py-[1%] text-left overflow-hidden"
                    >
                      <div className="space-y-[6%]">
                        <div style={{ fontSize: `${(refW * 0.014).toFixed(2)}px`, color: mutedColor }} className="font-mono font-bold uppercase tracking-widest">
                          BOARDING
                        </div>
                        <div style={{ fontSize: `${(refW * 0.022).toFixed(2)}px` }} className="font-mono font-black leading-tight break-words">
                          {tplMeta.headline || 'MNL ✈ TYO'}
                        </div>
                        <div style={{ fontSize: `${(refW * 0.013).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase leading-snug">
                          {userDate || 'FIRST CLASS'}
                        </div>
                      </div>
                      {/* Stub Barcode Stripes */}
                      <div className="w-full h-[22%] flex items-stretch gap-[2%] opacity-80">
                        {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2].map((w, idx) => (
                          <div key={idx} style={{ backgroundColor: inkColor, flexGrow: w }} className="h-full" />
                        ))}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
                  {/* Top Cinema Ticket Header strictly above slots (2.2%..12.6% < 14.5% slot top) */}
                  <div
                    style={{ left: '6%', top: '2.2%', width: '88%', height: '10.4%', borderColor: mutedColor }}
                    className="absolute border-b border-dashed flex flex-col items-center justify-center text-center overflow-hidden"
                  >
                    <div style={{ fontSize: `${(refW * 0.036).toFixed(2)}px` }} className="font-mono font-black tracking-normal uppercase leading-tight truncate max-w-full">
                      ★ {tplMeta.masthead || 'ADMIT ONE • CINEMA TICKET'} ★
                    </div>
                    <div style={{ fontSize: `${(refW * 0.019).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase tracking-wide mt-[1%] truncate max-w-full">
                      {tplMeta.subheadline || 'ROW A • SEAT 04 • SERIES 1998'}
                    </div>
                  </div>

                  {/* Bottom Ticket Stub below slots (y: 83.8%..96.5% > 81.5% slot bottom) */}
                  <div
                    style={{ left: '6%', top: '83.8%', width: '88%', height: '12.5%', borderColor: mutedColor }}
                    className="absolute border-t border-dashed flex flex-col items-center justify-center text-center overflow-hidden"
                  >
                    <div style={{ fontSize: `${(refW * 0.028).toFixed(2)}px` }} className="font-mono font-bold uppercase tracking-wider truncate max-w-full">
                      ★ {tplMeta.headline || 'MIDNIGHT FEATURE'} ★
                    </div>
                    <div style={{ fontSize: `${(refW * 0.017).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase tracking-wider mt-[1%] opacity-85 truncate max-w-full">
                      {userDate || 'NO. 00842 • POSE. CINEMA'}
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'polaroid_card') {
              const showBottomLabel = Boolean(caption || (showDate && userDate));
              const chinSlot = (layout.id === 'polaroid_staggered' ? effectiveSlots[effectiveSlots.length - 1] : effectiveSlots[0]) || effectiveSlots[0];
              if (!showBottomLabel || !chinSlot) return null;
              const chinMat = getPolaroidMatBox(chinSlot, false);
              const chinCenterY = ((chinSlot.y + chinSlot.h) + (chinMat.y + chinMat.h)) / 2;
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 overflow-hidden">
                  <div
                    style={{
                      left: `${(chinMat.x * 100 + 2).toFixed(2)}%`,
                      top: `${(chinCenterY * 100).toFixed(2)}%`,
                      width: `${(chinMat.w * 100 - 4).toFixed(2)}%`,
                      transform: 'translateY(-50%)',
                      fontSize: `${(refW * (layout.id === 'polaroid_staggered' ? 0.036 : 0.044)).toFixed(2)}px`,
                    }}
                    className="absolute text-center font-handwriting leading-tight truncate opacity-85"
                  >
                    {caption || userDate}
                  </div>
                </div>
              );
            }

            if (variant === 'taped_strip') {
              return (
                <div className="absolute inset-0 pointer-events-none z-25 overflow-hidden">
                  {/* Semi-translucent off-white masking tape pinning the top of the strip */}
                  <div
                    style={{
                      left: '50%',
                      top: '4.8%',
                      width: '30%',
                      height: '4.6%',
                      backgroundColor: 'rgba(247, 243, 232, 0.78)',
                      transform: 'translate(-50%, -50%) rotate(-1.5deg)',
                    }}
                    className="absolute border-x border-black/10 shadow-2xs"
                  />
                </div>
              );
            }

            if (variant === 'scrapbook_botanical') {
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-25 overflow-hidden">
                  {/* Draped folded pale sage-blue chiffon ribbon across top */}
                  <img
                    src="/assets/scrapbook/ribbon-banner.png"
                    alt=""
                    draggable={false}
                    style={{ left: '6%', top: '-2%', width: '96%', height: '32%', transform: 'rotate(5deg)' }}
                    className="absolute object-contain drop-shadow-md pointer-events-none select-none"
                  />

                  {/* Bottom-center pressed blue thistle sprig overlapping lower Polaroid */}
                  <img
                    src="/assets/scrapbook/blue-thistle.png"
                    alt=""
                    draggable={false}
                    style={{ left: '38%', top: '53%', width: '19%', height: '31%', transform: 'rotate(8deg)' }}
                    className="absolute object-contain drop-shadow-sm pointer-events-none select-none"
                  />

                  {/* Translucent sage masking tape pinning bottom stem */}
                  <div
                    style={{
                      left: '43.5%',
                      top: '77%',
                      width: '11%',
                      height: '3.4%',
                      backgroundColor: 'rgba(173, 198, 173, 0.85)',
                    }}
                    className="absolute shadow-2xs"
                  />

                  {/* Cursive memory quote pinned bottom-left over white gouache stroke */}
                  <div
                    style={{
                      left: '9%',
                      top: '67.5%',
                      width: '40%',
                      fontSize: `${(refW * 0.05).toFixed(2)}px`,
                      transform: 'rotate(-4deg)',
                    }}
                    className="absolute font-script leading-[1.12] text-left break-words drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]"
                  >
                    {caption || tplMeta.headline || 'Remember the memories you love most.'}
                  </div>
                </div>
              );
            }

            if (variant === 'receipt_tracklist') {
              const rows = (tplMeta.locationText || '01 GOLDEN HOUR   03:31 | 02 MEMORIES   04:00 | TOTAL   04:23')
                .split('|')
                .map((r) => r.trim())
                .filter(Boolean)
                .slice(0, 4);
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 overflow-hidden px-[9%]">
                  {/* Top Receipt Track Order Block */}
                  <div style={{ top: '2%', height: '24.5%' }} className="relative flex flex-col justify-between py-[2%]">
                    <div className="text-center leading-[0.98]">
                      <div style={{ fontSize: `${(refW * 0.088).toFixed(2)}px` }} className="font-sans font-black tracking-tight uppercase truncate">
                        {tplMeta.masthead || 'SUMMER GO CRAZY'}
                      </div>
                      <div style={{ fontSize: `${(refW * 0.032).toFixed(2)}px` }} className="font-mono font-bold uppercase tracking-wider mt-[2%]">
                        {tplMeta.subheadline || 'TRACK ORDER'}
                      </div>
                      <div style={{ fontSize: `${(refW * 0.025).toFixed(2)}px` }} className="font-mono opacity-65">
                        {userDate}
                      </div>
                    </div>
                    <div style={{ borderColor: inkColor }} className="border-t border-b border-dashed py-[2.5%] space-y-[1.5%]">
                      {rows.map((row, rIdx) => {
                        const isLast = rIdx === rows.length - 1;
                        return (
                          <div
                            key={rIdx}
                            style={{ fontSize: `${(refW * 0.026).toFixed(2)}px` }}
                            className={`font-mono flex justify-between uppercase leading-tight ${isLast ? 'font-bold pt-[1%] border-t border-dotted border-black/30' : 'opacity-85'}`}
                          >
                            <span className="truncate w-full text-left">{row}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Bottom Studio Colophon & QR Matrix */}
                  <div style={{ top: '78.2%', height: '20.5%' }} className="relative flex flex-col items-center justify-between py-[1.5%] text-center">
                    <div style={{ fontSize: `${(refW * 0.021).toFixed(2)}px` }} className="font-serif leading-tight opacity-75">
                      Crafted for the moment. Simple, effortless, timeless.
                    </div>
                    <div style={{ fontSize: `${(refW * 0.021).toFixed(2)}px` }} className="font-mono font-bold tracking-widest uppercase">
                      ALL RIGHTS RESERVED
                    </div>
                    <div
                      style={{ width: `${(refW * 0.145).toFixed(2)}px`, height: `${(refW * 0.145).toFixed(2)}px` }}
                      className="grid grid-cols-9 grid-rows-9 gap-[0.5px] p-[2px] bg-white border border-black/15"
                    >
                      {RECEIPT_QR_MATRIX.flatMap((row, ry) =>
                        row.map((bit, rx) => (
                          <div key={`${ry}-${rx}`} style={{ backgroundColor: bit ? inkColor : 'transparent' }} />
                        ))
                      )}
                    </div>
                    <div style={{ fontSize: `${(refW * 0.028).toFixed(2)}px` }} className="font-mono font-bold tracking-wider uppercase truncate max-w-full">
                      {tplMeta.headline || 'THE ART OF THE MOMENT'}
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'gazette') {
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 px-[7%] overflow-hidden">
                  {/* Top Editorial Broadsheet Header */}
                  <div style={{ top: '2.5%', height: '16%' }} className="relative flex flex-col justify-between text-center">
                    <div style={{ borderColor: inkColor }} className="border-t pt-[1.5%]">
                      <div style={{ fontSize: `${(refW * 0.088).toFixed(2)}px` }} className="font-blackletter leading-none truncate">
                        {tplMeta.masthead || 'The Celebration News'}
                      </div>
                    </div>
                    <div style={{ fontSize: `${(refW * 0.024).toFixed(2)}px` }} className="font-serif font-semibold tracking-[0.14em] uppercase truncate">
                      {tplMeta.headline || 'CELEBRATING THE STORY OF US'}
                    </div>
                    <div style={{ borderColor: inkColor, fontSize: `${(refW * 0.019).toFixed(2)}px` }} className="border-y py-[0.8%] flex justify-between font-mono uppercase opacity-80">
                      <span className="truncate">{tplMeta.subheadline || 'SPECIAL EDITION'}</span>
                      <span className="flex-shrink-0 pl-2">{userDate}</span>
                    </div>
                  </div>

                  {/* Lower Right Crossword + Milestones matching broadsheet spread */}
                  <div
                    style={{ left: '47.5%', top: '62.5%', width: '45.5%', height: '30.5%' }}
                    className="absolute flex flex-col justify-between text-left"
                  >
                    <div>
                      <div style={{ fontSize: `${(refW * 0.024).toFixed(2)}px`, borderColor: inkColor }} className="font-serif font-bold uppercase tracking-wider border-b pb-[1.5%] truncate">
                        {tplMeta.locationText || 'THE JOURNEY OF US'}
                      </div>
                      <div className="grid grid-cols-6 gap-[1px] mt-[4%] w-[78%] aspect-square border border-black/75 p-[1px] bg-white">
                        {GAZETTE_CROSSWORD_CELLS.flatMap((row, ry) =>
                          row.map((ch, rx) => (
                            <div
                              key={`${ry}-${rx}`}
                              style={{
                                fontSize: `${(refW * 0.018).toFixed(2)}px`,
                                backgroundColor: ch === '#' ? inkColor : '#FAF8F4',
                                color: ch === '#' ? 'transparent' : inkColor,
                              }}
                              className="border border-black/25 flex items-center justify-center font-mono font-bold leading-none"
                            >
                              {ch}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                    <div style={{ borderColor: inkColor }} className="border-t pt-[2.5%] grid grid-cols-4 gap-1 text-center">
                      {[
                        { v: getLocalDateParts().day, l: 'DAY' },
                        { v: '300', l: 'DPI' },
                        { v: getLocalDateParts().month, l: 'MO' },
                        { v: getLocalDateParts().yy, l: 'YR' },
                      ].map((st) => (
                        <div key={st.l}>
                          <div style={{ fontSize: `${(refW * 0.032).toFixed(2)}px` }} className="font-serif font-bold leading-none">{st.v}</div>
                          <div style={{ fontSize: `${(refW * 0.013).toFixed(2)}px` }} className="font-mono uppercase opacity-65 mt-0.5">{st.l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'calendar') {
              const cal = getCalendarGridData();
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 px-[7%] overflow-hidden">
                  {/* Top Month & Local Year Editorial Header */}
                  <div style={{ top: '2.5%', height: '10%', borderColor: inkColor }} className="relative border-b flex items-end justify-between pb-[1.5%]">
                    <div style={{ fontSize: `${(refW * 0.078).toFixed(2)}px` }} className="font-serif font-black tracking-tight leading-none truncate">
                      {cal.monthName}
                    </div>
                    <div className="text-right leading-tight flex-shrink-0 pl-2">
                      <div style={{ fontSize: `${(refW * 0.044).toFixed(2)}px` }} className="font-serif font-bold leading-none">
                        {cal.year}
                      </div>
                      <div style={{ fontSize: `${(refW * 0.017).toFixed(2)}px`, color: mutedColor }} className="font-mono uppercase tracking-wider">
                        {tplMeta.masthead || 'MONTHLY EDITION'}
                      </div>
                    </div>
                  </div>

                  {/* Live Local-Time Monthly Calendar Grid */}
                  <div
                    style={{ left: '7%', top: '59.5%', width: '86%', height: '35%' }}
                    className="absolute flex flex-col justify-between"
                  >
                    <div className="grid grid-cols-7 gap-y-[2%] text-center">
                      {cal.weekdayHeaders.map((wd) => (
                        <div key={wd} style={{ fontSize: `${(refW * 0.02).toFixed(2)}px`, color: mutedColor }} className="font-mono font-bold pb-[4%]">
                          {wd}
                        </div>
                      ))}
                      {cal.cells.map((cell, cIdx) => (
                        <div key={cIdx} className="flex items-center justify-center py-[2%]">
                          {cell && (
                            <span
                              style={{
                                fontSize: `${(refW * 0.025).toFixed(2)}px`,
                                backgroundColor: cell.isToday ? inkColor : 'transparent',
                                color: cell.isToday ? (theme.bgColor || '#FAF9F5') : inkColor,
                                width: `${(refW * 0.052).toFixed(2)}px`,
                                height: `${(refW * 0.052).toFixed(2)}px`,
                              }}
                              className={`inline-flex items-center justify-center rounded-full font-serif ${cell.isToday ? 'font-bold shadow-2xs' : 'font-medium'}`}
                            >
                              {cell.day}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                    <div style={{ borderColor: inkColor, fontSize: `${(refW * 0.02).toFixed(2)}px` }} className="border-t pt-[1.5%] flex justify-between font-mono uppercase opacity-75">
                      <span className="truncate">{tplMeta.headline || 'SCHEDULE & HIGHLIGHTS'}</span>
                      <span className="flex-shrink-0 pl-2">{userDate}</span>
                    </div>
                  </div>
                </div>
              );
            }

            if (variant === 'ig_feed') {
              return (
                <div style={{ color: inkColor }} className="absolute inset-0 pointer-events-none z-15 flex flex-col justify-between overflow-hidden">
                  {/* Top IG App Header + Profile Row */}
                  <div className="px-[5.5%] pt-[2.5%] space-y-[2.2%]">
                    <div className="flex items-center justify-between">
                      <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.052).toFixed(2)}px`, height: `${(refW * 0.052).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="1.8">
                        <rect x="3" y="6" width="18" height="14" rx="3" />
                        <circle cx="12" cy="13" r="3.5" />
                        <path d="M8 6l1.5-2h5L16 6" />
                      </svg>
                      <span style={{ fontSize: `${(refW * 0.058).toFixed(2)}px` }} className="font-script font-bold leading-none">
                        Instagram
                      </span>
                      <div className="flex items-center gap-[1.8cqw] relative">
                        <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.048).toFixed(2)}px`, height: `${(refW * 0.048).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="1.9">
                          <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 4 4.5 7.4 4.5c2 0 3.6 1 4.6 2.5 1-1.5 2.6-2.5 4.6-2.5C20 4.5 22.4 8 21.2 11.3c-1.7 4.4-9.2 9.2-9.2 9.2z" />
                        </svg>
                        <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.048).toFixed(2)}px`, height: `${(refW * 0.048).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="1.9">
                          <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.5-4.7A8.5 8.5 0 1 1 21 11.5z" />
                        </svg>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-[0.5%]">
                      <div className="flex items-center gap-[2%] min-w-0">
                        <div
                          style={{
                            width: `${(refW * 0.082).toFixed(2)}px`,
                            height: `${(refW * 0.082).toFixed(2)}px`,
                            background: 'linear-gradient(45deg, #F59E0B, #EC4899, #8B5CF6)',
                          }}
                          className="rounded-full p-[2px] flex-shrink-0"
                        >
                          <div className="w-full h-full rounded-full bg-white flex items-center justify-center font-serif font-bold text-[8px]">
                            P.
                          </div>
                        </div>
                        <div className="min-w-0 text-left leading-tight">
                          <div style={{ fontSize: `${(refW * 0.031).toFixed(2)}px` }} className="font-sans font-bold truncate">
                            {tplMeta.masthead || 'pose.studio'}
                          </div>
                          <div style={{ fontSize: `${(refW * 0.024).toFixed(2)}px` }} className="font-sans opacity-65 truncate">
                            {tplMeta.subheadline || 'The Best Day Ever'}
                          </div>
                        </div>
                      </div>
                      <div style={{ fontSize: `${(refW * 0.04).toFixed(2)}px` }} className="font-bold opacity-75">⋮</div>
                    </div>
                  </div>

                  {/* Bottom Engagement Row + Likes + Caption + App Nav */}
                  <div className="px-[5.5%] pb-[2%] space-y-[1.8%] text-left">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-[2.8%]">
                        <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.055).toFixed(2)}px`, height: `${(refW * 0.055).toFixed(2)}px` }} fill="#EF4444">
                          <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 4 4.5 7.4 4.5c2 0 3.6 1 4.6 2.5 1-1.5 2.6-2.5 4.6-2.5C20 4.5 22.4 8 21.2 11.3c-1.7 4.4-9.2 9.2-9.2 9.2z" />
                        </svg>
                        <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.052).toFixed(2)}px`, height: `${(refW * 0.052).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="1.9">
                          <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.5-4.7A8.5 8.5 0 1 1 21 11.5z" />
                        </svg>
                        <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.052).toFixed(2)}px`, height: `${(refW * 0.052).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="1.9">
                          <path d="M22 3L9.2 14M22 3l-6.5 18-3.8-7.6L3 9.8 22 3z" />
                        </svg>
                      </div>
                      <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.05).toFixed(2)}px`, height: `${(refW * 0.05).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="1.9">
                        <path d="M6 3h12v18l-6-4.5L6 21V3z" />
                      </svg>
                    </div>

                    <div style={{ fontSize: `${(refW * 0.026).toFixed(2)}px` }} className="font-sans flex items-center gap-[1.5%]">
                      <div className="flex -space-x-1">
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-400 border border-white" />
                        <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400 border border-white" />
                      </div>
                      <span>Liked by <strong>friends</strong> and <strong>others</strong></span>
                    </div>

                    <div style={{ fontSize: `${(refW * 0.025).toFixed(2)}px` }} className="font-sans leading-snug truncate">
                      <strong>{tplMeta.masthead || 'pose.studio'}</strong> {caption || tplMeta.headline || 'Together is our favorite place to be.'}
                    </div>
                    <div style={{ fontSize: `${(refW * 0.023).toFixed(2)}px`, color: mutedColor }} className="font-sans truncate">
                      {tplMeta.locationText || '#bestdayever #photobooth #pose'}
                    </div>

                    {/* Bottom App Icon Bar */}
                    <div className="border-t border-black/10 pt-[2%] flex items-center justify-around opacity-85">
                      <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.05).toFixed(2)}px`, height: `${(refW * 0.05).toFixed(2)}px` }} fill="currentColor">
                        <path d="M12 3l9 7.5V21h-6v-6H9v6H3V10.5L12 3z" />
                      </svg>
                      <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.048).toFixed(2)}px`, height: `${(refW * 0.048).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="11" cy="11" r="7" />
                        <path d="M20 20l-3.5-3.5" />
                      </svg>
                      <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.048).toFixed(2)}px`, height: `${(refW * 0.048).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="4" y="4" width="16" height="16" rx="4" />
                        <path d="M12 8v8M8 12h8" />
                      </svg>
                      <svg viewBox="0 0 24 24" style={{ width: `${(refW * 0.048).toFixed(2)}px`, height: `${(refW * 0.048).toFixed(2)}px` }} fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="5" width="18" height="14" rx="3" />
                        <polygon points="10,9 16,12 10,15" fill="currentColor" />
                      </svg>
                      <div style={{ width: `${(refW * 0.048).toFixed(2)}px`, height: `${(refW * 0.048).toFixed(2)}px` }} className="rounded-full bg-slate-300 border border-black/25" />
                    </div>
                  </div>
                </div>
              );
            }

            return null;
          })()}
        </div>

        {/* Footer Section: Clean POSE. Logo & Date (hidden on bespoke/new templates that bring their own chrome) */}
        {!(theme.templateVariant || theme.hideDefaultFooter) && (
        <div 
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: `${(layout.footerHeight || 0.065) * 100}%`,
            color: theme.textColor || '#141413'
          }}
          className="z-10 flex flex-col items-center justify-center px-2 py-0.5 text-center pointer-events-none overflow-hidden"
        >
          {(() => {
            const footerPx = Math.max(14, (layout.footerHeight || 0.065) * containerHeight);
            const refDim = Math.min(containerWidth, containerHeight * 0.72);
            const hasBottomLogo = Boolean(showLogo && logoPosition === 'bottom');
            const hasDate = Boolean(userDate && showDate && hasBottomLogo);
            const hasCaption = Boolean(userCaption);
            const hasBarcode = Boolean(showBarcode && theme.showBarcode);

            const baseBadge = Math.max(6, refDim * 0.042);
            const baseLogoFont = Math.max(5, refDim * 0.034);
            const baseDateFont = Math.max(4.5, refDim * 0.023);
            const scaleFactor = (captionSize || 13) / 13;
            const baseCaptionFont = Math.max(
              5.5,
              refDim * (theme.fontStyle === 'handwriting' || theme.fontStyle === 'script' ? 0.042 : 0.031) * scaleFactor
            );
            const baseBarcodeH = Math.max(3, footerPx * 0.13);

            let naturalH = 0;
            let count = 0;
            if (hasBottomLogo) { naturalH += baseBadge; count++; }
            if (hasDate) { naturalH += baseDateFont * 1.15; count++; }
            if (hasCaption) { naturalH += baseCaptionFont * 1.2; count++; }
            if (hasBarcode) { naturalH += baseBarcodeH; count++; }

            const gap = Math.max(1, footerPx * 0.05);
            const totalNeeded = naturalH + Math.max(0, count - 1) * gap;
            const fitScale = totalNeeded > footerPx * 0.9 ? (footerPx * 0.9) / totalNeeded : 1;

            const badgeSize = Math.max(5, baseBadge * fitScale);
            const logoFontPx = Math.max(4.5, baseLogoFont * fitScale);
            const dateFontPx = Math.max(4, baseDateFont * fitScale);
            const captionFontPx = Math.max(4.5, baseCaptionFont * fitScale);
            const barcodeH = Math.max(2, baseBarcodeH * fitScale);
            const barcodeW = Math.max(24, refDim * 0.24 * fitScale);
            const rowGap = Math.max(0.5, gap * fitScale);

            return (
              <div
                style={{ gap: `${rowGap}px` }}
                className="flex flex-col items-center justify-center w-full select-none leading-none"
              >
                {hasBottomLogo && (
                  <div
                    style={{ color: theme.textColor || '#141413' }}
                    className="flex items-center justify-center gap-1 leading-none"
                  >
                    <span
                      style={{
                        width: `${badgeSize}px`,
                        height: `${badgeSize}px`,
                        fontSize: `${Math.max(4, badgeSize * 0.55)}px`,
                        backgroundColor: theme.textColor || '#141413',
                        color: theme.bgColor || '#FAF9F6',
                      }}
                      className="rounded-full flex items-center justify-center font-serif font-black shadow-2xs leading-none flex-shrink-0"
                    >
                      P.
                    </span>
                    <span
                      style={{ fontSize: `${logoFontPx}px` }}
                      className="font-serif font-black tracking-widest uppercase leading-none"
                    >
                      POSE.
                    </span>
                  </div>
                )}

                {hasDate && (
                  <div
                    style={{
                      color: theme.accentColor || theme.textColor || '#8E877B',
                      fontSize: `${dateFontPx}px`,
                    }}
                    className={`tracking-wider leading-none ${
                      theme.fontStyle === 'mono' ? 'font-mono' : 'font-sans'
                    }`}
                  >
                    {userDate}
                  </div>
                )}

                {hasCaption && (
                  <div
                    style={{ fontSize: `${captionFontPx}px` }}
                    className={`${fontClass} font-bold tracking-tight leading-none line-clamp-1 max-w-full`}
                  >
                    {userCaption}
                  </div>
                )}

                {hasBarcode && (
                  <div
                    style={{ width: `${barcodeW}px`, height: `${barcodeH}px` }}
                    className="opacity-60 flex justify-between items-center overflow-hidden"
                  >
                    {[4, 2, 6, 2, 3, 5, 2, 4, 3, 2, 5, 2, 3, 6, 2].map((w, idx) => (
                      <div
                        key={`bar-${idx}`}
                        style={{
                          width: `${Math.max(0.5, w * 0.5 * fitScale)}px`,
                          backgroundColor: theme.accentColor || theme.textColor || '#141413',
                        }}
                        className="h-full"
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
        )}

        {/* Canva-Style Smart Alignment Guide Lines (Shown smoothly while dragging frames, stickers, or centered photo pan) */}
        {(alignGuides.canvasX !== null || alignGuides.canvasY !== null) && (
          <div className="absolute inset-0 pointer-events-none z-50">
            {alignGuides.canvasX !== null && (
              <div
                style={{ left: `${alignGuides.canvasX * 100}%` }}
                className="absolute inset-y-0 w-[1.5px] border-l border-dashed border-pink-500/90 shadow-2xs"
              />
            )}
            {alignGuides.canvasY !== null && (
              <div
                style={{ top: `${alignGuides.canvasY * 100}%` }}
                className="absolute inset-x-0 h-[1.5px] border-t border-dashed border-pink-500/90 shadow-2xs"
              />
            )}
          </div>
        )}

        {alignGuides.slotIndex !== null && effectiveSlots[alignGuides.slotIndex] && (alignGuides.slotCenterX || alignGuides.slotCenterY) && (
          <div
            style={{
              left: `${effectiveSlots[alignGuides.slotIndex].x * 100}%`,
              top: `${effectiveSlots[alignGuides.slotIndex].y * 100}%`,
              width: `${effectiveSlots[alignGuides.slotIndex].w * 100}%`,
              height: `${effectiveSlots[alignGuides.slotIndex].h * 100}%`,
            }}
            className="absolute pointer-events-none z-50"
          >
            {alignGuides.slotCenterX && (
              <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-pink-500/90" />
            )}
            {alignGuides.slotCenterY && (
              <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-pink-500/90" />
            )}
          </div>
        )}

        {/* Placed Stickers Layer (Fully Draggable, Rotatable, Scalable & Layerable) */}
        {stickers.map((stk, stkIdx) => {
          const isStkActive = activeStickerId === stk.id;
          const svgWidthPx = Math.round((stk.size || 0.25) * containerWidth);
          const emojiPx = Math.round(0.085 * containerWidth);
          const badgeFontPx = Math.max(8, Math.round(0.032 * containerWidth));

          return (
            <div
              key={stk.id}
              onClick={(e) => {
                e.stopPropagation();
                setActiveStickerId(stk.id);
                onSelectSlot?.(null);
              }}
              onPointerDown={(e) => handleStickerPointerDown(e, stk)}
              onPointerMove={(e) => handleStickerPointerMove(e, stk.id)}
              onPointerUp={handleStickerPointerUp}
              onPointerCancel={handleStickerPointerUp}
              style={{
                left: `${stk.x * 100}%`,
                top: `${stk.y * 100}%`,
                zIndex: isStkActive ? 40 : 30 + stkIdx,
                transform: `translate(-50%, -50%) rotate(${stk.rotation || 0}deg) scale(${stk.scale || 1})`,
              }}
              className={`absolute cursor-move group select-none touch-none min-w-[36px] min-h-[36px] flex items-center justify-center ${
                isStkActive ? 'ring-2 ring-studio-900/90 ring-offset-2 rounded-lg' : ''
              }`}
            >
              {stk.type === 'svg' ? (
                <div 
                  style={{
                    width: `${svgWidthPx}px`,
                    aspectRatio: `${stk.aspect || 1}`
                  }}
                  className="pointer-events-none select-none drop-shadow-md flex items-center justify-center"
                >
                  <img
                    src={stk.url}
                    alt={stk.label}
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                </div>
              ) : stk.type === 'emoji' ? (
                <span
                  style={{ fontSize: `${emojiPx}px`, lineHeight: 1 }}
                  className="filter drop-shadow-md select-none pointer-events-none"
                >
                  {stk.text}
                </span>
              ) : (
                <div 
                  style={{
                    backgroundColor: stk.bg || '#141413',
                    color: stk.color || '#FAF9F6',
                    fontSize: `${badgeFontPx}px`,
                    padding: `${Math.round(badgeFontPx * 0.35)}px ${Math.round(badgeFontPx * 0.7)}px`,
                  }}
                  className="rounded font-mono font-bold tracking-wider shadow-sm uppercase whitespace-nowrap pointer-events-none"
                >
                  {stk.text}
                </div>
              )}

              {/* Top Rotation Lollipop Handle */}
              {isStkActive && (
                <div
                  data-sticker-control="true"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const rect = containerRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    const centerX = rect.left + stk.x * rect.width;
                    const centerY = rect.top + stk.y * rect.height;
                    const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX);
                    const initRot = stk.rotation || 0;
                    const onMove = (mEvt) => {
                      const curAngle = Math.atan2(mEvt.clientY - centerY, mEvt.clientX - centerX);
                      const degDelta = ((curAngle - startAngle) * 180) / Math.PI;
                      onUpdateSticker?.(stk.id, { rotation: Math.round(initRot + degDelta) });
                    };
                    const onUp = () => {
                      window.removeEventListener('pointermove', onMove);
                      window.removeEventListener('pointerup', onUp);
                    };
                    window.addEventListener('pointermove', onMove);
                    window.addEventListener('pointerup', onUp);
                  }}
                  style={{ transform: `scale(${1 / (stk.scale || 1)})` }}
                  className="absolute -top-7 left-1/2 -translate-x-1/2 flex flex-col items-center cursor-grab active:cursor-grabbing touch-none"
                  title="Drag to rotate"
                >
                  <div className="w-5 h-5 rounded-full bg-white border-2 border-studio-900 shadow-md flex items-center justify-center">
                    <RotateCw className="w-2.5 h-2.5 text-studio-900" />
                  </div>
                  <div className="w-0.5 h-2.5 bg-studio-900" />
                </div>
              )}

              {/* Floating Action Menu (Kept unscaled & non-overlapping) */}
              {isStkActive && (
                <div 
                  data-sticker-control="true"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    transform: `translateX(-50%) rotate(${-(stk.rotation || 0)}deg) scale(${1 / (stk.scale || 1)})`,
                  }}
                  className="absolute -bottom-11 left-1/2 flex items-center gap-0.5 bg-studio-900 text-white p-1 rounded-xl shadow-xl z-50 text-xs whitespace-nowrap"
                >
                  <button
                    onClick={() => handleRotateSticker(stk.id, -15)}
                    className="p-1.5 hover:bg-studio-800 rounded-lg"
                    title="Rotate -15°"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleRotateSticker(stk.id, 15)}
                    className="p-1.5 hover:bg-studio-800 rounded-lg"
                    title="Rotate +15°"
                  >
                    <RotateCw className="w-3 h-3" />
                  </button>
                  {onMoveStickerLayer && (
                    <>
                      <button
                        onClick={() => onMoveStickerLayer(stk.id, 'up')}
                        className="p-1.5 hover:bg-studio-800 rounded-lg"
                        title="Bring Forward"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => onMoveStickerLayer(stk.id, 'down')}
                        className="p-1.5 hover:bg-studio-800 rounded-lg"
                        title="Send Backward"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </>
                  )}
                  {onDuplicateSticker && (
                    <button
                      onClick={() => onDuplicateSticker(stk.id)}
                      className="p-1.5 hover:bg-studio-800 rounded-lg"
                      title="Duplicate Sticker"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                  )}
                  <button
                    onClick={() => onUpdateSticker?.(stk.id, { rotation: 0, scale: 1 })}
                    className="p-1.5 hover:bg-studio-800 rounded-lg"
                    title="Reset Transform"
                  >
                    <RefreshCw className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => onRemoveSticker(stk.id)}
                    className="p-1.5 text-red-400 hover:bg-studio-800 rounded-lg"
                    title="Delete Sticker (Delete)"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}

              {/* Corner Proportional Resize Handle (Anchored to Sticker Center) */}
              {isStkActive && (
                <div
                  data-sticker-control="true"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    const rect = containerRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    const centerX = rect.left + stk.x * rect.width;
                    const centerY = rect.top + stk.y * rect.height;
                    const startDist = Math.max(10, Math.hypot(e.clientX - centerX, e.clientY - centerY));
                    const startScale = stk.scale || 1;
                    const onMove = (moveEvt) => {
                      const curDist = Math.hypot(moveEvt.clientX - centerX, moveEvt.clientY - centerY);
                      const newScale = Math.max(0.3, Math.min(3.5, +((startScale * curDist) / startDist).toFixed(2)));
                      onUpdateSticker?.(stk.id, { scale: newScale });
                    };
                    const onUp = () => {
                      window.removeEventListener('pointermove', onMove);
                      window.removeEventListener('pointerup', onUp);
                    };
                    window.addEventListener('pointermove', onMove);
                    window.addEventListener('pointerup', onUp);
                  }}
                  style={{ transform: `scale(${1 / (stk.scale || 1)})` }}
                  className="absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-studio-900 border-2 border-white shadow-md cursor-nwse-resize flex items-center justify-center pointer-events-auto touch-none"
                  title="Drag corner to resize"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
              )}
            </div>
          );
        })}

      </div>
      </div>

      {/* External Pop-up Photo / Frame Adjustment Bar (Always outside the scrollable picture viewport) */}
      {(() => {
        const hasActiveSlot =
          selectedSlotIndex !== null &&
          effectiveSlots[selectedSlotIndex] &&
          !effectiveSlots[selectedSlotIndex].deleted;
        const activePhoto = hasActiveSlot ? photos[selectedSlotIndex] : null;
        const hasActiveOverride = hasActiveSlot && Boolean(slotOverrides && slotOverrides[selectedSlotIndex]);

        return (
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex-shrink-0 pt-1.5 pb-1 z-30 flex flex-wrap items-center justify-center gap-1.5 max-w-full px-2"
          >
            {hasActiveSlot && interactionMode === 'photo' && activePhoto?.url && (
              <div className="flex items-center gap-0.5 bg-white/95 backdrop-blur-md rounded-full px-2 py-1 border border-studio-200 shadow-md text-studio-900">
                <span className="text-[10px] font-mono font-bold text-studio-500 px-1">
                  #{selectedSlotIndex + 1}
                </span>
                <button
                  onClick={() => handleSlotZoom(selectedSlotIndex, 0.2)}
                  className="p-1.5 sm:p-1 hover:bg-studio-100 rounded-full transition-colors touch-manipulation"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleSlotZoom(selectedSlotIndex, -0.2)}
                  className="p-1.5 sm:p-1 hover:bg-studio-100 rounded-full transition-colors touch-manipulation"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                {onOpenCropModal && (
                  <button
                    onClick={() => onOpenCropModal(selectedSlotIndex)}
                    className={`p-1.5 sm:p-1 rounded-full transition-colors touch-manipulation ${
                      activePhoto.adjustments?.crop
                        ? 'bg-studio-900 text-white'
                        : 'hover:bg-studio-100 text-studio-700'
                    }`}
                    title="Crop Photo"
                  >
                    <Crop className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => handleResetSlotPan(selectedSlotIndex)}
                  className="p-1.5 sm:p-1 hover:bg-studio-100 rounded-full transition-colors touch-manipulation"
                  title="Reset Pan & Zoom"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                {onCopySlot && (
                  <button
                    onClick={() => onCopySlot('photo', selectedSlotIndex)}
                    className="p-1.5 sm:p-1 hover:bg-studio-100 rounded-full transition-colors touch-manipulation"
                    title="Copy Photo (Ctrl+C)"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                )}
                {hasCopiedPhoto && onPasteToSlot && (
                  <button
                    onClick={() => onPasteToSlot(selectedSlotIndex)}
                    className="p-1.5 sm:p-1 hover:bg-emerald-50 text-emerald-600 rounded-full transition-colors touch-manipulation"
                    title="Paste Photo Here (Ctrl+V)"
                  >
                    <ClipboardPaste className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className="w-[1px] h-3.5 bg-studio-200 mx-0.5" />
                {onRemovePhotoFromSlot && (
                  <button
                    onClick={() => onRemovePhotoFromSlot(selectedSlotIndex)}
                    className="p-1.5 sm:p-1 hover:bg-red-50 text-red-500 hover:text-red-600 rounded-full transition-colors touch-manipulation"
                    title="Remove Photo (Delete)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {hasActiveSlot && interactionMode === 'frame' && (
              <div className="flex items-center gap-1 bg-blue-600 text-white rounded-full px-2.5 py-1 shadow-md text-[11px] font-mono">
                <Move className="w-3 h-3" />
                <span>Frame #{selectedSlotIndex + 1}</span>
                {onCopySlot && (
                  <button
                    onClick={() => onCopySlot('frame', selectedSlotIndex)}
                    className="p-1 hover:bg-white/20 rounded-full transition-colors touch-manipulation"
                    title="Copy Frame (Ctrl+C)"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                )}
                {hasActiveOverride && onResetSlotOverride && (
                  <button
                    onClick={() => onResetSlotOverride(selectedSlotIndex)}
                    className="p-1 hover:bg-white/20 rounded-full transition-colors touch-manipulation"
                    title="Reset Frame Position & Size"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                {onDeleteFrame && (
                  <button
                    onClick={() => onDeleteFrame(selectedSlotIndex)}
                    className="p-1 bg-red-500/80 hover:bg-red-600 rounded-full transition-colors touch-manipulation"
                    title="Delete Frame (Delete)"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Mobile Canvas Zoom Controls (outside image so it never overlaps strip) */}
            <div className="flex sm:hidden items-center gap-0.5 bg-white/90 backdrop-blur-md px-2 py-1 rounded-full border border-studio-200 shadow-xs text-studio-700 text-xs">
              <button
                onClick={() => setZoomScale((prev) => Math.max(0.7, +(prev - 0.1).toFixed(1)))}
                className="p-1 hover:text-studio-900 active:scale-95 transition-transform touch-manipulation"
                title="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-[10px] px-1">{Math.round(zoomScale * 100)}%</span>
              <button
                onClick={() => setZoomScale((prev) => Math.min(2.0, +(prev + 0.1).toFixed(1)))}
                className="p-1 hover:text-studio-900 active:scale-95 transition-transform touch-manipulation"
                title="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              {zoomScale !== 1 && (
                <button
                  onClick={() => setZoomScale(1)}
                  className="p-1 hover:text-studio-900 active:scale-95 transition-transform border-l border-studio-200 pl-1.5 ml-0.5 touch-manipulation"
                  title="Reset zoom"
                >
                  <Maximize2 className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
