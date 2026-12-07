/**
 * POSE. Dynamic Layouts, Themes, Stickers & Print Size Definitions
 */
export { THEMES, THEME_COLLECTIONS } from './themesData.js';

export const PRINT_SIZES = [
  {
    id: 'strip_2x6',
    name: '2 × 6 in (Korean Strip)',
    description: 'Classic photo booth strip (300 DPI)',
    widthInches: 2,
    heightInches: 6,
    canvasWidth: 600,
    canvasHeight: 1800,
    aspectRatio: '1 / 3',
    recommendedLayouts: ['strip_4', 'strip_3', 'strip_5']
  },
  {
    id: 'photo_4x6',
    name: '4 × 6 in (Standard Postcard)',
    description: 'Universal photo print size',
    widthInches: 4,
    heightInches: 6,
    canvasWidth: 1200,
    canvasHeight: 1800,
    aspectRatio: '2 / 3',
    recommendedLayouts: ['grid_4', 'double_strip_4', 'grid_6', 'single', 'duo_v', 'strip_3', 'collage_asymmetric', 'heart_collage', 'photocard_duo']
  },
  {
    id: 'square_4x4',
    name: '4 × 4 in (Square)',
    description: 'Instagram & mini print',
    widthInches: 4,
    heightInches: 4,
    canvasWidth: 1200,
    canvasHeight: 1200,
    aspectRatio: '1 / 1',
    recommendedLayouts: ['grid_4', 'single', 'polaroid', 'duo_h', 'grid_9']
  },
  {
    id: 'portrait_5x7',
    name: '5 × 7 in (Framed Portrait)',
    description: 'Desk & wall frame size',
    widthInches: 5,
    heightInches: 7,
    canvasWidth: 1500,
    canvasHeight: 2100,
    aspectRatio: '5 / 7',
    recommendedLayouts: ['single', 'grid_6', 'grid_4', 'duo_v', 'heart_collage']
  },
  {
    id: 'cinema_wide',
    name: '6 × 4 in (Landscape Letterbox)',
    description: 'Cinematic widescreen stills',
    widthInches: 6,
    heightInches: 4,
    canvasWidth: 1800,
    canvasHeight: 1200,
    aspectRatio: '3 / 2',
    recommendedLayouts: ['cinema_wide', 'film_neg_strip', 'duo_h']
  },
  {
    id: 'sheet_a4',
    name: 'A4 Poster (8.27 × 11.69 in)',
    description: 'Full-page printable sheet',
    widthInches: 8.27,
    heightInches: 11.69,
    canvasWidth: 2480,
    canvasHeight: 3508,
    aspectRatio: '1 / 1.414',
    recommendedLayouts: ['grid_6', 'grid_4', 'grid_9', 'double_strip_4', 'collage_asymmetric', 'single']
  },
  {
    id: 'ig_story',
    name: 'Instagram Story (9:16)',
    description: 'Full-screen 9:16 vertical social story',
    widthInches: 3.6,
    heightInches: 6.4,
    canvasWidth: 1080,
    canvasHeight: 1920,
    aspectRatio: '9 / 16',
    recommendedLayouts: ['ig_story_single', 'ig_story_3', 'ig_story_collage', 'strip_4', 'single']
  }
];

