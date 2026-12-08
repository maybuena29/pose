/**
 * POSE. Professional Image Processing & Vintage Camera Engine
 * Combines real-time CSS filter previews with a multi-pass HTML5 Canvas 2D
 * pixel-level LUT & optical effects pipeline (halation, bloom, light leaks,
 * chromatic aberration, dust/scratches, film burn, CCD, and 300 DPI export).
 */

export const DEFAULT_ADJUSTMENTS = {
  brightness: 0,      // -100 to 100
  contrast: 0,        // -100 to 100
  saturation: 0,      // -100 to 100
  exposure: 0,        // -100 to 100
  temperature: 0,     // -100 (cool) to 100 (warm)
  grain: 0,           // 0 to 100
  blur: 0,            // 0 to 20
  vignette: 0,        // 0 to 100
  filterIntensity: 100, // 0 to 100
  rotate: 0,          // 0, 90, 180, 270
  flipH: false,
  flipV: false,
  panX: 0,            // -100 to 100 (%)
  panY: 0,            // -100 to 100 (%)
  zoom: 1,            // 0.3 to 3.5
  fit: 'cover',       // 'cover' | 'contain'
};

export const PRESET_CATEGORIES = [
  { id: 'all', label: 'All Cameras' },
  { id: 'oldroll', label: 'Old Roll' },
  { id: '35mm', label: '35mm Film' },
  { id: 'disposable', label: 'Disposable' },
  { id: 'digicam', label: 'Retro Digital' },
  { id: 'instant', label: 'Analog & Instant' },
  { id: 'fx', label: 'Special FX' },
  { id: 'classic', label: 'Classic & Editorial' },
];

