import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Camera, UploadCloud, Undo2, Redo2, Download, 
  Sparkles, Sliders, LayoutTemplate, Palette, Type, Smile, 
  ChevronDown, ArrowLeft, Image as ImageIcon,
  Trash2, Move, Copy, ClipboardPaste, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen
} from 'lucide-react';

import CanvasWorkspace from './CanvasWorkspace';
import LayoutSelector from './LayoutSelector';
import ThemeSelector from './ThemeSelector';
import BackgroundSelector from './BackgroundSelector';
import FilterPanel from './FilterPanel';
import AdjustmentPanel from './AdjustmentPanel';
import TextEditor from './TextEditor';
import StickerSelector from './StickerSelector';
import ExportModal from './ExportModal';
import CameraCapture from './CameraCapture';
import ImageUploader from './ImageUploader';
import CropModal from './CropModal';
import { DEFAULT_ADJUSTMENTS } from '../utils/imageProcessing';
import { LAYOUTS, THEMES } from '../utils/templatesData';

export default function PhotoEditor({
  photos = [],
  setPhotos,
  onResetSession,
  onSaveDesignToSession,
  onSyncDraft,
  onNavigateHome,
  initialLayoutId = 'strip_4',
  initialThemeId = 'minimalist',
  initialDesign = null,
}) {
  // Active slot selection (0-based)
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(0);
  const [sessionDesignId, setSessionDesignId] = useState(
    initialDesign?.sessionDesignId || initialDesign?.id || null
  );

  const hydratedDesignKeyRef = useRef(initialDesign?._loadKey || null);
  const skipInitialPropSyncRef = useRef(Boolean(initialDesign));

  // Layout & Theme state
  const resolvedInitThemeId = initialDesign?.themeId || initialThemeId || 'minimalist';
  const initialThemeObj = THEMES.find((t) => t.id === resolvedInitThemeId) || THEMES[0];
  const [layoutId, setLayoutId] = useState(initialDesign?.layoutId || initialLayoutId || 'strip_4');
  const [themeId, setThemeId] = useState(resolvedInitThemeId);
  const [customTheme, setCustomTheme] = useState(() => (
    initialDesign?.customThemeSettings
      ? JSON.parse(JSON.stringify(initialDesign.customThemeSettings))
      : {}
  ));
  const [slotOverrides, setSlotOverrides] = useState(() => (
    initialDesign?.slotOverrides
      ? JSON.parse(JSON.stringify(initialDesign.slotOverrides))
      : {}
  ));
  const [extraFrames, setExtraFrames] = useState(() => (
    initialDesign?.extraFrames
      ? JSON.parse(JSON.stringify(initialDesign.extraFrames))
      : []
  ));
  const [clipboardItem, setClipboardItem] = useState(null); // { type: 'photo' | 'frame', photo, slot }
  const [interactionMode, setInteractionMode] = useState('photo'); // 'photo' | 'frame'

  // Typography & Decorations state (populated from saved design or theme default so user can directly edit it)
  const [caption, setCaption] = useState(() => (
    initialDesign && initialDesign.caption !== undefined && initialDesign.caption !== null
      ? initialDesign.caption
      : (initialThemeObj.defaultCaption || '')
  ));
  const [captionSize, setCaptionSize] = useState(initialDesign?.captionSize ?? 13);
  const [dateText, setDateText] = useState(initialDesign?.dateText ?? '');
  const [showDate, setShowDate] = useState(initialDesign?.showDate ?? true);
  const [showBarcode, setShowBarcode] = useState(initialDesign?.showBarcode ?? true);
  const [showLogo, setShowLogo] = useState(initialDesign?.showLogo ?? true);
  const [logoPosition, setLogoPosition] = useState(initialDesign?.logoPosition || 'bottom'); // 'bottom' | 'top'
  const [fontStyle, setFontStyle] = useState(
    initialDesign?.fontStyle ||
    initialDesign?.customThemeSettings?.fontStyle ||
    initialThemeObj.fontStyle ||
    'sans'
  );
  const [stickers, setStickers] = useState(() => (
    initialDesign?.stickers
      ? JSON.parse(JSON.stringify(initialDesign.stickers))
      : []
  ));
  const [selectedStickerId, setSelectedStickerId] = useState(null);

  // Restore full saved design snapshot if initialDesign changes while editor stays mounted
  useEffect(() => {
    if (!initialDesign?._loadKey || initialDesign._loadKey === hydratedDesignKeyRef.current) {
      return;
    }
    hydratedDesignKeyRef.current = initialDesign._loadKey;
    const tObj = THEMES.find((item) => item.id === (initialDesign.themeId || 'minimalist')) || THEMES[0];
    setLayoutId(initialDesign.layoutId || 'strip_4');
    setThemeId(initialDesign.themeId || 'minimalist');
    setCustomTheme(
      initialDesign.customThemeSettings
        ? JSON.parse(JSON.stringify(initialDesign.customThemeSettings))
        : {}
    );
    setSlotOverrides(
      initialDesign.slotOverrides
        ? JSON.parse(JSON.stringify(initialDesign.slotOverrides))
        : {}
    );
    setExtraFrames(
      initialDesign.extraFrames
        ? JSON.parse(JSON.stringify(initialDesign.extraFrames))
        : []
    );
    setCaption(
      initialDesign.caption !== undefined && initialDesign.caption !== null
        ? initialDesign.caption
        : (tObj.defaultCaption || '')
    );
    setCaptionSize(initialDesign.captionSize ?? 13);
    setDateText(initialDesign.dateText ?? '');
    setShowDate(initialDesign.showDate ?? true);
    setShowBarcode(initialDesign.showBarcode ?? true);
    setShowLogo(initialDesign.showLogo ?? true);
    setLogoPosition(initialDesign.logoPosition || 'bottom');
    setFontStyle(
      initialDesign.fontStyle ||
      initialDesign.customThemeSettings?.fontStyle ||
      tObj.fontStyle ||
      'sans'
    );
    setStickers(
      initialDesign.stickers
        ? JSON.parse(JSON.stringify(initialDesign.stickers))
        : []
    );
    setSelectedStickerId(null);
    setSelectedSlotIndex(0);
    setSessionDesignId(initialDesign.sessionDesignId || initialDesign.id || null);
  }, [initialDesign]);

  // Keep draft edits & active session design ID synced in parent App state across page switches
  useEffect(() => {
    if (!onSyncDraft) return;
    onSyncDraft({
      layoutId,
      themeId,
      customTheme: { ...customTheme },
      customThemeSettings: { ...customTheme },
      slotOverrides,
      extraFrames,
      caption,
      captionSize,
      dateText,
      showDate,
      showBarcode,
      showLogo,
      logoPosition,
      fontStyle,
      stickers,
      sessionDesignId,
    });
  }, [
    onSyncDraft,
    layoutId,
    themeId,
    customTheme,
    slotOverrides,
    extraFrames,
    caption,
    captionSize,
    dateText,
    showDate,
    showBarcode,
    showLogo,
    logoPosition,
    fontStyle,
    stickers,
    sessionDesignId,
  ]);

  // Sync when user selects a new layout or theme from outside
  useEffect(() => {
    if (skipInitialPropSyncRef.current) return;
    if (initialLayoutId) {
      setLayoutId(initialLayoutId);
      setSlotOverrides({});
    }
  }, [initialLayoutId]);

  useEffect(() => {
    if (skipInitialPropSyncRef.current) {
      skipInitialPropSyncRef.current = false;
      return;
    }
    if (initialThemeId) {
      setThemeId(initialThemeId);
      const t = THEMES.find((item) => item.id === initialThemeId);
      if (t) {
        setCaption(t.defaultCaption || '');
        setFontStyle(t.fontStyle || 'sans');
      }
    }
  }, [initialThemeId]);

  // UI state: Active Tool / Tab
  // 'layout' | 'theme' | 'filters' | 'adjust' | 'text' | 'stickers' | 'upload'
  const [activeTool, setActiveTool] = useState('filters');
  const [desktopLeftTab, setDesktopLeftTab] = useState('layouts'); // 'layouts' | 'backgrounds' | 'themes'
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [isComparingOriginal, setIsComparingOriginal] = useState(false);
  const [applyToAllSlots, setApplyToAllSlots] = useState(true);

  // Modals
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [cropModalSlotIndex, setCropModalSlotIndex] = useState(null);

  // History stack for Undo / Redo
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const activeLayout = LAYOUTS.find((l) => l.id === layoutId) || LAYOUTS[0];

  // Helper to snapshot current app state
  const getSnapshot = useCallback((overrides = {}) => {
    return {
      layoutId,
      themeId,
      customTheme: { ...customTheme },
      slotOverrides: JSON.parse(JSON.stringify(slotOverrides)),
      extraFrames: JSON.parse(JSON.stringify(extraFrames)),
      caption,
      captionSize,
      dateText,
      showDate,
      showBarcode,
      showLogo,
      logoPosition,
      fontStyle,
      stickers: JSON.parse(JSON.stringify(stickers)),
      photos: JSON.parse(JSON.stringify(photos)),
      ...overrides
    };
  }, [layoutId, themeId, customTheme, slotOverrides, extraFrames, caption, captionSize, dateText, showDate, showBarcode, showLogo, logoPosition, fontStyle, stickers, photos]);

  const historyIndexRef = useRef(-1);
  const debounceTimerRef = useRef(null);
  const latestOverridesRef = useRef({});

  // Record history on user action (capped at 50 entries)
  const recordHistory = useCallback((overrides = {}) => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    const nextSnapshot = getSnapshot(overrides);
    const curIdx = historyIndexRef.current;
    setHistory((prev) => {
      const sliced = prev.slice(0, curIdx + 1);
      const next = [...sliced, nextSnapshot].slice(-50);
      historyIndexRef.current = next.length - 1;
      setHistoryIndex(next.length - 1);
      return next;
    });
  }, [getSnapshot]);

  // Debounced history recording for continuous sliders, dragging, and typing
  const scheduleHistoryRecord = useCallback((overrides = {}) => {
    latestOverridesRef.current = { ...latestOverridesRef.current, ...overrides };
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      const pending = latestOverridesRef.current;
      latestOverridesRef.current = {};
      debounceTimerRef.current = null;
      recordHistory(pending);
    }, 350);
  }, [recordHistory]);

  // Initial snapshot on mount
  useEffect(() => {
    if (history.length === 0) {
      const initSnapshot = getSnapshot();
      setHistory([initSnapshot]);
      setHistoryIndex(0);
      historyIndexRef.current = 0;
    }
  }, [getSnapshot, history.length]);

  const applySnapshot = useCallback((targetState) => {
    if (!targetState) return;
    if (targetState.layoutId) setLayoutId(targetState.layoutId);
    if (targetState.themeId) setThemeId(targetState.themeId);
    if (targetState.caption !== undefined) setCaption(targetState.caption);
    if (targetState.captionSize !== undefined) setCaptionSize(targetState.captionSize);
    if (targetState.dateText !== undefined) setDateText(targetState.dateText);
    if (targetState.showDate !== undefined) setShowDate(targetState.showDate);
    if (targetState.showBarcode !== undefined) setShowBarcode(targetState.showBarcode);
    if (targetState.showLogo !== undefined) setShowLogo(targetState.showLogo);
    if (targetState.logoPosition !== undefined) setLogoPosition(targetState.logoPosition);
    if (targetState.fontStyle) setFontStyle(targetState.fontStyle);
    if (targetState.stickers) setStickers(targetState.stickers);
    if (targetState.customTheme) setCustomTheme(targetState.customTheme);
    if (targetState.slotOverrides) setSlotOverrides(targetState.slotOverrides);
    if (targetState.extraFrames) setExtraFrames(targetState.extraFrames);
    if (targetState.photos) setPhotos(targetState.photos);
  }, [setPhotos]);

  // Undo / Redo handlers
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      applySnapshot(history[nextIdx]);
      historyIndexRef.current = nextIdx;
      setHistoryIndex(nextIdx);
    }
  }, [applySnapshot, history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextIdx = historyIndex + 1;
      applySnapshot(history[nextIdx]);
      historyIndexRef.current = nextIdx;
      setHistoryIndex(nextIdx);
    }
  }, [applySnapshot, history, historyIndex]);

  // Global Keyboard Shortcuts: Ctrl+Z / Cmd+Z (Undo), Ctrl+Y / Ctrl+Shift+Z (Redo), Delete / Backspace (Remove selected photo or frame)
  const shortcutStateRef = useRef({});

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === 'z' && !e.shiftKey) {
          e.preventDefault();
          handleUndo();
        } else if (key === 'y' || (key === 'z' && e.shiftKey)) {
          e.preventDefault();
          handleRedo();
        } else if (key === 'c') {
          const st = shortcutStateRef.current;
          if (!st.isCameraOpen && !st.isExportOpen && st.cropModalSlotIndex === null && st.selectedSlotIndex !== null) {
            e.preventDefault();
            st.handleCopySelected?.();
          }
        } else if (key === 'v') {
          const st = shortcutStateRef.current;
          if (!st.isCameraOpen && !st.isExportOpen && st.cropModalSlotIndex === null && st.clipboardItem) {
            e.preventDefault();
            st.handlePasteClipboard?.();
          }
        }
        return;
      }

      if ((e.key === 'Delete' || e.key === 'Backspace') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const st = shortcutStateRef.current;
        if (st.isCameraOpen || st.isExportOpen || st.cropModalSlotIndex !== null) return;
        if (st.selectedStickerId && st.stickers?.some((s) => s.id === st.selectedStickerId)) {
          e.preventDefault();
          handleRemoveSticker(st.selectedStickerId);
          return;
        }
        if (st.selectedSlotIndex === null) return;
        if (st.interactionMode === 'frame') {
          if (!st.slotOverrides[st.selectedSlotIndex]?.deleted) {
            e.preventDefault();
            handleDeleteFrame(st.selectedSlotIndex);
          }
        } else if (st.photos[st.selectedSlotIndex]?.url) {
          e.preventDefault();
          handleRemovePhotoFromSlot(st.selectedSlotIndex);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const photosRef = useRef(photos);
  photosRef.current = photos;

  // Cleanup pending debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, []);

  // Update specific adjustments for a specific slot
  const handleUpdatePhotoAdjustment = (slotIndex, updates) => {
    const prev = photosRef.current;
    const updated = prev.map((p, idx) => {
      if (idx === slotIndex) {
        return {
          ...p,
          adjustments: {
            ...(p.adjustments || DEFAULT_ADJUSTMENTS),
            ...updates,
          },
        };
      }
      return p;
    });
    photosRef.current = updated;
    setPhotos(updated);
    scheduleHistoryRecord({ photos: updated });
  };

  // Update adjustment for active photo or all photos in layout
  const handleAdjustmentChange = (key, value) => {
    const perSlotOnlyKeys = ['panX', 'panY', 'zoom', 'crop'];
    if (applyToAllSlots && !perSlotOnlyKeys.includes(key)) {
      const prev = photosRef.current;
      const updated = prev.map((p) => ({
        ...p,
        adjustments: {
          ...(p.adjustments || DEFAULT_ADJUSTMENTS),
          [key]: value,
        },
      }));
      photosRef.current = updated;
      setPhotos(updated);
      scheduleHistoryRecord({ photos: updated });
      return;
    }
    if (selectedSlotIndex === null) return;
    handleUpdatePhotoAdjustment(selectedSlotIndex, { [key]: value });
  };

  // Select Preset for whole layout or active slot
  const handleSelectPreset = (presetId) => {
    if (!applyToAllSlots && selectedSlotIndex === null) return;
    const prev = photosRef.current;
    const updated = prev.map((p, idx) => {
      if (applyToAllSlots || idx === selectedSlotIndex) {
        return {
          ...p,
          presetId,
        };
      }
      return p;
    });
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
  };

  // Reset adjustments for whole layout or active slot
  const handleResetSlotAdjustments = () => {
    if (!applyToAllSlots && selectedSlotIndex === null) return;
    const prev = photosRef.current;
    const updated = prev.map((p, idx) => {
      if (applyToAllSlots || idx === selectedSlotIndex) {
        return {
          ...p,
          presetId: 'original',
          adjustments: { ...DEFAULT_ADJUSTMENTS },
        };
      }
      return p;
    });
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
  };

  // Add photos captured from camera
  const handlePhotosFromCamera = (captured) => {
    const updated = [...photosRef.current, ...captured];
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
    setIsCameraOpen(false);
  };

  // Add photos uploaded
  const handlePhotosAdded = (newPhotos) => {
    const updated = [...photosRef.current, ...newPhotos];
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
  };

  const handlePhotoRemoved = (id) => {
    const updated = photosRef.current.filter((p) => p.id !== id);
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
  };

  const handleRemovePhotoFromSlot = (slotIndex) => {
    const prev = photosRef.current;
    if (slotIndex < 0 || slotIndex >= prev.length) return;
    const updated = prev.map((p, idx) =>
      idx === slotIndex
        ? {
            id: `empty_${Date.now()}_${idx}`,
            url: '',
            presetId: 'original',
            adjustments: { ...DEFAULT_ADJUSTMENTS },
          }
        : p
    );
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
  };

  const handlePhotoReplaced = (id, newPhoto) => {
    const updated = photosRef.current.map((p) => (p.id === id ? newPhoto : p));
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
  };

  const handleDropPhotoToSlot = (slotIndex, payload) => {
    if (!payload) return;
    const prev = photosRef.current;
    const updated = [...prev];
    if (payload.newPhoto) {
      while (updated.length <= slotIndex) {
        updated.push({
          id: `empty_${Date.now()}_${updated.length}`,
          url: '',
          presetId: 'original',
          adjustments: { ...DEFAULT_ADJUSTMENTS },
        });
      }
      updated[slotIndex] = payload.newPhoto;
    } else if (typeof payload.sourceIndex === 'number') {
      const { sourceIndex } = payload;
      if (sourceIndex === slotIndex || sourceIndex < 0 || sourceIndex >= prev.length) return;
      while (updated.length <= slotIndex) {
        updated.push({
          id: `empty_${Date.now()}_${updated.length}`,
          url: '',
          presetId: 'original',
          adjustments: { ...DEFAULT_ADJUSTMENTS },
        });
      }
      const dragged = prev[sourceIndex];
      const target = updated[slotIndex];
      if (target && target.url) {
        updated[sourceIndex] = target;
        updated[slotIndex] = dragged;
      } else {
        updated[slotIndex] = dragged;
      }
    } else {
      return;
    }
    photosRef.current = updated;
    setPhotos(updated);
    recordHistory({ photos: updated });
    setSelectedSlotIndex(slotIndex);
  };

  // Stickers management
  const handleAddSticker = (stk) => {
    setStickers((prev) => {
      const updated = [...prev, stk];
      recordHistory({ stickers: updated });
      return updated;
    });
    setSelectedStickerId(stk.id);
    setSelectedSlotIndex(null);
  };

  const handleUpdateSticker = (id, updates) => {
    setStickers((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, ...updates } : s));
      scheduleHistoryRecord({ stickers: updated });
      return updated;
    });
  };

  const handleRemoveSticker = (id) => {
    setStickers((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      recordHistory({ stickers: updated });
      return updated;
    });
    setSelectedStickerId((prev) => (prev === id ? null : prev));
  };

  const handleDuplicateSticker = (id) => {
    setStickers((prev) => {
      const target = prev.find((s) => s.id === id);
      if (!target) return prev;
      const copy = {
        ...target,
        id: `stk_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        x: Math.min(0.92, target.x + 0.05),
        y: Math.min(0.92, target.y + 0.05),
      };
      const updated = [...prev, copy];
      recordHistory({ stickers: updated });
      setSelectedStickerId(copy.id);
      return updated;
    });
  };

  const handleMoveStickerLayer = (id, direction) => {
    setStickers((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const targetIdx = direction === 'up' ? Math.min(prev.length - 1, idx + 1) : Math.max(0, idx - 1);
      if (idx === targetIdx) return prev;
      const updated = [...prev];
      const [item] = updated.splice(idx, 1);
      updated.splice(targetIdx, 0, item);
      recordHistory({ stickers: updated });
      return updated;
    });
  };

  const handleClearStickers = () => {
    setStickers([]);
    recordHistory({ stickers: [] });
  };

  const handleUpdateSlotOverride = (slotIndex, updates) => {
    const baseLen = activeLayout.slots.length;
    if (slotIndex >= baseLen) {
      const extraIdx = slotIndex - baseLen;
      setExtraFrames((prev) => {
        const next = prev.map((f, i) => (i === extraIdx ? { ...f, ...updates } : f));
        scheduleHistoryRecord({ extraFrames: next });
        return next;
      });
      return;
    }
    setSlotOverrides((prev) => {
      const base = activeLayout.slots[slotIndex] || { x: 0.05, y: 0.05, w: 0.4, h: 0.4 };
      const current = prev[slotIndex] || base;
      const next = {
        ...prev,
        [slotIndex]: { ...current, ...updates },
      };
      scheduleHistoryRecord({ slotOverrides: next });
      return next;
    });
  };

  const handleResetSlotOverride = (slotIndex) => {
    setSlotOverrides((prev) => {
      const next = { ...prev };
      delete next[slotIndex];
      recordHistory({ slotOverrides: next });
      return next;
    });
  };

  const handleDeleteFrame = (slotIndex) => {
    const baseLen = activeLayout.slots.length;
    if (slotIndex >= baseLen) {
      const extraIdx = slotIndex - baseLen;
      const nextExtra = extraFrames.map((f, i) => (i === extraIdx ? { ...f, deleted: true } : f));
      setExtraFrames(nextExtra);
      recordHistory({ extraFrames: nextExtra });
    } else {
      setSlotOverrides((prev) => {
        const base = activeLayout.slots[slotIndex] || { x: 0.05, y: 0.05, w: 0.4, h: 0.4 };
        const current = prev[slotIndex] || base;
        const next = {
          ...prev,
          [slotIndex]: { ...current, deleted: true },
        };
        recordHistory({ slotOverrides: next });
        return next;
      });
    }
    const allSlots = [...activeLayout.slots, ...extraFrames];
    const nextVisibleIdx = allSlots.findIndex(
      (s, idx) => idx !== slotIndex && !slotOverrides[idx]?.deleted && !s?.deleted
    );
    if (nextVisibleIdx !== -1) {
      setSelectedSlotIndex(nextVisibleIdx);
    }
  };

  const handleCopySelected = useCallback((explicitMode, explicitSlotIndex) => {
    const targetIdx = explicitSlotIndex !== undefined ? explicitSlotIndex : selectedSlotIndex;
    if (targetIdx === null || targetIdx === undefined) return;
    const mode = explicitMode || interactionMode;
    const allSlots = [...activeLayout.slots, ...extraFrames].map((s, idx) =>
      slotOverrides[idx] ? { ...s, ...slotOverrides[idx] } : s
    );
    const targetSlot = allSlots[targetIdx];
    const targetPhoto = photosRef.current[targetIdx];

    if (mode === 'frame' && targetSlot && !targetSlot.deleted) {
      setClipboardItem({
        type: 'frame',
        slot: { x: targetSlot.x, y: targetSlot.y, w: targetSlot.w, h: targetSlot.h },
        photo: targetPhoto?.url ? JSON.parse(JSON.stringify(targetPhoto)) : null,
      });
    } else if (targetPhoto?.url) {
      setClipboardItem({
        type: 'photo',
        photo: JSON.parse(JSON.stringify(targetPhoto)),
      });
    }
  }, [selectedSlotIndex, interactionMode, activeLayout.slots, extraFrames, slotOverrides]);

  const handlePasteClipboard = useCallback((explicitSlotIndex) => {
    if (!clipboardItem) return;
    if (clipboardItem.type === 'frame') {
      const offsetX = Math.min(1 - clipboardItem.slot.w, clipboardItem.slot.x + 0.04);
      const offsetY = Math.min(1 - clipboardItem.slot.h, clipboardItem.slot.y + 0.04);
      const newFrame = {
        x: Math.max(0, offsetX),
        y: Math.max(0, offsetY),
        w: clipboardItem.slot.w,
        h: clipboardItem.slot.h,
      };
      const newSlotIndex = activeLayout.slots.length + extraFrames.length;
      const nextExtra = [...extraFrames, newFrame];
      setExtraFrames(nextExtra);

      if (clipboardItem.photo) {
        const clonedPhoto = {
          ...JSON.parse(JSON.stringify(clipboardItem.photo)),
          id: `photo_copy_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        };
        const updatedPhotos = [...photosRef.current];
        while (updatedPhotos.length <= newSlotIndex) {
          updatedPhotos.push({
            id: `empty_${Date.now()}_${updatedPhotos.length}`,
            url: '',
            presetId: 'original',
            adjustments: { ...DEFAULT_ADJUSTMENTS },
          });
        }
        updatedPhotos[newSlotIndex] = clonedPhoto;
        photosRef.current = updatedPhotos;
        setPhotos(updatedPhotos);
        recordHistory({ extraFrames: nextExtra, photos: updatedPhotos });
      } else {
        recordHistory({ extraFrames: nextExtra });
      }
      setSelectedSlotIndex(newSlotIndex);
    } else if (clipboardItem.type === 'photo' && clipboardItem.photo) {
      const targetIdx = explicitSlotIndex !== undefined
        ? explicitSlotIndex
        : (selectedSlotIndex !== null ? selectedSlotIndex : 0);
      const clonedPhoto = {
        ...JSON.parse(JSON.stringify(clipboardItem.photo)),
        id: `photo_copy_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      };
      const updatedPhotos = [...photosRef.current];
      while (updatedPhotos.length <= targetIdx) {
        updatedPhotos.push({
          id: `empty_${Date.now()}_${updatedPhotos.length}`,
          url: '',
          presetId: 'original',
          adjustments: { ...DEFAULT_ADJUSTMENTS },
        });
      }
      updatedPhotos[targetIdx] = clonedPhoto;
      photosRef.current = updatedPhotos;
      setPhotos(updatedPhotos);
      recordHistory({ photos: updatedPhotos });
      setSelectedSlotIndex(targetIdx);
    }
  }, [clipboardItem, activeLayout.slots.length, extraFrames, selectedSlotIndex, recordHistory, setPhotos]);

  shortcutStateRef.current = {
    selectedSlotIndex,
    selectedStickerId,
    stickers,
    interactionMode,
    photos,
    slotOverrides,
    isCameraOpen,
    isExportOpen,
    cropModalSlotIndex,
    clipboardItem,
    handleCopySelected,
    handlePasteClipboard,
  };

  const handleRestoreAllFrames = () => {
    setSlotOverrides((prev) => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (v && !v.deleted) {
          next[k] = v;
        } else if (v && v.deleted) {
          const { deleted, ...rest } = v;
          if (Object.keys(rest).length > 0) next[k] = rest;
        }
      });
      recordHistory({ slotOverrides: next, extraFrames: extraFrames.map((f) => ({ ...f, deleted: false })) });
      return next;
    });
    setExtraFrames((prev) => prev.map((f) => ({ ...f, deleted: false })));
  };

  const handleSelectLayout = (id) => {
    setLayoutId(id);
    setSlotOverrides({});
    setExtraFrames([]);
    recordHistory({ layoutId: id, slotOverrides: {}, extraFrames: [] });
  };

  const handleSelectTheme = (id) => {
    setThemeId(id);
    // Reset theme-specific overrides so the newly chosen theme's palette & font take effect cleanly
    setCustomTheme({});
    const chosen = THEMES.find((t) => t.id === id);
    const nextCaption = chosen?.defaultCaption || '';
    const nextFont = chosen?.fontStyle || 'sans';
    const nextLayoutId = chosen?.recommendedLayout || layoutId;
    setCaption(nextCaption);
    setFontStyle(nextFont);
    if (chosen?.recommendedLayout) {
      setLayoutId(chosen.recommendedLayout);
      setSlotOverrides({});
      setExtraFrames([]);
    }
    recordHistory({
      themeId: id,
      layoutId: nextLayoutId,
      slotOverrides: chosen?.recommendedLayout ? {} : slotOverrides,
      extraFrames: chosen?.recommendedLayout ? [] : extraFrames,
      customTheme: {},
      caption: nextCaption,
      fontStyle: nextFont,
    });
  };

  const handleFontStyleChange = (nextFont) => {
    setFontStyle(nextFont);
    setCustomTheme((prev) => {
      const updated = { ...prev, fontStyle: nextFont };
      recordHistory({ fontStyle: nextFont, customTheme: updated });
      return updated;
    });
  };

  const handleChangeCustomTheme = (k, v) => {
    setCustomTheme((prev) => {
      const updated = { ...prev, [k]: v };
      scheduleHistoryRecord({ customTheme: updated });
      return updated;
    });
  };

  const handleChangeTemplateMeta = (metaKey, metaVal) => {
    setCustomTheme((prev) => {
      const activeThemeObj = THEMES.find((t) => t.id === themeId) || {};
      const updated = {
        ...prev,
        templateMeta: {
          ...(activeThemeObj.templateMeta || {}),
          ...(prev.templateMeta || {}),
          [metaKey]: metaVal,
        },
      };
      scheduleHistoryRecord({ customTheme: updated });
      return updated;
    });
  };

  const handleCaptionChange = (val) => {
    setCaption(val);
    scheduleHistoryRecord({ caption: val });
  };

  const handleCaptionSizeChange = (val) => {
    setCaptionSize(val);
    scheduleHistoryRecord({ captionSize: val });
  };

  const handleDateTextChange = (val) => {
    setDateText(val);
    scheduleHistoryRecord({ dateText: val });
  };

  const handleToggleDate = (val) => {
    setShowDate(val);
    recordHistory({ showDate: val });
  };

  const handleToggleBarcode = (val) => {
    setShowBarcode(val);
    recordHistory({ showBarcode: val });
  };

  const handleToggleLogo = (val) => {
    setShowLogo(val);
    recordHistory({ showLogo: val });
  };

  const handleLogoPositionChange = (val) => {
    setLogoPosition(val);
    recordHistory({ logoPosition: val });
  };

  const handleBackgroundChange = (bgConfig) => {
    setCustomTheme((prev) => {
      const updated = {
        ...prev,
        bgType: bgConfig.type,
        bgValue: bgConfig.value,
        bgPatternId: bgConfig.patternId,
        overlayType: bgConfig.overlayType !== undefined ? bgConfig.overlayType : null,
        ...(bgConfig.type === 'color' ? { bgColor: bgConfig.value } : {}),
        ...(bgConfig.textColor ? { textColor: bgConfig.textColor } : {}),
        ...(bgConfig.frameColor ? { frameColor: bgConfig.frameColor } : {}),
      };
      recordHistory({ customTheme: updated });
      return updated;
    });
  };

  const currentPhoto = (selectedSlotIndex !== null ? photos[selectedSlotIndex] : null) || photos.find((p) => p?.url) || null;

  // Mobile Bottom Toolbar Items
  const mobileTools = [
    { id: 'layout', label: 'Layout', icon: LayoutTemplate },
    { id: 'background', label: 'Background', icon: ImageIcon },
    { id: 'theme', label: 'Theme', icon: Palette },
    { id: 'filters', label: 'Filters', icon: Sparkles },
    { id: 'adjust', label: 'Adjust', icon: Sliders },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'stickers', label: 'Stickers', icon: Smile },
    { id: 'upload', label: 'Photos', icon: UploadCloud },
  ];

  return (
    <div className="relative h-[100dvh] max-h-[100dvh] flex flex-col justify-between overflow-hidden bg-studio-50 select-none">
      
      {/* Top Header / Action Bar */}
      <div className="flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 bg-white/85 backdrop-blur-md border-b border-studio-200/80 z-20 pt-[max(0.5rem,env(safe-area-inset-top))] min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-shrink-0">
          <button
            onClick={onNavigateHome}
            className="flex items-center flex-shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-studio-100 hover:bg-studio-200 border border-studio-200/80 text-studio-800 text-[11px] sm:text-xs font-medium transition-all active:scale-95 touch-manipulation"
            title="Back to Home & Templates"
          >
            <span>Home</span>
          </button>
          <h2 className="font-serif font-bold text-sm sm:text-lg text-studio-900 leading-none tracking-tight flex-shrink-0">
            POSE.
          </h2>
        </div>

        {/* Action Controls: Undo/Redo & Export */}
        <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
          <button
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className={`p-1.5 sm:p-2 rounded-xl transition-all flex items-center justify-center flex-shrink-0 touch-manipulation ${
              historyIndex > 0
                ? 'bg-studio-100 hover:bg-studio-200 text-studio-900 active:scale-90 shadow-2xs font-bold cursor-pointer'
                : 'text-studio-300 opacity-40 cursor-not-allowed'
            }`}
            title={historyIndex > 0 ? "Undo last change (Ctrl+Z)" : "Nothing to undo (Ctrl+Z)"}
          >
            <Undo2 className="w-4 h-4 stroke-[2.5]" />
          </button>
          <button
            onClick={handleRedo}
            disabled={historyIndex >= history.length - 1}
            className={`p-1.5 sm:p-2 rounded-xl transition-all flex items-center justify-center flex-shrink-0 touch-manipulation ${
              historyIndex < history.length - 1
                ? 'bg-studio-100 hover:bg-studio-200 text-studio-900 active:scale-90 shadow-2xs font-bold cursor-pointer'
                : 'text-studio-300 opacity-40 cursor-not-allowed'
            }`}
            title={historyIndex < history.length - 1 ? "Redo change (Ctrl+Y)" : "Nothing to redo (Ctrl+Y)"}
          >
            <Redo2 className="w-4 h-4 stroke-[2.5]" />
          </button>

          {selectedSlotIndex !== null && currentPhoto?.url && (
            <button
              onClick={() => handleRemovePhotoFromSlot(selectedSlotIndex)}
              className="hidden sm:flex items-center flex-shrink-0 px-2.5 py-1.5 rounded-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200/80 text-xs font-medium transition-all active:scale-95"
              title="Remove Image from current slot"
            >
              <span>Remove</span>
            </button>
          )}

          <button
            onClick={() => setIsCameraOpen(true)}
            className="flex items-center flex-shrink-0 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-studio-100 hover:bg-studio-200 text-studio-800 text-[11px] sm:text-xs font-medium transition-all touch-manipulation"
          >
            <span>Camera</span>
          </button>

          <button
            onClick={() => setIsExportOpen(true)}
            className="flex items-center flex-shrink-0 px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full bg-studio-900 hover:bg-studio-800 text-white text-[11px] sm:text-xs font-semibold shadow-sm active:scale-95 transition-all touch-manipulation"
          >
            <span>Export</span>
          </button>

          {/* Desktop Panel Toggle Buttons */}
          <div className="hidden md:flex items-center gap-1 pl-1.5 ml-0.5 border-l border-studio-200">
            <button
              onClick={() => setIsLeftPanelOpen((prev) => !prev)}
              className={`p-1.5 rounded-xl transition-all ${
                isLeftPanelOpen
                  ? 'bg-studio-100 text-studio-800 hover:bg-studio-200'
                  : 'text-studio-400 hover:text-studio-900 hover:bg-studio-100'
              }`}
              title={isLeftPanelOpen ? 'Hide Left Panel (Layouts & Themes)' : 'Show Left Panel'}
            >
              {isLeftPanelOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsRightPanelOpen((prev) => !prev)}
              className={`p-1.5 rounded-xl transition-all ${
                isRightPanelOpen
                  ? 'bg-studio-100 text-studio-800 hover:bg-studio-200'
                  : 'text-studio-400 hover:text-studio-900 hover:bg-studio-100'
              }`}
              title={isRightPanelOpen ? 'Hide Right Panel (Filters & Tools)' : 'Show Right Panel'}
            >
              {isRightPanelOpen ? <PanelRightClose className="w-4 h-4" /> : <PanelRightOpen className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE-FIRST Top Main Navigation (Underline tabs clearly distinct from sub-nav & filters) */}
      <nav className="md:hidden bg-white border-b border-studio-200 px-2 flex items-center gap-1 overflow-x-auto no-scrollbar z-20 flex-shrink-0">
        {mobileTools.map((tool) => {
          const isActive = isMobileSheetOpen && activeTool === tool.id;

          return (
            <button
              key={tool.id}
              onClick={() => {
                if (activeTool === tool.id && isMobileSheetOpen) {
                  setIsMobileSheetOpen(false);
                } else {
                  setActiveTool(tool.id);
                  setIsMobileSheetOpen(true);
                }
              }}
              className={`flex items-center justify-center flex-shrink-0 py-2.5 px-3 border-b-2 transition-colors touch-manipulation ${
                isActive
                  ? 'border-studio-900 text-studio-900 font-semibold'
                  : 'border-transparent text-studio-500 hover:text-studio-800'
              }`}
            >
              <span className="text-xs whitespace-nowrap">{tool.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Studio Body: Responsive Desktop vs Mobile Split */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        
        {/* DESKTOP Left Sidebar: Templates, Backgrounds & Themes */}
        {isLeftPanelOpen && (
          <div className="hidden md:flex relative flex-shrink-0 min-h-0">
            <aside className="flex flex-col w-80 lg:w-[340px] min-h-0 bg-white/75 border-r border-studio-200/80 p-3.5 overflow-y-auto overscroll-contain thin-scrollbar space-y-3 studio-sidebar">
              {/* Main Navigation for Left Panel */}
              <nav className="flex border-b border-studio-200 text-xs font-medium -mx-1 px-1">
                <button
                  onClick={() => setDesktopLeftTab('layouts')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    desktopLeftTab === 'layouts'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Layouts
                </button>
                <button
                  onClick={() => setDesktopLeftTab('backgrounds')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    desktopLeftTab === 'backgrounds'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Background
                </button>
                <button
                  onClick={() => setDesktopLeftTab('themes')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    desktopLeftTab === 'themes'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Themes
                </button>
              </nav>

              {desktopLeftTab === 'layouts' && (
                <div className="flex-1 flex flex-col min-h-0">
                  <LayoutSelector
                    currentLayoutId={layoutId}
                    onSelectLayout={handleSelectLayout}
                  />
                </div>
              )}

              {desktopLeftTab === 'backgrounds' && (
                <div className="flex-1 flex flex-col min-h-0">
                  <BackgroundSelector
                    currentTheme={customTheme}
                    onChangeBackground={handleBackgroundChange}
                  />
                </div>
              )}

              {desktopLeftTab === 'themes' && (
                <div className="flex-1 flex flex-col min-h-0">
                  <ThemeSelector
                    currentThemeId={themeId}
                    onSelectTheme={handleSelectTheme}
                    customTheme={customTheme}
                    onChangeCustomTheme={handleChangeCustomTheme}
                  />
                </div>
              )}
            </aside>

            {/* Pop-out Edge Hide Handle */}
            <button
              onClick={() => setIsLeftPanelOpen(false)}
              className="absolute top-1/2 -translate-y-1/2 -right-3.5 z-30 w-7 h-12 rounded-full bg-white border border-studio-300 shadow-lg hover:bg-studio-900 hover:text-white hover:border-studio-900 text-studio-800 flex items-center justify-center transition-all active:scale-95"
              title="Hide Left Panel"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Center Canvas Stage */}
        <main
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedSlotIndex(null);
            }
          }}
          style={{
            backgroundImage: 'radial-gradient(rgba(20, 20, 19, 0.08) 1px, transparent 1px)',
            backgroundSize: '18px 18px',
          }}
          className="flex-1 min-w-0 flex flex-col items-center justify-center p-2 sm:p-4 bg-[#E8E4DC] relative overflow-hidden min-h-0"
        >
          {/* Pop-out Edge Reopen Handles when Sidebars are Hidden */}
          {!isLeftPanelOpen && (
            <button
              onClick={() => setIsLeftPanelOpen(true)}
              className="hidden md:flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 z-30 w-8 h-14 rounded-full bg-white border border-studio-300 shadow-lg hover:bg-studio-900 hover:text-white hover:border-studio-900 text-studio-800 transition-all active:scale-95"
              title="Show Left Panel (Layouts & Themes)"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          )}
          {!isRightPanelOpen && (
            <button
              onClick={() => setIsRightPanelOpen(true)}
              className="hidden md:flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 z-30 w-8 h-14 rounded-full bg-white border border-studio-300 shadow-lg hover:bg-studio-900 hover:text-white hover:border-studio-900 text-studio-800 transition-all active:scale-95"
              title="Show Right Panel (Filters & Tools)"
            >
              <PanelRightOpen className="w-4 h-4" />
            </button>
          )}
          
          {/* Layout Name Subtitle (Left) + Active Slot Selector & Mode Toggle */}
          <div className="w-full max-w-3xl min-w-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 mb-1.5 z-10 px-1">
            <p className="min-w-0 text-[11px] font-mono text-studio-700 font-medium truncate text-left">
              {activeLayout.name}
            </p>
            <div className="w-full sm:w-auto flex-shrink-0 flex flex-wrap items-center justify-between sm:justify-end gap-1.5 max-w-full">
              <div className="flex items-center gap-1 bg-white/85 backdrop-blur-md p-1 rounded-full border border-studio-200 shadow-2xs overflow-x-auto no-scrollbar max-w-full">
                <span className="text-[10px] font-mono font-medium text-studio-400 px-1.5 uppercase">
                  Slot:
                </span>
                {[...activeLayout.slots, ...extraFrames].map((slotObj, idx) => {
                  if (slotOverrides[idx]?.deleted || slotObj?.deleted) return null;
                  return (
                    <button
                      key={idx}
                      onClick={() => setSelectedSlotIndex(idx)}
                      className={`w-6 h-6 flex-shrink-0 rounded-full text-xs font-mono font-bold transition-all ${
                        selectedSlotIndex === idx
                          ? 'bg-studio-900 text-white shadow-xs scale-105'
                          : 'text-studio-600 hover:bg-studio-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
                {(Object.values(slotOverrides).some((s) => s?.deleted) || extraFrames.some((f) => f?.deleted)) && (
                  <button
                    onClick={handleRestoreAllFrames}
                    className="px-2 py-0.5 flex-shrink-0 rounded-full text-[10px] font-mono font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 transition-colors touch-manipulation"
                    title="Restore deleted frames"
                  >
                    Restore
                  </button>
                )}
                {clipboardItem && (
                  <button
                    onClick={() => handlePasteClipboard()}
                    className="px-2 py-0.5 flex-shrink-0 rounded-full text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors touch-manipulation"
                    title={clipboardItem.type === 'frame' ? 'Paste copied frame (Ctrl+V)' : 'Paste copied photo into selected slot (Ctrl+V)'}
                  >
                    <span>{clipboardItem.type === 'frame' ? 'Paste Frame' : 'Paste'}</span>
                  </button>
                )}
              </div>

              {/* Mode Toggle: Move Photo vs Move Frame */}
              <div className="flex items-center bg-white/85 backdrop-blur-md p-0.5 rounded-full border border-studio-200 shadow-2xs text-[11px] font-medium">
                <button
                  onClick={() => setInteractionMode('photo')}
                  className={`px-2.5 py-1 rounded-full transition-all ${
                    interactionMode === 'photo'
                      ? 'bg-studio-900 text-white font-semibold'
                      : 'text-studio-600 hover:text-studio-900'
                  }`}
                  title="Drag pans photo inside its frame"
                >
                  <span>Photo</span>
                </button>
                <button
                  onClick={() => setInteractionMode('frame')}
                  className={`px-2.5 py-1 rounded-full transition-all ${
                    interactionMode === 'frame'
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'text-studio-600 hover:text-studio-900'
                  }`}
                  title="Drag moves or resizes the frame itself"
                >
                  <span>Frame</span>
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Workspace Canvas */}
          <CanvasWorkspace
            layoutId={layoutId}
            themeId={themeId}
            customTheme={customTheme}
            photos={photos}
            selectedSlotIndex={selectedSlotIndex}
            onSelectSlot={(idx) => {
              setSelectedSlotIndex(idx);
              if (idx !== null) setSelectedStickerId(null);
            }}
            onUpdatePhotoAdjustment={handleUpdatePhotoAdjustment}
            onRemovePhotoFromSlot={handleRemovePhotoFromSlot}
            onDropPhotoToSlot={handleDropPhotoToSlot}
            interactionMode={interactionMode}
            slotOverrides={slotOverrides}
            extraFrames={extraFrames}
            hasCopiedPhoto={clipboardItem?.type === 'photo'}
            hasCopiedFrame={clipboardItem?.type === 'frame'}
            onCopySlot={handleCopySelected}
            onPasteToSlot={handlePasteClipboard}
            onUpdateSlotOverride={handleUpdateSlotOverride}
            onResetSlotOverride={handleResetSlotOverride}
            onDeleteFrame={handleDeleteFrame}
            onOpenCropModal={(idx) => setCropModalSlotIndex(idx)}
            caption={caption}
            captionSize={captionSize}
            dateText={dateText}
            showDate={showDate}
            showBarcode={showBarcode}
            showLogo={showLogo}
            logoPosition={logoPosition}
            stickers={stickers}
            selectedStickerId={selectedStickerId}
            onSelectSticker={setSelectedStickerId}
            onUpdateSticker={handleUpdateSticker}
            onRemoveSticker={handleRemoveSticker}
            onDuplicateSticker={handleDuplicateSticker}
            onMoveStickerLayer={handleMoveStickerLayer}
            onTriggerUploadOrCamera={() => {
              setActiveTool('upload');
              setIsMobileSheetOpen(true);
            }}
            isComparingOriginal={isComparingOriginal}
            isMobileSheetOpen={isMobileSheetOpen}
          />
        </main>

        {/* DESKTOP Right Sidebar: Filters, Adjustments, Text, Stickers & Photos */}
        {isRightPanelOpen && (
          <div className="hidden md:flex relative flex-shrink-0 min-h-0">
            {/* Pop-out Edge Hide Handle */}
            <button
              onClick={() => setIsRightPanelOpen(false)}
              className="absolute top-1/2 -translate-y-1/2 -left-3.5 z-30 w-7 h-12 rounded-full bg-white border border-studio-300 shadow-lg hover:bg-studio-900 hover:text-white hover:border-studio-900 text-studio-800 flex items-center justify-center transition-all active:scale-95"
              title="Hide Right Panel"
            >
              <PanelRightClose className="w-3.5 h-3.5" />
            </button>

            <aside className="flex flex-col w-80 lg:w-[380px] min-h-0 bg-white/75 border-l border-studio-200/80 p-3.5 overflow-y-auto overscroll-contain thin-scrollbar space-y-3 studio-sidebar">
              {/* Main Navigation for Right Panel */}
              <nav className="flex border-b border-studio-200 text-xs font-medium -mx-1 px-1">
                <button
                  onClick={() => setActiveTool('filters')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    activeTool === 'filters'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Filters
                </button>
                <button
                  onClick={() => setActiveTool('adjust')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    activeTool === 'adjust'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Adjust
                </button>
                <button
                  onClick={() => setActiveTool('text')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    activeTool === 'text'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Text
                </button>
                <button
                  onClick={() => setActiveTool('stickers')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    activeTool === 'stickers'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Stickers
                </button>
                <button
                  onClick={() => setActiveTool('upload')}
                  className={`flex-1 pb-2 border-b-2 -mb-px transition-colors ${
                    activeTool === 'upload'
                      ? 'border-studio-900 text-studio-900 font-semibold'
                      : 'border-transparent text-studio-500 hover:text-studio-800'
                  }`}
                >
                  Photos
                </button>
              </nav>

              {/* Tool Content Panels */}
              {activeTool === 'filters' && (
                <FilterPanel
                  currentPresetId={currentPhoto?.presetId || 'original'}
                  onSelectPreset={handleSelectPreset}
                  filterIntensity={currentPhoto?.adjustments?.filterIntensity ?? 100}
                  onChangeIntensity={(v) => handleAdjustmentChange('filterIntensity', v)}
                  samplePhotoUrl={currentPhoto?.url || null}
                  applyToAll={applyToAllSlots}
                  onToggleApplyToAll={setApplyToAllSlots}
                  selectedSlotIndex={selectedSlotIndex ?? 0}
                />
              )}

              {activeTool === 'adjust' && (
                <AdjustmentPanel
                  adjustments={currentPhoto?.adjustments || DEFAULT_ADJUSTMENTS}
                  onChangeAdjustment={handleAdjustmentChange}
                  onResetAdjustments={handleResetSlotAdjustments}
                  setIsComparingOriginal={setIsComparingOriginal}
                  onOpenCropModal={() => setCropModalSlotIndex(selectedSlotIndex ?? 0)}
                  onRemovePhoto={() => handleRemovePhotoFromSlot(selectedSlotIndex ?? 0)}
                  applyToAll={applyToAllSlots}
                  onToggleApplyToAll={setApplyToAllSlots}
                  selectedSlotIndex={selectedSlotIndex ?? 0}
                />
              )}

              {activeTool === 'text' && (
                <TextEditor
                  caption={caption}
                  onChangeCaption={handleCaptionChange}
                  captionSize={captionSize}
                  onChangeCaptionSize={handleCaptionSizeChange}
                  dateText={dateText}
                  onChangeDateText={handleDateTextChange}
                  showDate={showDate}
                  onToggleShowDate={handleToggleDate}
                  showBarcode={showBarcode}
                  onToggleShowBarcode={handleToggleBarcode}
                  fontStyle={fontStyle}
                  onChangeFontStyle={handleFontStyleChange}
                  showLogo={showLogo}
                  onToggleShowLogo={handleToggleLogo}
                  logoPosition={logoPosition}
                  onChangeLogoPosition={handleLogoPositionChange}
                  templateMeta={{
                    ...((THEMES.find((t) => t.id === themeId) || {}).templateMeta || {}),
                    ...(customTheme.templateMeta || {}),
                  }}
                  templateVariant={(THEMES.find((t) => t.id === themeId) || {}).templateVariant || null}
                  hasTemplateMeta={Boolean(
                    (THEMES.find((t) => t.id === themeId) || {}).templateVariant
                  )}
                  hideDefaultFooter={Boolean(
                    (THEMES.find((t) => t.id === themeId) || {}).templateVariant ||
                    (THEMES.find((t) => t.id === themeId) || {}).hideDefaultFooter
                  )}
                  onChangeTemplateMeta={handleChangeTemplateMeta}
                />
              )}

              {activeTool === 'stickers' && (
                <StickerSelector
                  stickers={stickers}
                  onAddSticker={handleAddSticker}
                  onClearStickers={handleClearStickers}
                />
              )}

              {activeTool === 'upload' && (
                <ImageUploader
                  photos={photos}
                  onPhotosAdded={handlePhotosAdded}
                  onPhotoRemoved={handlePhotoRemoved}
                  onPhotoReplaced={handlePhotoReplaced}
                  selectedSlotIndex={selectedSlotIndex ?? 0}
                  onAssignPhotoToSlot={(photoIdx) => handleDropPhotoToSlot(selectedSlotIndex ?? 0, { sourceIndex: photoIdx })}
                />
              )}
            </aside>
          </div>
        )}
      </div>

      {/* MOBILE-FIRST Compact Expandable Tool Drawer (leaves clear space above to view the composition) */}
      {isMobileSheetOpen && (
        <div className="md:hidden sticky bottom-0 left-0 right-0 z-30 studio-toolbar">
          <div className="bg-white border-t border-studio-200 rounded-t-3xl shadow-2xl max-h-[42dvh] sm:max-h-[45dvh] flex flex-col overflow-hidden animate-slide-up">
            <div className="flex items-center justify-between px-4 py-2 border-b border-studio-100 flex-shrink-0 bg-white">
              <span className="font-serif font-bold text-xs uppercase tracking-wider text-studio-800">
                {activeTool.toUpperCase()}
              </span>
              <button
                onClick={() => setIsMobileSheetOpen(false)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-studio-100 text-studio-700 hover:bg-studio-200 text-[11px] font-medium touch-manipulation"
              >
                <span>Done</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
            <div style={{ WebkitOverflowScrolling: 'touch' }} className="flex-1 overflow-y-auto overscroll-contain px-4 py-2.5 pb-4 no-scrollbar">

            {/* Mobile Tool Content */}
            {activeTool === 'layout' && (
              <LayoutSelector
                currentLayoutId={layoutId}
                onSelectLayout={handleSelectLayout}
              />
            )}

            {activeTool === 'background' && (
              <BackgroundSelector
                currentTheme={customTheme}
                onChangeBackground={handleBackgroundChange}
              />
            )}

            {activeTool === 'theme' && (
              <ThemeSelector
                currentThemeId={themeId}
                onSelectTheme={handleSelectTheme}
                customTheme={customTheme}
                onChangeCustomTheme={handleChangeCustomTheme}
              />
            )}

            {activeTool === 'filters' && (
              <FilterPanel
                currentPresetId={currentPhoto?.presetId || 'original'}
                onSelectPreset={handleSelectPreset}
                filterIntensity={currentPhoto?.adjustments?.filterIntensity ?? 100}
                onChangeIntensity={(v) => handleAdjustmentChange('filterIntensity', v)}
                samplePhotoUrl={currentPhoto?.url || null}
                applyToAll={applyToAllSlots}
                onToggleApplyToAll={setApplyToAllSlots}
                selectedSlotIndex={selectedSlotIndex ?? 0}
              />
            )}

            {activeTool === 'adjust' && (
              <AdjustmentPanel
                adjustments={currentPhoto?.adjustments || DEFAULT_ADJUSTMENTS}
                onChangeAdjustment={handleAdjustmentChange}
                onResetAdjustments={handleResetSlotAdjustments}
                setIsComparingOriginal={setIsComparingOriginal}
                onOpenCropModal={() => setCropModalSlotIndex(selectedSlotIndex ?? 0)}
                onRemovePhoto={() => handleRemovePhotoFromSlot(selectedSlotIndex ?? 0)}
                applyToAll={applyToAllSlots}
                onToggleApplyToAll={setApplyToAllSlots}
                selectedSlotIndex={selectedSlotIndex ?? 0}
              />
            )}

            {activeTool === 'text' && (
              <TextEditor
                caption={caption}
                onChangeCaption={handleCaptionChange}
                captionSize={captionSize}
                onChangeCaptionSize={handleCaptionSizeChange}
                dateText={dateText}
                onChangeDateText={handleDateTextChange}
                showDate={showDate}
                onToggleShowDate={handleToggleDate}
                showBarcode={showBarcode}
                onToggleShowBarcode={handleToggleBarcode}
                fontStyle={fontStyle}
                onChangeFontStyle={handleFontStyleChange}
                showLogo={showLogo}
                onToggleShowLogo={handleToggleLogo}
                logoPosition={logoPosition}
                onChangeLogoPosition={handleLogoPositionChange}
                templateMeta={{
                  ...((THEMES.find((t) => t.id === themeId) || {}).templateMeta || {}),
                  ...(customTheme.templateMeta || {}),
                }}
                templateVariant={(THEMES.find((t) => t.id === themeId) || {}).templateVariant || null}
                hasTemplateMeta={Boolean(
                  (THEMES.find((t) => t.id === themeId) || {}).templateVariant
                )}
                hideDefaultFooter={Boolean(
                  (THEMES.find((t) => t.id === themeId) || {}).templateVariant ||
                  (THEMES.find((t) => t.id === themeId) || {}).hideDefaultFooter
                )}
                onChangeTemplateMeta={handleChangeTemplateMeta}
              />
            )}

            {activeTool === 'stickers' && (
              <StickerSelector
                stickers={stickers}
                onAddSticker={handleAddSticker}
                onClearStickers={handleClearStickers}
              />
            )}

            {activeTool === 'upload' && (
              <div className="space-y-3">
                <ImageUploader
                  photos={photos}
                  onPhotosAdded={handlePhotosAdded}
                  onPhotoRemoved={handlePhotoRemoved}
                  onPhotoReplaced={handlePhotoReplaced}
                  selectedSlotIndex={selectedSlotIndex ?? 0}
                  onAssignPhotoToSlot={(photoIdx) => handleDropPhotoToSlot(selectedSlotIndex ?? 0, { sourceIndex: photoIdx })}
                />
              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* Camera Capture Modal */}
      {isCameraOpen && (
        <CameraCapture
          onPhotosCaptured={handlePhotosFromCamera}
          onClose={() => setIsCameraOpen(false)}
          maxNeeded={activeLayout.slotsCount}
          onSwitchToUpload={() => {
            setIsCameraOpen(false);
            setActiveTool('upload');
            setIsMobileSheetOpen(true);
          }}
        />
      )}

      {/* Export & Download Modal */}
      {isExportOpen && (
        <ExportModal
          options={{
            layoutId,
            themeId,
            printSizeId: activeLayout.defaultPrintSize,
            layoutAspectRatio: activeLayout.aspectRatio,
            layoutName: activeLayout.name,
            photos,
            slotOverrides,
            extraFrames,
            caption,
            captionSize,
            dateText,
            showDate,
            showBarcode,
            showLogo,
            logoPosition,
            fontStyle,
            stickers,
            customThemeSettings: customTheme,
            sessionDesignId,
          }}
          onClose={() => setIsExportOpen(false)}
          onSavedToSession={(savedOptions) => {
            const savedId = onSaveDesignToSession?.(savedOptions);
            if (savedId) {
              setSessionDesignId(savedId);
            }
            return savedId;
          }}
        />
      )}

      {/* Photo Crop Modal */}
      {cropModalSlotIndex !== null && photos[cropModalSlotIndex] && (
        <CropModal
          photo={photos[cropModalSlotIndex]}
          slotAspectRatio={(() => {
            const s = slotOverrides[cropModalSlotIndex] || activeLayout.slots[cropModalSlotIndex];
            if (!s) return 1;
            const parts = (activeLayout.aspectRatio || '2 / 3').split('/').map((n) => parseFloat(n.trim()));
            const layoutRatio = parts.length === 2 && parts[1] > 0 ? parts[0] / parts[1] : 2 / 3;
            return (s.w * layoutRatio) / s.h;
          })()}
          onApplyCrop={(cropRect) => {
            handleUpdatePhotoAdjustment(cropModalSlotIndex, { crop: cropRect, panX: 0, panY: 0, zoom: 1 });
            recordHistory();
          }}
          onResetCrop={() => {
            handleUpdatePhotoAdjustment(cropModalSlotIndex, { crop: null, panX: 0, panY: 0, zoom: 1 });
            recordHistory();
          }}
          onClose={() => setCropModalSlotIndex(null)}
        />
      )}

    </div>
  );
}