export const LAYOUTS = [
  {
    id: 'strip_4',
    name: '4-Cut Korean Strip',
    category: 'booth',
    slotsCount: 4,
    aspectRatio: '1 / 3',
    defaultPrintSize: 'strip_2x6',
    description: 'Iconic vertical Korean self-photo booth strip with slim borders',
    slots: [
      { x: 0.04, y: 0.02, w: 0.92, h: 0.222 },
      { x: 0.04, y: 0.252, w: 0.92, h: 0.222 },
      { x: 0.04, y: 0.484, w: 0.92, h: 0.222 },
      { x: 0.04, y: 0.716, w: 0.92, h: 0.222 }
    ],
    footerHeight: 0.055
  },
  {
    id: 'double_strip_4',
    name: 'Twin 4-Cut Strips (Shareable 2×4)',
    category: 'booth',
    slotsCount: 8,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Two identical or partner 4-cut strips side-by-side to cut and share with a friend',
    slots: [
      // Left strip
      { x: 0.025, y: 0.025, w: 0.46, h: 0.21 },
      { x: 0.025, y: 0.250, w: 0.46, h: 0.21 },
      { x: 0.025, y: 0.475, w: 0.46, h: 0.21 },
      { x: 0.025, y: 0.700, w: 0.46, h: 0.21 },
      // Right strip
      { x: 0.515, y: 0.025, w: 0.46, h: 0.21 },
      { x: 0.515, y: 0.250, w: 0.46, h: 0.21 },
      { x: 0.515, y: 0.475, w: 0.46, h: 0.21 },
      { x: 0.515, y: 0.700, w: 0.46, h: 0.21 }
    ],
    footerHeight: 0.08
  },
  {
    id: 'grid_4',
    name: '4-Cut Grid (2×2)',
    category: 'grid',
    slotsCount: 4,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Corner-fitted 2x2 grid for maximum photo impact',
    slots: [
      { x: 0.035, y: 0.035, w: 0.45, h: 0.42 },
      { x: 0.515, y: 0.035, w: 0.45, h: 0.42 },
      { x: 0.035, y: 0.485, w: 0.45, h: 0.42 },
      { x: 0.515, y: 0.485, w: 0.45, h: 0.42 }
    ],
    footerHeight: 0.085
  },
  {
    id: 'strip_5',
    name: '5-Cut Cinema Reel',
    category: 'booth',
    slotsCount: 5,
    aspectRatio: '1 / 3.2',
    defaultPrintSize: 'strip_2x6',
    description: '5 sequential frames for dynamic storytelling',
    slots: [
      { x: 0.04, y: 0.02, w: 0.92, h: 0.175 },
      { x: 0.04, y: 0.21, w: 0.92, h: 0.175 },
      { x: 0.04, y: 0.40, w: 0.92, h: 0.175 },
      { x: 0.04, y: 0.59, w: 0.92, h: 0.175 },
      { x: 0.04, y: 0.78, w: 0.92, h: 0.175 }
    ],
    footerHeight: 0.05
  },
  {
    id: 'polaroid',
    name: 'Instant Polaroid',
    category: 'classic',
    slotsCount: 1,
    aspectRatio: '1 / 1.2',
    defaultPrintSize: 'square_4x4',
    description: 'Authentic Polaroid frame with signature bottom',
    slots: [
      { x: 0.05, y: 0.05, w: 0.90, h: 0.74 }
    ],
    footerHeight: 0.18
  },
  {
    id: 'strip_3',
    name: '3-Photo Collage',
    category: 'booth',
    slotsCount: 3,
    aspectRatio: '1 / 2.6',
    defaultPrintSize: 'strip_2x6',
    description: 'Triple-shot vertical story strip with slim borders',
    slots: [
      { x: 0.04, y: 0.03, w: 0.92, h: 0.29 },
      { x: 0.04, y: 0.34, w: 0.92, h: 0.29 },
      { x: 0.04, y: 0.65, w: 0.92, h: 0.29 }
    ],
    footerHeight: 0.06
  },
  {
    id: 'single',
    name: 'Single Portrait',
    category: 'classic',
    slotsCount: 1,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Editorial single full-frame studio portrait',
    slots: [
      { x: 0.04, y: 0.03, w: 0.92, h: 0.84 }
    ],
    footerHeight: 0.11
  },
  {
    id: 'photocard_duo',
    name: 'Photocard Duo (K-Pop Style)',
    category: 'classic',
    slotsCount: 2,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: '2 sleek portrait cards with rounded borders',
    slots: [
      { x: 0.08, y: 0.06, w: 0.39, h: 0.75 },
      { x: 0.53, y: 0.06, w: 0.39, h: 0.75 }
    ],
    footerHeight: 0.15
  },
  {
    id: 'heart_collage',
    name: 'Romantic Diamond 5-Shot',
    category: 'collage',
    slotsCount: 5,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: '1 center featured shot framed by 4 surrounding mood shots',
    slots: [
      { x: 0.06, y: 0.05, w: 0.41, h: 0.26 }, // top left
      { x: 0.53, y: 0.05, w: 0.41, h: 0.26 }, // top right
      { x: 0.15, y: 0.33, w: 0.70, h: 0.32 }, // center hero
      { x: 0.06, y: 0.67, w: 0.41, h: 0.21 }, // bottom left
      { x: 0.53, y: 0.67, w: 0.41, h: 0.21 }, // bottom right
    ],
    footerHeight: 0.10
  },
  {
    id: 'cinema_wide',
    name: 'Cinema 16:9 Letterbox',
    category: 'cinematic',
    slotsCount: 1,
    aspectRatio: '3 / 2',
    defaultPrintSize: 'cinema_wide',
    description: 'Cinematic widescreen still with rich black top & bottom bars',
    slots: [
      { x: 0.04, y: 0.12, w: 0.92, h: 0.65 }
    ],
    footerHeight: 0.20
  },
  {
    id: 'duo_h',
    name: '2-Photo Horizontal',
    category: 'duo',
    slotsCount: 2,
    aspectRatio: '4 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Side-by-side comparison or duo portraits',
    slots: [
      { x: 0.05, y: 0.06, w: 0.43, h: 0.76 },
      { x: 0.52, y: 0.06, w: 0.43, h: 0.76 }
    ],
    footerHeight: 0.14
  },
  {
    id: 'duo_v',
    name: '2-Photo Vertical',
    category: 'duo',
    slotsCount: 2,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Stacked duo for tall prints with slim borders',
    slots: [
      { x: 0.04, y: 0.03, w: 0.92, h: 0.43 },
      { x: 0.04, y: 0.48, w: 0.92, h: 0.43 }
    ],
    footerHeight: 0.06
  },
  {
    id: 'grid_6',
    name: '6-Photo Grid (2×3)',
    category: 'grid',
    slotsCount: 6,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Mini memory album with 6 shots and corner fitting',
    slots: [
      { x: 0.035, y: 0.03, w: 0.45, h: 0.28 },
      { x: 0.515, y: 0.03, w: 0.45, h: 0.28 },
      { x: 0.035, y: 0.33, w: 0.45, h: 0.28 },
      { x: 0.515, y: 0.33, w: 0.45, h: 0.28 },
      { x: 0.035, y: 0.63, w: 0.45, h: 0.28 },
      { x: 0.515, y: 0.63, w: 0.45, h: 0.28 }
    ],
    footerHeight: 0.06
  },
  {
    id: 'grid_9',
    name: '9-Photo Instax Matrix (3×3)',
    category: 'grid',
    slotsCount: 9,
    aspectRatio: '1 / 1',
    defaultPrintSize: 'square_4x4',
    description: '9 mini moments in a tidy 3x3 square grid',
    slots: [
      { x: 0.04, y: 0.04, w: 0.28, h: 0.28 },
      { x: 0.36, y: 0.04, w: 0.28, h: 0.28 },
      { x: 0.68, y: 0.04, w: 0.28, h: 0.28 },
      { x: 0.04, y: 0.35, w: 0.28, h: 0.28 },
      { x: 0.36, y: 0.35, w: 0.28, h: 0.28 },
      { x: 0.68, y: 0.35, w: 0.28, h: 0.28 },
      { x: 0.04, y: 0.66, w: 0.28, h: 0.28 },
      { x: 0.36, y: 0.66, w: 0.28, h: 0.28 },
      { x: 0.68, y: 0.66, w: 0.28, h: 0.28 },
    ],
    footerHeight: 0.05
  },
  {
    id: 'collage_asymmetric',
    name: 'Editorial Trio Collage',
    category: 'collage',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: '1 featured shot with 2 stacked details',
    slots: [
      { x: 0.05, y: 0.05, w: 0.50, h: 0.80 },
      { x: 0.58, y: 0.05, w: 0.37, h: 0.38 },
      { x: 0.58, y: 0.47, w: 0.37, h: 0.38 }
    ],
    footerHeight: 0.12
  },
  {
    id: 'strip_4_wide',
    name: '4-Cut Gallery Margin Strip',
    category: 'booth',
    slotsCount: 4,
    aspectRatio: '1 / 3',
    defaultPrintSize: 'strip_2x6',
    description: 'Generous museum-style white margins around 4 vertical frames',
    slots: [
      { x: 0.10, y: 0.05, w: 0.80, h: 0.19 },
      { x: 0.10, y: 0.26, w: 0.80, h: 0.19 },
      { x: 0.10, y: 0.47, w: 0.80, h: 0.19 },
      { x: 0.10, y: 0.68, w: 0.80, h: 0.19 }
    ],
    footerHeight: 0.10
  },
  {
    id: 'strip_4_film',
    name: '4-Cut 35mm Sprocket Strip',
    category: 'booth',
    slotsCount: 4,
    aspectRatio: '1 / 3',
    defaultPrintSize: 'strip_2x6',
    description: 'Inset 35mm film frames with side margin for sprocket holes',
    slots: [
      { x: 0.09, y: 0.03, w: 0.82, h: 0.21 },
      { x: 0.09, y: 0.255, w: 0.82, h: 0.21 },
      { x: 0.09, y: 0.48, w: 0.82, h: 0.21 },
      { x: 0.09, y: 0.705, w: 0.82, h: 0.21 }
    ],
    footerHeight: 0.07
  },
  {
    id: 'contact_sheet_6',
    name: '35mm Contact Sheet (2×3)',
    category: 'cinematic',
    slotsCount: 6,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Analog darkroom contact sheet with 6 numbered film frames',
    slots: [
      { x: 0.08, y: 0.04, w: 0.40, h: 0.26 },
      { x: 0.52, y: 0.04, w: 0.40, h: 0.26 },
      { x: 0.08, y: 0.33, w: 0.40, h: 0.26 },
      { x: 0.52, y: 0.33, w: 0.40, h: 0.26 },
      { x: 0.08, y: 0.62, w: 0.40, h: 0.26 },
      { x: 0.52, y: 0.62, w: 0.40, h: 0.26 }
    ],
    footerHeight: 0.09
  },
  {
    id: 'contact_sheet_8',
    name: 'Film Contact Sheet (2×4)',
    category: 'cinematic',
    slotsCount: 8,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Full 8-frame proof sheet for editorial & analog storytelling',
    slots: [
      { x: 0.08, y: 0.03, w: 0.40, h: 0.20 },
      { x: 0.52, y: 0.03, w: 0.40, h: 0.20 },
      { x: 0.08, y: 0.25, w: 0.40, h: 0.20 },
      { x: 0.52, y: 0.25, w: 0.40, h: 0.20 },
      { x: 0.08, y: 0.47, w: 0.40, h: 0.20 },
      { x: 0.52, y: 0.47, w: 0.40, h: 0.20 },
      { x: 0.08, y: 0.69, w: 0.40, h: 0.20 },
      { x: 0.52, y: 0.69, w: 0.40, h: 0.20 }
    ],
    footerHeight: 0.08
  },
  {
    id: 'polaroid_duo',
    name: 'Polaroid Duo Stack',
    category: 'classic',
    slotsCount: 2,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Two instant Polaroid frames arranged vertically',
    slots: [
      { x: 0.09, y: 0.04, w: 0.82, h: 0.39 },
      { x: 0.09, y: 0.46, w: 0.82, h: 0.39 }
    ],
    footerHeight: 0.12
  },
  {
    id: 'polaroid_trio',
    name: 'Polaroid Trio Collection',
    category: 'classic',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Three instant prints: 1 hero top + 2 side-by-side keepsakes',
    slots: [
      { x: 0.08, y: 0.04, w: 0.84, h: 0.43 },
      { x: 0.08, y: 0.50, w: 0.40, h: 0.35 },
      { x: 0.52, y: 0.50, w: 0.40, h: 0.35 }
    ],
    footerHeight: 0.12
  },
  {
    id: 'magazine_cover',
    name: 'Editorial Magazine Cover',
    category: 'classic',
    slotsCount: 1,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Full-bleed fashion magazine cover composition with bold masthead space',
    slots: [
      { x: 0.04, y: 0.10, w: 0.92, h: 0.78 }
    ],
    footerHeight: 0.10
  },
  {
    id: 'photo_journal',
    name: 'Photo Journal Page (1+3)',
    category: 'collage',
    slotsCount: 4,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Storytelling journal layout with 1 main photo and 3 detail thumbnails',
    slots: [
      { x: 0.05, y: 0.04, w: 0.90, h: 0.54 },
      { x: 0.05, y: 0.61, w: 0.28, h: 0.25 },
      { x: 0.36, y: 0.61, w: 0.28, h: 0.25 },
      { x: 0.67, y: 0.61, w: 0.28, h: 0.25 }
    ],
    footerHeight: 0.11
  },
  {
    id: 'scrapbook_4',
    name: 'Scrapbook Memory Collage',
    category: 'collage',
    slotsCount: 4,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Playful staggered scrapbook arrangement for tapes & stickers',
    slots: [
      { x: 0.05, y: 0.04, w: 0.48, h: 0.40 },
      { x: 0.56, y: 0.09, w: 0.39, h: 0.34 },
      { x: 0.08, y: 0.47, w: 0.40, h: 0.38 },
      { x: 0.51, y: 0.46, w: 0.44, h: 0.41 }
    ],
    footerHeight: 0.10
  },
  {
    id: 'postcard_multi',
    name: 'Travel Postcard (3-Up)',
    category: 'collage',
    slotsCount: 3,
    aspectRatio: '3 / 2',
    defaultPrintSize: 'cinema_wide',
    description: 'Horizontal 3-photo postcard for travel & holiday greetings',
    slots: [
      { x: 0.04, y: 0.08, w: 0.44, h: 0.72 },
      { x: 0.51, y: 0.08, w: 0.45, h: 0.34 },
      { x: 0.51, y: 0.46, w: 0.45, h: 0.34 }
    ],
    footerHeight: 0.15
  },
  {
    id: 'grid_8',
    name: '8-Photo Celebration Grid (2×4)',
    category: 'grid',
    slotsCount: 8,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Eight crisp moments packed cleanly for parties & events',
    slots: [
      { x: 0.04, y: 0.03, w: 0.44, h: 0.205 },
      { x: 0.52, y: 0.03, w: 0.44, h: 0.205 },
      { x: 0.04, y: 0.25, w: 0.44, h: 0.205 },
      { x: 0.52, y: 0.25, w: 0.44, h: 0.205 },
      { x: 0.04, y: 0.47, w: 0.44, h: 0.205 },
      { x: 0.52, y: 0.47, w: 0.44, h: 0.205 },
      { x: 0.04, y: 0.69, w: 0.44, h: 0.205 },
      { x: 0.52, y: 0.69, w: 0.44, h: 0.205 }
    ],
    footerHeight: 0.075
  },
  {
    id: 'ig_story_single',
    name: 'IG Story Frame (9:16)',
    category: 'social',
    slotsCount: 1,
    aspectRatio: '9 / 16',
    defaultPrintSize: 'ig_story',
    description: 'Full-screen 9:16 vertical portrait frame for Instagram & TikTok Stories',
    slots: [
      { x: 0.06, y: 0.04, w: 0.88, h: 0.84 }
    ],
    footerHeight: 0.09
  },
  {
    id: 'ig_story_3',
    name: 'IG Story 3-Cut (9:16)',
    category: 'social',
    slotsCount: 3,
    aspectRatio: '9 / 16',
    defaultPrintSize: 'ig_story',
    description: 'Three stacked vertical story frames sized 1080×1920',
    slots: [
      { x: 0.06, y: 0.035, w: 0.88, h: 0.275 },
      { x: 0.06, y: 0.325, w: 0.88, h: 0.275 },
      { x: 0.06, y: 0.615, w: 0.88, h: 0.275 }
    ],
    footerHeight: 0.085
  },
  {
    id: 'ig_story_collage',
    name: 'IG Story Collage (9:16)',
    category: 'social',
    slotsCount: 3,
    aspectRatio: '9 / 16',
    defaultPrintSize: 'ig_story',
    description: 'Hero portrait on top with two candid side-by-side moments below',
    slots: [
      { x: 0.06, y: 0.035, w: 0.88, h: 0.50 },
      { x: 0.06, y: 0.555, w: 0.425, h: 0.335 },
      { x: 0.515, y: 0.555, w: 0.425, h: 0.335 }
    ],
    footerHeight: 0.085
  }
];