export const PRESETS = [
  // Natural / Unfiltered
  {
    id: 'original',
    name: 'Natural',
    category: 'classic',
    subtitle: 'Unfiltered Studio',
    filter: 'none',
    tint: null,
    grain: 0,
    adjustments: { brightness: 0, contrast: 0, saturation: 0, exposure: 0, temperature: 0, grain: 0, blur: 0, vignette: 0 },
    effects: {}
  },

  // ==========================================
  // 1. 35MM FILM COLLECTION
  // ==========================================
  {
    id: 'classic_35mm',
    name: 'Classic 35mm',
    category: '35mm',
    subtitle: 'Balanced Analog',
    filter: 'contrast(1.1) brightness(0.99) saturate(0.92) sepia(0.14)',
    tint: 'rgba(235, 218, 185, 0.08)',
    grain: 28,
    adjustments: { brightness: -1, contrast: 10, saturation: -8, exposure: 0, temperature: 12, grain: 28, blur: 0, vignette: 22 },
    effects: { blackLift: 12, curve: 0.15, shadowTint: [10, 14, 24] }
  },
  {
    id: 'kodak_warm',
    name: 'Kodak Warm',
    category: '35mm',
    subtitle: 'Golden Emulsion',
    filter: 'contrast(1.14) brightness(1.03) saturate(1.18) sepia(0.16)',
    tint: 'rgba(255, 205, 135, 0.1)',
    grain: 22,
    adjustments: { brightness: 3, contrast: 14, saturation: 18, exposure: 4, temperature: 24, grain: 22, blur: 0, vignette: 18 },
    effects: { blackLift: 8, rMul: 1.07, gMul: 1.02, bMul: 0.91, highlightTint: [255, 232, 185] }
  },
  {
    id: 'fuji_soft',
    name: 'Fuji Soft',
    category: '35mm',
    subtitle: 'Airy Cyan-Green',
    filter: 'contrast(1.04) brightness(1.04) saturate(1.08) hue-rotate(4deg)',
    tint: 'rgba(210, 248, 235, 0.08)',
    grain: 20,
    adjustments: { brightness: 4, contrast: 4, saturation: 8, exposure: 4, temperature: -8, grain: 20, blur: 0, vignette: 14 },
    effects: { blackLift: 16, rMul: 0.96, gMul: 1.04, bMul: 1.02, shadowTint: [12, 32, 28] }
  },
  {
    id: 'portra_400',
    name: 'Portra Portrait',
    category: '35mm',
    subtitle: 'Luminous Skin Tones',
    filter: 'contrast(1.06) brightness(1.04) saturate(1.1) sepia(0.08) hue-rotate(-3deg)',
    tint: 'rgba(255, 238, 215, 0.08)',
    grain: 18,
    adjustments: { brightness: 4, contrast: 6, saturation: 10, exposure: 4, temperature: 14, grain: 18, blur: 0, vignette: 12 },
    effects: { blackLift: 10, rMul: 1.05, gMul: 1.01, bMul: 0.96, bloom: { strength: 0.14, radius: 10 } }
  },
  {
    id: 'cinestill_800t',
    name: 'Cinestill Glow',
    category: '35mm',
    subtitle: 'Tungsten Halation',
    filter: 'contrast(1.22) brightness(0.96) saturate(1.16) hue-rotate(-10deg)',
    tint: 'rgba(255, 120, 80, 0.09)',
    grain: 30,
    adjustments: { brightness: -4, contrast: 22, saturation: 16, exposure: -2, temperature: -10, grain: 30, blur: 0, vignette: 26 },
    effects: { blackLift: 10, shadowTint: [10, 26, 42], halation: { strength: 0.55, color: 'rgba(255, 72, 36, 0.85)' } }
  },
  {
    id: 'gold_film',
    name: 'Gold 200',
    category: '35mm',
    subtitle: 'Sunlit Nostalgia',
    filter: 'contrast(1.16) brightness(1.04) saturate(1.24) sepia(0.22)',
    tint: 'rgba(255, 210, 120, 0.12)',
    grain: 24,
    adjustments: { brightness: 4, contrast: 16, saturation: 24, exposure: 4, temperature: 30, grain: 24, blur: 0, vignette: 18 },
    effects: { rMul: 1.09, gMul: 1.03, bMul: 0.88, highlightTint: [255, 224, 150] }
  },
  {
    id: 'color_negative',
    name: 'Color Negative',
    category: '35mm',
    subtitle: 'Raw Lab Scan',
    filter: 'contrast(0.94) brightness(1.02) saturate(0.88) sepia(0.1)',
    tint: 'rgba(235, 225, 205, 0.08)',
    grain: 26,
    adjustments: { brightness: 2, contrast: -6, saturation: -12, exposure: 2, temperature: 8, grain: 26, blur: 0, vignette: 15 },
    effects: { blackLift: 24, curve: -0.1, shadowTint: [26, 22, 18] }
  },
  {
    id: 'expired_film',
    name: 'Expired 1997',
    category: '35mm',
    subtitle: 'Magenta-Green Shift',
    filter: 'contrast(1.08) brightness(0.98) saturate(0.95) hue-rotate(-14deg) sepia(0.2)',
    tint: 'rgba(220, 170, 200, 0.12)',
    grain: 40,
    adjustments: { brightness: -2, contrast: 8, saturation: -5, exposure: -2, temperature: 16, grain: 40, blur: 0, vignette: 32 },
    effects: { blackLift: 20, shadowTint: [35, 16, 36], highlightTint: [230, 255, 215], dustScratches: { density: 0.35, scratches: 3 } }
  },
  {
    id: 'grainy_film',
    name: 'Grainy 1600',
    category: '35mm',
    subtitle: 'High-ISO Grit',
    filter: 'contrast(1.28) brightness(0.98) saturate(0.84)',
    tint: 'rgba(40, 38, 34, 0.08)',
    grain: 55,
    adjustments: { brightness: -2, contrast: 28, saturation: -16, exposure: 0, temperature: 4, grain: 55, blur: 0, vignette: 28 },
    effects: { blackLift: 14, curve: 0.25 }
  },

  // ==========================================
  // 2. DISPOSABLE CAMERA COLLECTION
  // ==========================================
  {
    id: 'disposable_flash',
    name: 'Disposable Flash',
    category: 'disposable',
    subtitle: 'Direct Xenon Pop',
    filter: 'contrast(1.26) brightness(1.06) saturate(1.16) hue-rotate(-4deg)',
    tint: 'rgba(245, 255, 240, 0.06)',
    grain: 32,
    adjustments: { brightness: 6, contrast: 26, saturation: 16, exposure: 8, temperature: -4, grain: 32, blur: 0, vignette: 35 },
    effects: { blackLift: 10, flashFalloff: { strength: 0.45 }, shadowTint: [10, 22, 18] }
  },
  {
    id: 'party_flash',
    name: 'Party Flash',
    category: 'disposable',
    subtitle: 'Late Night Confetti',
    filter: 'contrast(1.3) brightness(1.08) saturate(1.32) hue-rotate(-8deg)',
    tint: 'rgba(255, 220, 235, 0.08)',
    grain: 34,
    adjustments: { brightness: 8, contrast: 30, saturation: 32, exposure: 8, temperature: 10, grain: 34, blur: 0, vignette: 38 },
    effects: { flashFalloff: { strength: 0.55 }, halation: { strength: 0.35, color: 'rgba(255, 90, 120, 0.7)' }, dateStamp: true }
  },
  {
    id: 'summer_disposable',
    name: 'Summer QuickSnap',
    category: 'disposable',
    subtitle: 'Sun-Bleached 90s',
    filter: 'contrast(1.18) brightness(1.08) saturate(1.24) hue-rotate(-6deg)',
    tint: 'rgba(255, 240, 195, 0.12)',
    grain: 26,
    adjustments: { brightness: 8, contrast: 18, saturation: 24, exposure: 6, temperature: 22, grain: 26, blur: 0, vignette: 20 },
    effects: { blackLift: 12, rMul: 1.06, gMul: 1.03, bMul: 0.92, lightLeak: { position: 'right', opacity: 0.25 } }
  },
  {
    id: 'warm_flash',
    name: 'Warm Flash',
    category: 'disposable',
    subtitle: 'Amber Tungsten Pop',
    filter: 'contrast(1.22) brightness(1.05) saturate(1.2) sepia(0.18)',
    tint: 'rgba(255, 200, 130, 0.14)',
    grain: 28,
    adjustments: { brightness: 5, contrast: 22, saturation: 20, exposure: 6, temperature: 28, grain: 28, blur: 0, vignette: 30 },
    effects: { flashFalloff: { strength: 0.4 }, highlightTint: [255, 220, 165] }
  },
  {
    id: 'dark_room_flash',
    name: 'Dark Room Flash',
    category: 'disposable',
    subtitle: 'Underexposed Club',
    filter: 'contrast(1.34) brightness(0.92) saturate(1.08)',
    tint: 'rgba(20, 28, 35, 0.12)',
    grain: 42,
    adjustments: { brightness: -8, contrast: 34, saturation: 8, exposure: -6, temperature: -10, grain: 42, blur: 0, vignette: 48 },
    effects: { blackLift: 14, flashFalloff: { strength: 0.65 }, shadowTint: [10, 24, 20] }
  },
  {
    id: 'snapshot_memories',
    name: 'Snapshot \'98',
    category: 'disposable',
    subtitle: '4×6 Drugstore Print',
    filter: 'contrast(1.14) brightness(1.04) saturate(1.14) sepia(0.12)',
    tint: 'rgba(255, 245, 220, 0.1)',
    grain: 24,
    adjustments: { brightness: 4, contrast: 14, saturation: 14, exposure: 4, temperature: 16, grain: 24, blur: 0, vignette: 18 },
    effects: { blackLift: 14, dateStamp: true }
  },

  // ==========================================
  // 3. RETRO DIGITAL CAMERA (CCD / Y2K)
  // ==========================================
  {
    id: 'y2k_digicam',
    name: 'Early 2000s Digital',
    category: 'digicam',
    subtitle: '2003 Digicam Flash',
    filter: 'contrast(1.28) brightness(1.1) saturate(1.22) hue-rotate(-4deg)',
    tint: 'rgba(240, 250, 255, 0.08)',
    grain: 14,
    adjustments: { brightness: 10, contrast: 28, saturation: 22, exposure: 10, temperature: -6, grain: 14, blur: 0, vignette: 12 },
    effects: { bloom: { strength: 0.32, radius: 12 }, highlightTint: [245, 252, 255] }
  },
  {
    id: 'ccd_camera',
    name: 'CCD Sensor',
    category: 'digicam',
    subtitle: 'Cool Pastel Blues',
    filter: 'contrast(1.18) brightness(1.06) saturate(1.14) hue-rotate(6deg)',
    tint: 'rgba(205, 232, 255, 0.1)',
    grain: 12,
    adjustments: { brightness: 6, contrast: 18, saturation: 14, exposure: 6, temperature: -16, grain: 12, blur: 0, vignette: 10 },
    effects: { rMul: 0.94, gMul: 1.0, bMul: 1.08, bloom: { strength: 0.22, radius: 8 } }
  },
  {
    id: 'vintage_compact',
    name: 'Vintage Compact',
    category: 'digicam',
    subtitle: 'Pocket Cybershot',
    filter: 'contrast(1.22) brightness(1.04) saturate(1.18)',
    tint: 'rgba(245, 240, 230, 0.06)',
    grain: 16,
    adjustments: { brightness: 4, contrast: 22, saturation: 18, exposure: 4, temperature: 6, grain: 16, blur: 0, vignette: 16 },
    effects: { curve: 0.2, chromaticAberration: { offset: 2 } }
  },
  {
    id: 'retro_point_shoot',
    name: 'Retro Point-Shoot',
    category: 'digicam',
    subtitle: 'Crisp Street Snap',
    filter: 'contrast(1.24) brightness(1.02) saturate(1.1)',
    tint: 'rgba(235, 245, 240, 0.06)',
    grain: 18,
    adjustments: { brightness: 2, contrast: 24, saturation: 10, exposure: 2, temperature: -4, grain: 18, blur: 0, vignette: 20 },
    effects: { flashFalloff: { strength: 0.3 }, dateStamp: true }
  },
  {
    id: 'old_digital_flash',
    name: 'Old Digital Flash',
    category: 'digicam',
    subtitle: 'Blown Highlight Pop',
    filter: 'contrast(1.36) brightness(1.12) saturate(1.18)',
    tint: 'rgba(255, 255, 250, 0.08)',
    grain: 15,
    adjustments: { brightness: 12, contrast: 36, saturation: 18, exposure: 12, temperature: -2, grain: 15, blur: 0, vignette: 24 },
    effects: { flashFalloff: { strength: 0.5 }, bloom: { strength: 0.35, radius: 14 } }
  },
  {
    id: 'low_res_digital',
    name: 'Low-Res Digicam',
    category: 'digicam',
    subtitle: '0.3MP Lo-Fi Sensor',
    filter: 'contrast(1.24) brightness(1.05) saturate(1.2)',
    tint: 'rgba(225, 235, 255, 0.08)',
    grain: 22,
    adjustments: { brightness: 5, contrast: 24, saturation: 20, exposure: 4, temperature: -8, grain: 22, blur: 0, vignette: 18 },
    effects: { lowRes: { pixelScale: 0.28 }, chromaticAberration: { offset: 3 } }
  },

  // ==========================================
  // 4. ANALOG & INSTANT FILM
  // ==========================================
  {
    id: 'polaroid',
    name: 'Polaroid Classic',
    category: 'instant',
    subtitle: 'Creamy Instant',
    filter: 'contrast(1.16) brightness(1.08) saturate(1.1) sepia(0.15)',
    tint: 'rgba(255, 245, 225, 0.12)',
    grain: 20,
    adjustments: { brightness: 8, contrast: 16, saturation: 10, exposure: 6, temperature: 12, grain: 20, blur: 0, vignette: 16 },
    effects: { blackLift: 18, shadowTint: [22, 26, 20], highlightTint: [255, 245, 225] }
  },
  {
    id: 'instant_fade',
    name: 'Instant Fade',
    category: 'instant',
    subtitle: 'Washed Pastel Matte',
    filter: 'contrast(0.88) brightness(1.12) saturate(0.86) sepia(0.14)',
    tint: 'rgba(245, 238, 228, 0.14)',
    grain: 18,
    adjustments: { brightness: 12, contrast: -12, saturation: -14, exposure: 10, temperature: 10, grain: 18, blur: 0, vignette: 12 },
    effects: { blackLift: 32, curve: -0.18, shadowTint: [34, 30, 38] }
  },
  {
    id: 'soft_analog',
    name: 'Soft Analog',
    category: 'instant',
    subtitle: 'Gentle Dreamy Roll',
    filter: 'contrast(0.95) brightness(1.06) saturate(0.96) sepia(0.1)',
    tint: 'rgba(255, 240, 235, 0.1)',
    grain: 18,
    adjustments: { brightness: 6, contrast: -5, saturation: -4, exposure: 6, temperature: 10, grain: 18, blur: 0, vignette: 12 },
    effects: { blackLift: 14, softFocus: { amount: 0.28 } }
  },
  {
    id: 'dusty_film',
    name: 'Dusty Film',
    category: 'instant',
    subtitle: 'Archive Negative',
    filter: 'contrast(1.12) brightness(0.98) saturate(0.85) sepia(0.22)',
    tint: 'rgba(225, 205, 175, 0.12)',
    grain: 38,
    adjustments: { brightness: -2, contrast: 12, saturation: -15, exposure: 0, temperature: 18, grain: 38, blur: 0, vignette: 26 },
    effects: { blackLift: 18, dustScratches: { density: 0.75, scratches: 4 } }
  },
  {
    id: 'light_leak',
    name: 'Light Leak',
    category: 'instant',
    subtitle: 'Sunlit Frame Flare',
    filter: 'contrast(1.14) brightness(1.05) saturate(1.16) sepia(0.14)',
    tint: 'rgba(255, 190, 140, 0.1)',
    grain: 24,
    adjustments: { brightness: 5, contrast: 14, saturation: 16, exposure: 5, temperature: 20, grain: 24, blur: 0, vignette: 18 },
    effects: { blackLift: 12, lightLeak: { position: 'left', opacity: 0.7 } }
  },
  {
    id: 'film_burn',
    name: 'Film Burn',
    category: 'instant',
    subtitle: 'First-of-Roll Flare',
    filter: 'contrast(1.2) brightness(1.04) saturate(1.22) sepia(0.2)',
    tint: 'rgba(255, 145, 75, 0.12)',
    grain: 30,
    adjustments: { brightness: 4, contrast: 20, saturation: 22, exposure: 4, temperature: 26, grain: 30, blur: 0, vignette: 22 },
    effects: { filmBurn: { opacity: 0.8 }, halation: { strength: 0.35, color: 'rgba(255, 95, 30, 0.8)' } }
  },
  {
    id: 'scratched_negative',
    name: 'Scratched Neg',
    category: 'instant',
    subtitle: 'Distressed Celluloid',
    filter: 'contrast(1.22) brightness(0.96) saturate(0.78) sepia(0.26)',
    tint: 'rgba(210, 190, 165, 0.14)',
    grain: 44,
    adjustments: { brightness: -4, contrast: 22, saturation: -22, exposure: -2, temperature: 20, grain: 44, blur: 0, vignette: 30 },
    effects: { blackLift: 16, dustScratches: { density: 0.85, scratches: 9 } }
  },
  {
    id: 'vintage_date_stamp',
    name: 'Date Stamp \'99',
    category: 'instant',
    subtitle: 'Quartz Amber Imprint',
    filter: 'contrast(1.12) brightness(1.02) saturate(1.12) sepia(0.16)',
    tint: 'rgba(255, 232, 195, 0.1)',
    grain: 26,
    adjustments: { brightness: 2, contrast: 12, saturation: 12, exposure: 2, temperature: 16, grain: 26, blur: 0, vignette: 20 },
    effects: { blackLift: 12, dateStamp: true }
  },

  // ==========================================
  // 5. SPECIAL CAMERA EFFECTS
  // ==========================================
  {
    id: 'fx_fisheye',
    name: 'Fisheye Lens',
    category: 'fx',
    subtitle: 'Wide Barrel Vignette',
    filter: 'contrast(1.22) brightness(1.04) saturate(1.18)',
    tint: null,
    grain: 14,
    adjustments: { brightness: 4, contrast: 22, saturation: 18, exposure: 4, temperature: 0, grain: 14, blur: 0, vignette: 58 },
    effects: { fisheye: { strength: 0.7 }, chromaticAberration: { offset: 3 } }
  },
  {
    id: 'fx_soft_focus',
    name: 'Soft Focus',
    category: 'fx',
    subtitle: 'Pro-Mist Diffusion',
    filter: 'brightness(1.08) contrast(0.95) saturate(1.06)',
    tint: 'rgba(255, 248, 242, 0.08)',
    grain: 10,
    adjustments: { brightness: 8, contrast: -5, saturation: 6, exposure: 6, temperature: 8, grain: 10, blur: 0, vignette: 8 },
    effects: { softFocus: { amount: 0.55 }, bloom: { strength: 0.25, radius: 14 } }
  },
  {
    id: 'fx_halation',
    name: 'Halation Red',
    category: 'fx',
    subtitle: 'Crimson Highlight Halo',
    filter: 'contrast(1.18) brightness(0.98) saturate(1.12)',
    tint: 'rgba(255, 110, 80, 0.06)',
    grain: 24,
    adjustments: { brightness: -2, contrast: 18, saturation: 12, exposure: 0, temperature: 8, grain: 24, blur: 0, vignette: 20 },
    effects: { halation: { strength: 0.85, color: 'rgba(255, 60, 25, 0.9)' } }
  },
  {
    id: 'fx_bloom',
    name: 'Prism Bloom',
    category: 'fx',
    subtitle: 'Ethereal Highlight Glow',
    filter: 'brightness(1.1) contrast(1.02) saturate(1.1)',
    tint: 'rgba(255, 250, 245, 0.08)',
    grain: 10,
    adjustments: { brightness: 10, contrast: 2, saturation: 10, exposure: 8, temperature: 6, grain: 10, blur: 0, vignette: 10 },
    effects: { bloom: { strength: 0.75, radius: 18 } }
  },
  {
    id: 'fx_motion_blur',
    name: 'Motion Blur',
    category: 'fx',
    subtitle: 'Slow-Shutter Drift',
    filter: 'contrast(1.14) brightness(1.02) saturate(1.1)',
    tint: null,
    grain: 18,
    adjustments: { brightness: 2, contrast: 14, saturation: 10, exposure: 2, temperature: 0, grain: 18, blur: 0, vignette: 16 },
    effects: { motionBlur: { angle: 12, distance: 18, strength: 0.5 } }
  },
  {
    id: 'fx_chromatic',
    name: 'Chromatic Shift',
    category: 'fx',
    subtitle: 'RGB Prism Fringing',
    filter: 'contrast(1.2) brightness(1.02) saturate(1.16)',
    tint: null,
    grain: 16,
    adjustments: { brightness: 2, contrast: 20, saturation: 16, exposure: 2, temperature: 0, grain: 16, blur: 0, vignette: 18 },
    effects: { chromaticAberration: { offset: 7 } }
  },
  {
    id: 'fx_double_exposure',
    name: 'Double Exposure',
    category: 'fx',
    subtitle: 'Ghost Overlay Frame',
    filter: 'contrast(1.15) brightness(1.05) saturate(1.05)',
    tint: 'rgba(240, 230, 255, 0.08)',
    grain: 20,
    adjustments: { brightness: 5, contrast: 15, saturation: 5, exposure: 4, temperature: 4, grain: 20, blur: 0, vignette: 16 },
    effects: { doubleExposure: { offsetX: 0.07, offsetY: -0.04, opacity: 0.45 } }
  },
  {
    id: 'fx_light_trails',
    name: 'Light Trails',
    category: 'fx',
    subtitle: 'Night Street Streaks',
    filter: 'contrast(1.26) brightness(0.98) saturate(1.24)',
    tint: 'rgba(255, 190, 110, 0.08)',
    grain: 22,
    adjustments: { brightness: -2, contrast: 26, saturation: 24, exposure: 2, temperature: 10, grain: 22, blur: 0, vignette: 28 },
    effects: { lightTrails: { strength: 0.65 }, halation: { strength: 0.4, color: 'rgba(255, 160, 60, 0.8)' } }
  },
  {
    id: 'fx_flash_photo',
    name: 'Studio Paparazzi',
    category: 'fx',
    subtitle: 'Hard Direct Flash',
    filter: 'contrast(1.38) brightness(1.1) saturate(1.08)',
    tint: 'rgba(255, 255, 255, 0.06)',
    grain: 18,
    adjustments: { brightness: 10, contrast: 38, saturation: 8, exposure: 10, temperature: -4, grain: 18, blur: 0, vignette: 42 },
    effects: { flashFalloff: { strength: 0.6 }, bloom: { strength: 0.25, radius: 10 } }
  },
  {
    id: 'fx_dreamy_lens',
    name: 'Dreamy Lens',
    category: 'fx',
    subtitle: 'Pastel Soft Halo',
    filter: 'brightness(1.1) contrast(0.92) saturate(1.12) sepia(0.08)',
    tint: 'rgba(255, 225, 240, 0.12)',
    grain: 10,
    adjustments: { brightness: 10, contrast: -8, saturation: 12, exposure: 8, temperature: 12, grain: 10, blur: 0, vignette: 12 },
    effects: { softFocus: { amount: 0.45 }, bloom: { strength: 0.5, radius: 16 }, lightLeak: { position: 'top', opacity: 0.22 } }
  },

  // ==========================================
  // 6. CLASSIC, MONOCHROME & EDITORIAL
  // ==========================================
  {
    id: 'tri_x_400',
    name: 'Tri-X 400',
    category: 'classic',
    subtitle: 'Punchy Photojournalism B&W',
    filter: 'grayscale(1) contrast(1.42) brightness(0.96)',
    tint: null,
    grain: 42,
    adjustments: { brightness: -4, contrast: 42, saturation: -100, exposure: -2, temperature: 0, grain: 42, blur: 0, vignette: 32 },
    effects: { blackLift: 8, curve: 0.3 }
  },
  {
    id: 'ilford_hp5',
    name: 'Ilford HP5',
    category: 'classic',
    subtitle: 'Silvery Fine B&W',
    filter: 'grayscale(1) contrast(1.14) brightness(1.02)',
    tint: null,
    grain: 26,
    adjustments: { brightness: 2, contrast: 14, saturation: -100, exposure: 2, temperature: 0, grain: 26, blur: 0, vignette: 18 },
    effects: { blackLift: 14 }
  },
  {
    id: 'sepia',
    name: 'Sepia Silk',
    category: 'classic',
    subtitle: 'Historic Warmth',
    filter: 'sepia(0.82) contrast(1.08) brightness(0.96)',
    tint: 'rgba(215, 180, 140, 0.1)',
    grain: 20,
    adjustments: { brightness: -4, contrast: 8, saturation: -30, exposure: -4, temperature: 36, grain: 20, blur: 0, vignette: 22 },
    effects: { blackLift: 12 }
  },
  {
    id: 'clean',
    name: 'Clean Studio',
    category: 'classic',
    subtitle: 'Crisp Korean Booth',
    filter: 'brightness(1.06) contrast(1.08) saturate(1.05)',
    tint: null,
    grain: 0,
    adjustments: { brightness: 6, contrast: 8, saturation: 5, exposure: 6, temperature: -2, grain: 0, blur: 0, vignette: 0 },
    effects: {}
  },
  {
    id: 'editorial',
    name: 'Vogue Editorial',
    category: 'classic',
    subtitle: 'High-Fashion Contrast',
    filter: 'contrast(1.26) brightness(1.02) saturate(0.92)',
    tint: 'rgba(20, 20, 20, 0.04)',
    grain: 14,
    adjustments: { brightness: 2, contrast: 26, saturation: -8, exposure: 2, temperature: -2, grain: 14, blur: 0, vignette: 16 },
    effects: { curve: 0.22 }
  },
  {
    id: 'tokyo_muted',
    name: 'Tokyo Indie',
    category: 'classic',
    subtitle: 'Lifted Japanese Fade',
    filter: 'contrast(0.9) brightness(1.08) saturate(0.82) sepia(0.08)',
    tint: 'rgba(240, 245, 250, 0.08)',
    grain: 20,
    adjustments: { brightness: 8, contrast: -10, saturation: -18, exposure: 6, temperature: -4, grain: 20, blur: 0, vignette: 10 },
    effects: { blackLift: 24 }
  },
  {
    id: 'warm',
    name: 'Golden Hour',
    category: 'classic',
    subtitle: 'Amber Sunset',
    filter: 'sepia(0.28) saturate(1.22) contrast(1.06) brightness(1.03)',
    tint: 'rgba(255, 190, 110, 0.14)',
    grain: 14,
    adjustments: { brightness: 3, contrast: 6, saturation: 22, exposure: 5, temperature: 42, grain: 14, blur: 0, vignette: 14 },
    effects: { rMul: 1.08, gMul: 1.02, bMul: 0.88 }
  },
  {
    id: 'cool',
    name: 'Nordic Cool',
    category: 'classic',
    subtitle: 'Crisp Slate',
    filter: 'hue-rotate(12deg) saturate(0.9) contrast(1.1) brightness(1.02)',
    tint: 'rgba(180, 210, 240, 0.12)',
    grain: 10,
    adjustments: { brightness: 2, contrast: 10, saturation: -10, exposure: 0, temperature: -36, grain: 10, blur: 0, vignette: 10 },
    effects: { rMul: 0.92, gMul: 0.99, bMul: 1.08 }
  },
  {
    id: 'moody',
    name: 'Moody Indigo',
    category: 'classic',
    subtitle: 'Deep Cinema Shadows',
    filter: 'contrast(1.22) brightness(0.92) saturate(0.84) sepia(0.1)',
    tint: 'rgba(30, 40, 60, 0.12)',
    grain: 25,
    adjustments: { brightness: -8, contrast: 22, saturation: -16, exposure: -6, temperature: -15, grain: 25, blur: 0, vignette: 36 },
    effects: { blackLift: 12, shadowTint: [18, 24, 48] }
  },
  {
    id: 'vhs_camcorder',
    name: '90s VHS Tape',
    category: 'digicam',
    subtitle: 'Analog Camcorder',
    filter: 'contrast(1.2) brightness(1.06) saturate(1.36) hue-rotate(-10deg)',
    tint: 'rgba(255, 220, 240, 0.09)',
    grain: 38,
    adjustments: { brightness: 6, contrast: 20, saturation: 36, exposure: 4, temperature: 16, grain: 38, blur: 0, vignette: 24 },
    effects: { chromaticAberration: { offset: 5 }, lowRes: { pixelScale: 0.45 }, dateStamp: true }
  },

  // 7. OLD ROLL INSPIRED COLLECTION
  {
    id: 'or_classic_m',
    name: 'Classic M',
    category: 'oldroll',
    subtitle: 'Leica M6 • Warm Grain',
    filter: 'contrast(1.06) saturate(1.08) sepia(0.16)',
    tint: 'rgba(185, 138, 72, 0.12)',
    grain: 24,
    adjustments: { brightness: 2, contrast: 6, saturation: 8, exposure: 0, temperature: 18, grain: 24, blur: 0, vignette: 14 },
    effects: { blackLift: 10, rMul: 1.06, gMul: 1.01, bMul: 0.88, dustScratches: { density: 0.42, scratches: 3 } }
  },
  {
    id: 'or_ins_p',
    name: 'INS P',
    category: 'oldroll',
    subtitle: 'Instant Polaroid Print',
    filter: 'brightness(1.1) contrast(1.04) saturate(0.95)',
    tint: 'rgba(180, 215, 255, 0.08)',
    grain: 14,
    adjustments: { brightness: 10, contrast: 4, saturation: -5, exposure: 8, temperature: -10, grain: 14, blur: 0, vignette: 8 },
    effects: { blackLift: 12, highlightTint: [225, 240, 255], polaroidBorder: true }
  },
  {
    id: 'or_toy_f',
    name: 'TOY F',
    category: 'oldroll',
    subtitle: 'Disposable Warm Snap',
    filter: 'contrast(1.14) saturate(1.22) brightness(1.04)',
    tint: 'rgba(255, 195, 125, 0.09)',
    grain: 26,
    adjustments: { brightness: 4, contrast: 14, saturation: 22, exposure: 4, temperature: 20, grain: 26, blur: 0, vignette: 28 },
    effects: { rMul: 1.07, gMul: 1.02, bMul: 0.9, flashFalloff: { strength: 0.35 } }
  },
  {
    id: 'or_rol_35',
    name: 'ROL 3.5',
    category: 'oldroll',
    subtitle: 'Lomo Deep Contrast',
    filter: 'contrast(1.28) saturate(1.32) brightness(0.96)',
    tint: 'rgba(25, 38, 52, 0.08)',
    grain: 22,
    adjustments: { brightness: -4, contrast: 28, saturation: 32, exposure: -4, temperature: 4, grain: 22, blur: 0, vignette: 34 },
    effects: { curve: 0.28, shadowTint: [14, 20, 34] }
  },
  {
    id: 'or_classic_q',
    name: 'Classic Q',
    category: 'oldroll',
    subtitle: 'Contax T2 • Warm Green',
    filter: 'contrast(1.08) saturate(1.06) sepia(0.22) hue-rotate(6deg)',
    tint: 'rgba(128, 118, 72, 0.14)',
    grain: 20,
    adjustments: { brightness: 0, contrast: 8, saturation: 6, exposure: 0, temperature: 12, grain: 20, blur: 0, vignette: 16 },
    effects: { blackLift: 12, rMul: 1.02, gMul: 1.04, bMul: 0.86, shadowTint: [24, 34, 20] }
  },
  {
    id: 'or_bw',
    name: 'Black & White',
    category: 'oldroll',
    subtitle: 'Classic Mono Film',
    filter: 'grayscale(1) contrast(1.24) brightness(1.02)',
    tint: null,
    grain: 30,
    adjustments: { brightness: 2, contrast: 24, saturation: -100, exposure: 0, temperature: 0, grain: 30, blur: 0, vignette: 20 },
    effects: { blackLift: 10, curve: 0.25 }
  },
  {
    id: 'or_ccdz',
    name: 'CCDZ / CCD',
    category: 'oldroll',
    subtitle: '2000s Digital Sensor',
    filter: 'contrast(1.16) brightness(1.08) saturate(1.05)',
    tint: 'rgba(150, 185, 225, 0.1)',
    grain: 24,
    adjustments: { brightness: 8, contrast: 16, saturation: 5, exposure: 6, temperature: -16, grain: 24, blur: 0, vignette: 12 },
    effects: { shadowTint: [22, 32, 48], highlightTint: [250, 254, 255], bloom: { strength: 0.24, radius: 8 } }
  },
  {
    id: 'or_y2k',
    name: 'Y2K Filter',
    category: 'oldroll',
    subtitle: 'Lo-Fi Flash & Date',
    filter: 'contrast(1.18) brightness(1.06) saturate(1.16)',
    tint: 'rgba(195, 215, 255, 0.08)',
    grain: 28,
    adjustments: { brightness: 6, contrast: 18, saturation: 16, exposure: 8, temperature: -6, grain: 28, blur: 0, vignette: 22 },
    effects: { lowRes: { pixelScale: 0.34 }, flashFalloff: { strength: 0.6 }, dateStamp: true }
  },
  {
    id: 'or_digicam',
    name: 'Digicam',
    category: 'oldroll',
    subtitle: 'Glossy Night Flash',
    filter: 'brightness(1.12) contrast(1.12) saturate(1.1)',
    tint: 'rgba(235, 245, 255, 0.08)',
    grain: 14,
    adjustments: { brightness: 12, contrast: 12, saturation: 10, exposure: 10, temperature: -4, grain: 14, blur: 0, vignette: 20 },
    effects: { flashFalloff: { strength: 0.68 }, bloom: { strength: 0.28, radius: 10 } }
  },
  {
    id: 'or_4008n',
    name: '4008N',
    category: 'oldroll',
    subtitle: 'Dreamy Hazy Glow',
    filter: 'contrast(0.92) brightness(1.08) saturate(0.94)',
    tint: 'rgba(255, 242, 225, 0.12)',
    grain: 18,
    adjustments: { brightness: 8, contrast: -8, saturation: -6, exposure: 6, temperature: 10, grain: 18, blur: 0, vignette: 10 },
    effects: { blackLift: 16, softFocus: { amount: 0.52 }, bloom: { strength: 0.45, radius: 16 } }
  },
  {
    id: 'or_vhs',
    name: 'VHS & Camcorder',
    category: 'oldroll',
    subtitle: '90s Scanline Tape',
    filter: 'contrast(1.16) brightness(1.02) saturate(1.24) hue-rotate(-6deg)',
    tint: 'rgba(210, 220, 255, 0.08)',
    grain: 34,
    adjustments: { brightness: 2, contrast: 16, saturation: 24, exposure: 0, temperature: 4, grain: 34, blur: 0, vignette: 24 },
    effects: { scanlines: true, motionBlur: { angle: 0, distance: 10, strength: 0.35 }, chromaticAberration: { offset: 5 }, dustScratches: { density: 0.55, scratches: 5 }, dateStamp: true }
  },
  {
    id: 'or_light_leaks',
    name: 'Light Leaks',
    category: 'oldroll',
    subtitle: 'Rainbow Sun Flares',
    filter: 'contrast(1.08) saturate(1.18) brightness(1.04)',
    tint: 'rgba(255, 180, 120, 0.08)',
    grain: 18,
    adjustments: { brightness: 4, contrast: 8, saturation: 18, exposure: 4, temperature: 14, grain: 18, blur: 0, vignette: 12 },
    effects: { rainbowLeak: true, lightLeak: { position: 'left', opacity: 0.65 } }
  },
  {
    id: 'or_90s',
    name: '90s Filter',
    category: 'oldroll',
    subtitle: 'Faded Yellow Retro',
    filter: 'contrast(0.94) brightness(1.04) saturate(0.92) sepia(0.18)',
    tint: 'rgba(255, 224, 130, 0.14)',
    grain: 24,
    adjustments: { brightness: 4, contrast: -6, saturation: -8, exposure: 2, temperature: 22, grain: 24, blur: 0, vignette: 16 },
    effects: { blackLift: 24, dateStamp: true }
  },
  {
    id: 'or_booth',
    name: 'Booth',
    category: 'oldroll',
    subtitle: 'Retro Reddish-Brown',
    filter: 'contrast(1.12) saturate(1.1) sepia(0.24)',
    tint: 'rgba(175, 78, 52, 0.14)',
    grain: 20,
    adjustments: { brightness: 2, contrast: 12, saturation: 10, exposure: 0, temperature: 24, grain: 20, blur: 0, vignette: 20 },
    effects: { blackLift: 10, rMul: 1.09, gMul: 0.98, bMul: 0.88 }
  },
  {
    id: 'or_bronze',
    name: 'Bronze',
    category: 'oldroll',
    subtitle: 'Sun-Kissed Golden',
    filter: 'contrast(1.08) brightness(1.05) saturate(1.22) sepia(0.16)',
    tint: 'rgba(225, 148, 58, 0.14)',
    grain: 16,
    adjustments: { brightness: 5, contrast: 8, saturation: 22, exposure: 4, temperature: 28, grain: 16, blur: 0, vignette: 14 },
    effects: { rMul: 1.1, gMul: 1.03, bMul: 0.84, highlightTint: [255, 222, 160] }
  }
];

/**
 * Builds a live CSS filter string combining preset & user manual adjustments
 */
export function buildCssFilter(adjustments = DEFAULT_ADJUSTMENTS, presetId = 'original') {
  const preset = PRESETS.find(p => p.id === presetId) || PRESETS[0];
  const intensity = (adjustments.filterIntensity !== undefined ? adjustments.filterIntensity : 100) / 100;

  let b = 100 + (adjustments.brightness || 0) + (adjustments.exposure || 0) * 0.5;
  let c = 100 + (adjustments.contrast || 0);
  let s = 100 + (adjustments.saturation || 0);
  const blur = adjustments.blur || 0;

  if (preset.id !== 'original' && intensity > 0) {
    b += (preset.adjustments.brightness || 0) * intensity;
    c += (preset.adjustments.contrast || 0) * intensity;
    s += (preset.adjustments.saturation || 0) * intensity;
  }

  b = Math.max(10, Math.min(300, b));
  c = Math.max(10, Math.min(300, c));
  s = Math.max(0, Math.min(300, s));

  const parts = [
    `brightness(${b}%)`,
    `contrast(${c}%)`,
    `saturate(${s}%)`,
  ];

  if (blur > 0) {
    parts.push(`blur(${blur}px)`);
  }

  if (preset.id !== 'original' && intensity > 0) {
    if (preset.filter.includes('sepia')) {
      const match = preset.filter.match(/sepia\(([\d.]+)\)/);
      if (match) parts.push(`sepia(${parseFloat(match[1]) * intensity})`);
    }
    if (preset.filter.includes('grayscale')) {
      const match = preset.filter.match(/grayscale\(([\d.]+)\)/);
      if (match) parts.push(`grayscale(${parseFloat(match[1]) * intensity})`);
    }
    if (preset.filter.includes('hue-rotate')) {
      const match = preset.filter.match(/hue-rotate\(([-\d.]+)deg\)/);
      if (match) parts.push(`hue-rotate(${parseFloat(match[1]) * intensity}deg)`);
    }
  }

  return parts.join(' ');
}