export const STICKERS = [
  // Korean photo booth stamps & emojis
  { id: 'stk_heart_sparkle', text: '💖', label: 'Sparkle Heart', type: 'emoji' },
  { id: 'stk_sparkle', text: '✨', label: 'Glitter', type: 'emoji' },
  { id: 'stk_star', text: '⭐', label: 'Star', type: 'emoji' },
  { id: 'stk_cherries', text: '🍒', label: 'Cherries', type: 'emoji' },
  { id: 'stk_bow', text: '🎀', label: 'Ribbon Bow', type: 'emoji' },
  { id: 'stk_film', text: '🎞️', label: 'Film Frame', type: 'emoji' },
  { id: 'stk_camera', text: '📸', label: 'Camera', type: 'emoji' },
  { id: 'stk_peace', text: '✌️', label: 'Peace Sign', type: 'emoji' },
  { id: 'stk_cake', text: '🎂', label: 'Birthday Cake', type: 'emoji' },
  { id: 'stk_clover', text: '🍀', label: 'Four-Leaf Clover', type: 'emoji' },
  { id: 'stk_coffee', text: '☕', label: 'Coffee', type: 'emoji' },
  { id: 'stk_music', text: '🎵', label: 'Melody', type: 'emoji' },
  { id: 'stk_cat', text: '🐾', label: 'Cat Paw', type: 'emoji' },
  { id: 'stk_sun', text: '🌻', label: 'Sunflower', type: 'emoji' },
  { id: 'stk_kiss', text: '💋', label: 'Lip Kiss', type: 'emoji' },

  // Korean Studio Stamp Badges
  { id: 'stk_badge_pose', text: 'POSE.', label: 'POSE Stamp', type: 'badge', bg: '#141413', color: '#FAF9F6' },
  { id: 'stk_badge_cut', text: '4-CUT', label: '4-Cut Badge', type: 'badge', bg: '#C58F8B', color: '#FFFFFF' },
  { id: 'stk_badge_love', text: 'MY LOVE', label: 'My Love', type: 'badge', bg: '#E898AC', color: '#FFFFFF' },
  { id: 'stk_badge_best', text: 'BEST MOMENT', label: 'Best Moment', type: 'badge', bg: '#98A892', color: '#FFFFFF' },
  { id: 'stk_badge_film', text: '35MM', label: '35mm Halide', type: 'badge', bg: '#C4773B', color: '#FFFFFF' },
  { id: 'stk_badge_cute', text: 'CUTE CLUB', label: 'Cute Club', type: 'badge', bg: '#7E8FD6', color: '#FFFFFF' },
  { id: 'stk_badge_haru', text: 'HARU MEMORY', label: 'Haru Memory', type: 'badge', bg: '#2D5A43', color: '#FAF9F6' },
  { id: 'stk_badge_vogue', text: 'EDITORIAL', label: 'Vogue Tag', type: 'badge', bg: '#000000', color: '#FFFFFF' },
];