/**
 * Pixel-level color grading: blackLift, S-curve contrast, RGB multipliers, shadow/highlight split-toning
 */
function applyPixelColorGrading(ctx, w, h, fx, intensity) {
  if (!fx || intensity <= 0) return;
  const hasGrade =
    fx.blackLift || fx.curve || fx.rMul || fx.gMul || fx.bMul || fx.shadowTint || fx.highlightTint;
  if (!hasGrade) return;

  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  const blackLift = (fx.blackLift || 0) * intensity;
  const curve = (fx.curve || 0) * intensity;
  const rMul = 1 + ((fx.rMul || 1) - 1) * intensity;
  const gMul = 1 + ((fx.gMul || 1) - 1) * intensity;
  const bMul = 1 + ((fx.bMul || 1) - 1) * intensity;
  const sTint = fx.shadowTint;
  const hTint = fx.highlightTint;

  // Build fast 256-entry LUTs per channel
  const lutR = new Uint8ClampedArray(256);
  const lutG = new Uint8ClampedArray(256);
  const lutB = new Uint8ClampedArray(256);

  for (let i = 0; i < 256; i++) {
    let norm = i / 255;

    // Subtle S-curve
    if (curve !== 0) {
      norm = norm + curve * Math.sin(norm * Math.PI * 2) * -0.14;
      norm = Math.max(0, Math.min(1, norm));
    }

    let v = norm * 255;
    // Matte black lift
    if (blackLift > 0) {
      v = blackLift + v * (1 - blackLift / 255);
    }

    let r = v * rMul;
    let g = v * gMul;
    let b = v * bMul;

    if (sTint) {
      const shadowW = Math.pow(1 - norm, 2) * 0.35 * intensity;
      r = r * (1 - shadowW) + sTint[0] * shadowW;
      g = g * (1 - shadowW) + sTint[1] * shadowW;
      b = b * (1 - shadowW) + sTint[2] * shadowW;
    }

    if (hTint) {
      const highW = Math.pow(norm, 2) * 0.25 * intensity;
      r = r * (1 - highW) + hTint[0] * highW;
      g = g * (1 - highW) + hTint[1] * highW;
      b = b * (1 - highW) + hTint[2] * highW;
    }

    lutR[i] = r;
    lutG[i] = g;
    lutB[i] = b;
  }

  for (let i = 0; i < data.length; i += 4) {
    data[i] = lutR[data[i]];
    data[i + 1] = lutG[data[i + 1]];
    data[i + 2] = lutB[data[i + 2]];
  }

  ctx.putImageData(imgData, 0, 0);
}

/**
 * Draws an image into a Canvas with panX, panY, zoom, adjustments, LUT grading,
 * and multi-pass optical / analog camera effects (halation, bloom, light leaks,
 * chromatic aberration, dust/scratches, film burn, motion blur, date stamp, grain, vignette).
 */
export function renderProcessedImageToCanvas(
  ctx,
  img,
  dx,
  dy,
  dWidth,
  dHeight,
  adjustments = DEFAULT_ADJUSTMENTS,
  presetId = 'original'
) {
  const w = Math.max(1, Math.round(dWidth));
  const h = Math.max(1, Math.round(dHeight));
  const preset = PRESETS.find(p => p.id === presetId) || PRESETS[0];
  const intensity = (adjustments.filterIntensity ?? 100) / 100;
  const fx = preset.effects || {};

  // Render slot into an isolated offscreen canvas for clean pixel & multi-pass blending
  const slotCanvas = document.createElement('canvas');
  slotCanvas.width = w;
  slotCanvas.height = h;
  const sCtx = slotCanvas.getContext('2d');

  // 1. Transform & Base Draw
  sCtx.save();
  const zoom = Math.max(0.3, adjustments.zoom || 1);
  const panOffsetX = ((adjustments.panX || 0) / 100) * w;
  const panOffsetY = ((adjustments.panY || 0) / 100) * h;

  sCtx.translate(w / 2 + panOffsetX, h / 2 + panOffsetY);
  if (adjustments.rotate) {
    sCtx.rotate((adjustments.rotate * Math.PI) / 180);
  }
  sCtx.scale(adjustments.flipH ? -1 : 1, adjustments.flipV ? -1 : 1);

  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  const crop = adjustments.crop;
  const hasCrop = crop && crop.width > 0 && crop.height > 0;
  const sx = hasCrop ? crop.x * imgW : 0;
  const sy = hasCrop ? crop.y * imgH : 0;
  const sw = hasCrop ? crop.width * imgW : imgW;
  const sh = hasCrop ? crop.height * imgH : imgH;

  const isRotated90 = Math.abs(adjustments.rotate || 0) % 180 === 90;
  const targetW = isRotated90 ? h : w;
  const targetH = isRotated90 ? w : h;

  const isContain = adjustments.fit === 'contain';
  const baseScale = isContain
    ? Math.min(targetW / sw, targetH / sh)
    : Math.max(targetW / sw, targetH / sh);
  const totalScale = baseScale * zoom;
  const drawW = sw * totalScale;
  const drawH = sh * totalScale;

  sCtx.filter = buildCssFilter(adjustments, presetId);

  // Low-res digicam / VHS downsampling pass
  if (fx.lowRes && intensity > 0.2) {
    const gridBase = Math.min(w, 260);
    const tinyW = Math.max(20, Math.round(gridBase * fx.lowRes.pixelScale));
    const tinyH = Math.max(20, Math.round(tinyW * (h / w)));
    const scaleX = tinyW / w;
    const scaleY = tinyH / h;
    const tiny = document.createElement('canvas');
    tiny.width = tinyW;
    tiny.height = tinyH;
    const tCtx = tiny.getContext('2d');
    tCtx.filter = sCtx.filter;
    tCtx.translate(tiny.width / 2 + panOffsetX * scaleX, tiny.height / 2 + panOffsetY * scaleY);
    if (adjustments.rotate) tCtx.rotate((adjustments.rotate * Math.PI) / 180);
    tCtx.scale(adjustments.flipH ? -1 : 1, adjustments.flipV ? -1 : 1);
    tCtx.drawImage(img, sx, sy, sw, sh, (-drawW * scaleX) / 2, (-drawH * scaleY) / 2, drawW * scaleX, drawH * scaleY);
    sCtx.restore();
    sCtx.save();
    sCtx.imageSmoothingEnabled = false;
    sCtx.drawImage(tiny, 0, 0, w, h);
    tiny.width = 0;
    tiny.height = 0;
  } else {
    sCtx.drawImage(img, sx, sy, sw, sh, -drawW / 2, -drawH / 2, drawW, drawH);
  }
  sCtx.filter = 'none';
  sCtx.restore();

  // 2. Pixel-Level Color Grading (Tone Curve, Black Lift, RGB Balance, Split-Toning)
  applyPixelColorGrading(sCtx, w, h, fx, intensity);

  // 3. Temperature & Preset Color Tint
  const temp = adjustments.temperature || 0;
  if (temp !== 0) {
    sCtx.fillStyle = temp > 0
      ? `rgba(255, 170, 70, ${(temp / 100) * 0.24})`
      : `rgba(100, 180, 255, ${(-temp / 100) * 0.24})`;
    sCtx.fillRect(0, 0, w, h);
  }
  if (preset.tint && intensity > 0) {
    sCtx.save();
    sCtx.globalAlpha = intensity;
    sCtx.fillStyle = preset.tint;
    sCtx.fillRect(0, 0, w, h);
    sCtx.restore();
  }

  // 4. Special Optical & Analog Camera Effects (Multi-Pass)
  if (intensity > 0) {
    // Soft Focus / Pro-Mist Diffusion
    if (fx.softFocus) {
      const blurCanvas = document.createElement('canvas');
      blurCanvas.width = w;
      blurCanvas.height = h;
      const bCtx = blurCanvas.getContext('2d');
      bCtx.filter = `blur(${Math.max(3, Math.round(w * 0.015))}px)`;
      bCtx.drawImage(slotCanvas, 0, 0);
      sCtx.save();
      sCtx.globalAlpha = fx.softFocus.amount * intensity;
      sCtx.globalCompositeOperation = 'lighten';
      sCtx.drawImage(blurCanvas, 0, 0);
      sCtx.restore();
      blurCanvas.width = 0;
      blurCanvas.height = 0;
    }

    // Bloom / Highlight Glow
    if (fx.bloom) {
      const bloomCanvas = document.createElement('canvas');
      bloomCanvas.width = w;
      bloomCanvas.height = h;
      const bCtx = bloomCanvas.getContext('2d');
      bCtx.filter = `brightness(130%) contrast(150%) blur(${Math.max(4, Math.round((fx.bloom.radius || 12) * (w / 400)))}px)`;
      bCtx.drawImage(slotCanvas, 0, 0);
      sCtx.save();
      sCtx.globalAlpha = fx.bloom.strength * 0.5 * intensity;
      sCtx.globalCompositeOperation = 'screen';
      sCtx.drawImage(bloomCanvas, 0, 0);
      sCtx.restore();
      bloomCanvas.width = 0;
      bloomCanvas.height = 0;
    }

    // Halation (Warm Red-Orange Highlight Halo)
    if (fx.halation) {
      const haloCanvas = document.createElement('canvas');
      haloCanvas.width = w;
      haloCanvas.height = h;
      const hCtx = haloCanvas.getContext('2d');
      hCtx.filter = `brightness(140%) contrast(180%) blur(${Math.max(5, Math.round(w * 0.025))}px)`;
      hCtx.drawImage(slotCanvas, 0, 0);
      hCtx.globalCompositeOperation = 'source-in';
      hCtx.fillStyle = fx.halation.color || 'rgba(255, 65, 30, 0.85)';
      hCtx.fillRect(0, 0, w, h);

      sCtx.save();
      sCtx.globalAlpha = fx.halation.strength * 0.65 * intensity;
      sCtx.globalCompositeOperation = 'screen';
      sCtx.drawImage(haloCanvas, 0, 0);
      sCtx.restore();
      haloCanvas.width = 0;
      haloCanvas.height = 0;
    }

    // Chromatic Aberration (True Red / Cyan Channel Fringing)
    if (fx.chromaticAberration) {
      const shift = Math.max(2, Math.round((fx.chromaticAberration.offset || 4) * (w / 320)));
      const makeTintedChannel = (tintColor) => {
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cx = c.getContext('2d');
        cx.drawImage(slotCanvas, 0, 0);
        cx.globalCompositeOperation = 'multiply';
        cx.fillStyle = tintColor;
        cx.fillRect(0, 0, w, h);
        return c;
      };
      const redC = makeTintedChannel('#ff3b3b');
      const cyanC = makeTintedChannel('#26e6ff');
      sCtx.save();
      sCtx.globalCompositeOperation = 'screen';
      sCtx.globalAlpha = 0.36 * intensity;
      sCtx.drawImage(redC, -shift, 0);
      sCtx.drawImage(cyanC, shift, 0);
      sCtx.restore();
      redC.width = 0;
      redC.height = 0;
      cyanC.width = 0;
      cyanC.height = 0;
    }

    // Motion Blur / Light Trails
    if (fx.motionBlur || fx.lightTrails) {
      const steps = 4;
      const dist = fx.motionBlur ? (fx.motionBlur.distance || 14) * (w / 400) : (w * 0.03);
      const strength = fx.motionBlur ? fx.motionBlur.strength : fx.lightTrails.strength;
      sCtx.save();
      sCtx.globalCompositeOperation = fx.lightTrails ? 'screen' : 'source-over';
      sCtx.globalAlpha = (strength / steps) * 0.8 * intensity;
      for (let i = 1; i <= steps; i++) {
        sCtx.drawImage(slotCanvas, (dist * i) / steps, (dist * 0.25 * i) / steps);
      }
      sCtx.restore();
    }

    // Double Exposure (Offset & scaled 1.14x so shifted ghost covers 100% of frame without edge seams)
    if (fx.doubleExposure) {
      const ox = (fx.doubleExposure.offsetX || 0.07) * w * 0.5;
      const oy = (fx.doubleExposure.offsetY || -0.04) * h * 0.5;
      sCtx.save();
      sCtx.globalCompositeOperation = 'screen';
      sCtx.globalAlpha = (fx.doubleExposure.opacity || 0.48) * intensity;
      sCtx.translate(w / 2 + ox, h / 2 + oy);
      sCtx.scale(1.14, 1.14);
      sCtx.drawImage(slotCanvas, -w / 2, -h / 2);
      sCtx.restore();
    }

    // Flash Falloff (Bright center pop, dark corners)
    if (fx.flashFalloff) {
      sCtx.save();
      const grad = sCtx.createRadialGradient(w * 0.5, h * 0.45, w * 0.15, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      grad.addColorStop(0, `rgba(255, 255, 255, ${0.14 * fx.flashFalloff.strength * intensity})`);
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, `rgba(0, 0, 0, ${0.55 * fx.flashFalloff.strength * intensity})`);
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    }

    // Light Leak
    if (fx.lightLeak) {
      sCtx.save();
      sCtx.globalCompositeOperation = 'screen';
      sCtx.globalAlpha = (fx.lightLeak.opacity || 0.6) * intensity;
      const isLeft = fx.lightLeak.position === 'left';
      const lx = isLeft ? w * 0.05 : w * 0.95;
      const ly = fx.lightLeak.position === 'top' ? h * 0.05 : h * 0.4;
      const grad = sCtx.createRadialGradient(lx, ly, 0, lx, ly, Math.max(w, h) * 0.65);
      grad.addColorStop(0, 'rgba(255, 110, 40, 0.95)');
      grad.addColorStop(0.45, 'rgba(255, 65, 95, 0.55)');
      grad.addColorStop(1, 'rgba(255, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    }

    // Film Burn (Organic multi-layer angled edge flare + amber ember glow)
    if (fx.filmBurn) {
      const burnOpacity = (fx.filmBurn.opacity || 0.8) * intensity;

      // 1. Soft angled warm amber glaze visible even over bright skies
      sCtx.save();
      sCtx.globalCompositeOperation = 'source-over';
      sCtx.globalAlpha = burnOpacity * 0.42;
      const baseGrad = sCtx.createLinearGradient(0, h * 0.15, w * 0.46, h * 0.42);
      baseGrad.addColorStop(0, 'rgba(255, 130, 35, 0.9)');
      baseGrad.addColorStop(0.38, 'rgba(235, 65, 20, 0.55)');
      baseGrad.addColorStop(0.75, 'rgba(180, 25, 10, 0.12)');
      baseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = baseGrad;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();

      // 2. Organic radial ember hotspots along the left film sprocket edge
      sCtx.save();
      sCtx.globalCompositeOperation = 'screen';
      sCtx.globalAlpha = burnOpacity * 0.85;
      const g1 = sCtx.createRadialGradient(w * 0.02, h * 0.32, 0, w * 0.04, h * 0.35, Math.max(w, h) * 0.52);
      g1.addColorStop(0, 'rgba(255, 230, 145, 0.95)');
      g1.addColorStop(0.28, 'rgba(255, 115, 30, 0.8)');
      g1.addColorStop(0.62, 'rgba(210, 35, 15, 0.25)');
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = g1;
      sCtx.fillRect(0, 0, w, h);

      const g2 = sCtx.createRadialGradient(w * 0.05, h * 0.78, 0, w * 0.05, h * 0.78, Math.max(w, h) * 0.36);
      g2.addColorStop(0, 'rgba(255, 190, 90, 0.85)');
      g2.addColorStop(0.45, 'rgba(240, 60, 20, 0.4)');
      g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = g2;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    }

    // Fisheye Barrel Vignette & Specular Rim
    if (fx.fisheye) {
      sCtx.save();
      const r = Math.min(w, h) * 0.55;
      const grad = sCtx.createRadialGradient(w / 2, h / 2, r * 0.65, w / 2, h / 2, Math.max(w, h) * 0.72);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.85, `rgba(0,0,0,${0.45 * intensity})`);
      grad.addColorStop(1, `rgba(0,0,0,${0.92 * intensity})`);
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    }

    // Dust & Scratches
    if (fx.dustScratches) {
      drawDustAndScratches(sCtx, w, h, fx.dustScratches.density * intensity, fx.dustScratches.scratches);
    }

    // Horizontal VHS Scan Lines
    if (fx.scanlines) {
      sCtx.save();
      sCtx.fillStyle = `rgba(0, 0, 0, ${0.22 * intensity})`;
      const step = Math.max(3, Math.round(h / 140));
      const lineH = Math.max(1, Math.round(step * 0.35));
      for (let y = 0; y < h; y += step) {
        sCtx.fillRect(0, y, w, lineH);
      }
      sCtx.restore();
    }

    // Rainbow & Sun Flare Light Leak
    if (fx.rainbowLeak) {
      sCtx.save();
      sCtx.globalCompositeOperation = 'screen';
      sCtx.globalAlpha = 0.72 * intensity;
      const rGrad = sCtx.createLinearGradient(0, h * 0.1, w * 0.55, h * 0.9);
      rGrad.addColorStop(0, 'rgba(255, 95, 45, 0.85)');
      rGrad.addColorStop(0.28, 'rgba(255, 215, 70, 0.65)');
      rGrad.addColorStop(0.55, 'rgba(110, 230, 195, 0.42)');
      rGrad.addColorStop(0.78, 'rgba(165, 115, 255, 0.35)');
      rGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = rGrad;
      sCtx.fillRect(0, 0, w, h);
      sCtx.restore();
    }

    // Instant Polaroid Print Border (INS P.)
    if (fx.polaroidBorder && intensity > 0.25) {
      sCtx.save();
      const side = Math.max(4, Math.round(w * 0.065));
      const top = Math.max(4, Math.round(h * 0.06));
      const bottom = Math.max(10, Math.round(h * 0.16));
      sCtx.fillStyle = `rgba(252, 251, 248, ${Math.min(1, intensity)})`;
      sCtx.fillRect(0, 0, w, top);
      sCtx.fillRect(0, h - bottom, w, bottom);
      sCtx.fillRect(0, 0, side, h);
      sCtx.fillRect(w - side, 0, side, h);
      sCtx.restore();
    }

    // 90s Quartz Date Stamp
    if (fx.dateStamp) {
      sCtx.save();
      const now = new Date();
      const yy = String(now.getFullYear()).slice(-2);
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const stampText = `'${yy} ${mm} ${dd}`;
      const fontSize = Math.max(10, Math.round(w * 0.048));
      sCtx.font = `700 ${fontSize}px "Space Mono", monospace`;
      sCtx.textAlign = 'right';
      sCtx.textBaseline = 'bottom';
      sCtx.shadowColor = 'rgba(255, 85, 0, 0.9)';
      sCtx.shadowBlur = Math.max(2, fontSize * 0.35);
      sCtx.fillStyle = `rgba(255, 138, 36, ${0.9 * intensity})`;
      sCtx.fillText(stampText, w - w * 0.05, h - h * 0.045);
      sCtx.restore();
    }
  }

  // 5. Vignette Overlay
  const vignette = Math.max(adjustments.vignette || 0, ((preset.adjustments?.vignette || 0) * intensity));
  if (vignette > 0) {
    sCtx.save();
    const radius = Math.max(w, h) * 0.75;
    const grad = sCtx.createRadialGradient(w / 2, h / 2, radius * 0.38, w / 2, h / 2, radius);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(1, `rgba(0, 0, 0, ${(vignette / 100) * 0.72})`);
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, w, h);
    sCtx.restore();
  }

  // 6. Film Grain Overlay
  const grainAmount = Math.max(adjustments.grain || 0, ((preset.adjustments?.grain || 0) * intensity));
  if (grainAmount > 0) {
    drawCanvasNoise(sCtx, 0, 0, w, h, (grainAmount / 100) * 0.16);
  }

  // Composite processed slot onto target canvas & release temp buffer
  ctx.drawImage(slotCanvas, dx, dy, dWidth, dHeight);
  slotCanvas.width = 0;
  slotCanvas.height = 0;
}

/**
 * Generates a real Canvas-processed thumbnail Data URL for FilterPanel previews
 */
export function renderFilterThumbnail(img, presetId, size = 96) {
  if (!img) return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  renderProcessedImageToCanvas(ctx, img, 0, 0, size, size, DEFAULT_ADJUSTMENTS, presetId);
  const url = canvas.toDataURL('image/jpeg', 0.8);
  canvas.width = 0;
  canvas.height = 0;
  return url;
}

/**
 * Deterministic dust specks & negative scratches
 */
function drawDustAndScratches(ctx, w, h, density = 0.5, scratches = 3) {
  ctx.save();
  const specks = Math.round(45 * density);
  for (let i = 0; i < specks; i++) {
    const px = ((i * 73 + 19) % 100) / 100 * w;
    const py = ((i * 137 + 41) % 100) / 100 * h;
    const r = (i % 3 === 0 ? 1.4 : 0.8) * Math.max(1, w / 400);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 250, 240, 0.55)' : 'rgba(30, 25, 20, 0.4)';
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(255, 248, 235, 0.28)';
  ctx.lineWidth = Math.max(0.8, w / 600);
  for (let s = 0; s < scratches; s++) {
    const sx = (((s + 1) * 29 + 11) % 92 + 4) / 100 * w;
    const sy1 = (((s * 43) % 40)) / 100 * h;
    const sy2 = sy1 + (0.25 + (s % 3) * 0.2) * h;
    ctx.beginPath();
    ctx.moveTo(sx, sy1);
    ctx.lineTo(sx + (s % 2 === 0 ? 1.5 : -1.5), Math.min(h, sy2));
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Procedural film grain generator on HTML5 Canvas
 */
function drawCanvasNoise(ctx, x, y, width, height, opacity = 0.08) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();

  const numParticles = Math.min(width * height * 0.02, 12000);
  const dotSize = Math.max(1.1, width / 500);
  ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
  for (let i = 0; i < numParticles; i++) {
    const px = x + Math.random() * width;
    const py = y + Math.random() * height;
    ctx.fillRect(px, py, dotSize, dotSize);
  }

  ctx.fillStyle = `rgba(0, 0, 0, ${opacity * 1.2})`;
  for (let i = 0; i < numParticles; i++) {
    const px = x + Math.random() * width;
    const py = y + Math.random() * height;
    ctx.fillRect(px, py, dotSize, dotSize);
  }

  ctx.restore();
}
