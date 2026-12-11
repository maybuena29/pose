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
    recommendedLayouts: ['strip_4', 'strip_3', 'strip_5', 'receipt_strip', 'receipt_track_2', 'bookmark_strip', 'strip_4_wide', 'strip_4_film']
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
    recommendedLayouts: [
      'grid_4', 'double_strip_4', 'grid_6', 'single', 'duo_v', 'strip_3', 'collage_asymmetric', 'heart_collage', 'photocard_duo',
      'newspaper_front', 'newspaper_classic', 'newspaper_gazette', 'editorial_calendar', 'wanted_poster', 'magazine_spread', 'magazine_cover', 'digicam_ui',
      'scrapbook_trio', 'scrapbook_layered_5', 'polaroid_overlap_4', 'polaroid_portrait', 'postcard_collage', 'ticket_cinema', 'polaroid_duo', 'polaroid_trio', 'contact_sheet_6', 'contact_sheet_8'
    ]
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
    recommendedLayouts: ['grid_4', 'single', 'polaroid', 'grid_9', 'polaroid_staggered', 'scrapbook_botanical']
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
    recommendedLayouts: ['single', 'grid_6', 'grid_4', 'duo_v', 'heart_collage', 'wanted_poster']
  },
  {
    id: 'cinema_wide',
    name: '6 × 4 in (Landscape / Postcard)',
    description: 'Cinematic widescreen & vintage postcards',
    widthInches: 6,
    heightInches: 4,
    canvasWidth: 1800,
    canvasHeight: 1200,
    aspectRatio: '3 / 2',
    recommendedLayouts: ['cinema_wide', 'film_neg_strip', 'duo_h', 'postcard_airmail', 'postcard_duo', 'boarding_pass']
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
    recommendedLayouts: ['ig_story_single', 'ig_story_3', 'ig_story_collage', 'strip_3_taped', 'strip_4', 'single']
  },
  {
    id: 'ig_feed',
    name: 'Instagram Post (4:5)',
    description: '4:5 vertical social feed card',
    widthInches: 3.6,
    heightInches: 4.5,
    canvasWidth: 1080,
    canvasHeight: 1350,
    aspectRatio: '4 / 5',
    recommendedLayouts: ['ig_feed_frame', 'single']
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
    defaultPrintSize: 'cinema_wide',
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
  },
  // FILIPINO VINTAGE, NEWSPAPER, WANTED, RECEIPT & TICKET LAYOUTS
  {
    id: 'newspaper_front',
    name: 'Newspaper Front Page',
    category: 'editorial',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Vintage Manila chronicle broadsheet with woodcut headlines, 3 clippings, studio spotlight & press box',
    slots: [
      { x: 0.06, y: 0.252, w: 0.562, h: 0.285 },
      { x: 0.06, y: 0.57, w: 0.27, h: 0.188 },
      { x: 0.352, y: 0.57, w: 0.27, h: 0.188 }
    ],
    footerHeight: 0.18
  },
  {
    id: 'newspaper_classic',
    name: 'Manila Old Press Feature',
    category: 'editorial',
    slotsCount: 1,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Classic broadsheet edition with blackletter masthead, framed hero print & etched camera columns',
    slots: [
      { x: 0.06, y: 0.272, w: 0.455, h: 0.228 }
    ],
    footerHeight: 0.20
  },
  {
    id: 'wanted_poster',
    name: 'Wanted Poster',
    category: 'vintage',
    slotsCount: 1,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Charred Western reward poster with woodcut WANTED header, grunge frame & DEAD or ALIVE typography',
    slots: [
      { x: 0.235, y: 0.285, w: 0.53, h: 0.42 }
    ],
    footerHeight: 0.26
  },
  {
    id: 'receipt_strip',
    name: 'Receipt Photobooth',
    category: 'booth',
    slotsCount: 4,
    aspectRatio: '1 / 3',
    defaultPrintSize: 'strip_2x6',
    description: 'Serrated thermal receipt strip with timestamp header, 4 shots & itemized thank-you footer',
    slots: [
      { x: 0.09, y: 0.145, w: 0.82, h: 0.17 },
      { x: 0.09, y: 0.325, w: 0.82, h: 0.17 },
      { x: 0.09, y: 0.505, w: 0.82, h: 0.17 },
      { x: 0.09, y: 0.685, w: 0.82, h: 0.17 }
    ],
    footerHeight: 0.13
  },
  {
    id: 'magazine_spread',
    name: 'Atelier Fashion Cover',
    category: 'editorial',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'High-fashion editorial layout with dramatic serif masthead, lead portrait & inset frames',
    slots: [
      { x: 0.06, y: 0.18, w: 0.88, h: 0.49 },
      { x: 0.06, y: 0.69, w: 0.425, h: 0.21 },
      { x: 0.515, y: 0.69, w: 0.425, h: 0.21 }
    ],
    footerHeight: 0.08
  },
  {
    id: 'digicam_ui',
    name: '2000s Digicam Screen',
    category: 'social',
    slotsCount: 4,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Silver metallic early-2000s digital camera LCD viewfinder with D-pad & shutter controls',
    slots: [
      { x: 0.11, y: 0.125, w: 0.38, h: 0.24 },
      { x: 0.51, y: 0.125, w: 0.38, h: 0.24 },
      { x: 0.11, y: 0.38, w: 0.38, h: 0.24 },
      { x: 0.51, y: 0.38, w: 0.38, h: 0.24 }
    ],
    footerHeight: 0.12
  },
  // LAYERED SCRAPBOOK & OVERLAPPING POLAROIDS
  {
    id: 'scrapbook_trio',
    name: 'Scrapbook Torn Trio',
    category: 'collage',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Staggered tilted scrapbook prints with torn paper, clip & pressed-flower room',
    slots: [
      { x: 0.11, y: 0.05, w: 0.72, h: 0.27, rotate: -3 },
      { x: 0.18, y: 0.33, w: 0.70, h: 0.26, rotate: 2.5 },
      { x: 0.09, y: 0.60, w: 0.72, h: 0.27, rotate: -2 }
    ],
    footerHeight: 0.09
  },
  {
    id: 'scrapbook_layered_5',
    name: 'Layered Scrapbook Collage (5)',
    category: 'collage',
    slotsCount: 5,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Artisanal 5-window overlapping journal collage inspired by pressed flowers & film proofs',
    slots: [
      { x: 0.07, y: 0.055, w: 0.44, h: 0.28, rotate: -3 },
      { x: 0.53, y: 0.075, w: 0.40, h: 0.34, rotate: 2 },
      { x: 0.26, y: 0.31, w: 0.46, h: 0.26, rotate: 1.5 },
      { x: 0.08, y: 0.56, w: 0.42, h: 0.29, rotate: -2 },
      { x: 0.52, y: 0.59, w: 0.41, h: 0.27, rotate: 2.5 }
    ],
    footerHeight: 0.08
  },
  {
    id: 'polaroid_overlap_4',
    name: 'Overlapping Polaroid Stack',
    category: 'collage',
    slotsCount: 4,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Four candid instant prints layered casually across a textured tabletop spread',
    slots: [
      { x: 0.07, y: 0.05, w: 0.46, h: 0.37, rotate: -4 },
      { x: 0.46, y: 0.08, w: 0.46, h: 0.37, rotate: 3.5 },
      { x: 0.09, y: 0.44, w: 0.46, h: 0.37, rotate: 2.5 },
      { x: 0.47, y: 0.47, w: 0.46, h: 0.37, rotate: -3 }
    ],
    footerHeight: 0.085
  },
  // POSTCARD & TICKET FORMATS
  {
    id: 'postcard_airmail',
    name: 'Vintage Airmail Postcard',
    category: 'collage',
    slotsCount: 1,
    aspectRatio: '3 / 2',
    defaultPrintSize: 'cinema_wide',
    description: 'Classic 6×4 physical postcard with hero photo left & airmail stamp/address lines right',
    slots: [
      { x: 0.05, y: 0.11, w: 0.49, h: 0.78 }
    ],
    footerHeight: 0.08
  },
  {
    id: 'postcard_duo',
    name: 'Travel Postcard Duo',
    category: 'collage',
    slotsCount: 2,
    aspectRatio: '3 / 2',
    defaultPrintSize: 'cinema_wide',
    description: 'Two stacked memory snapshots on the left with stamped postal card notes on the right',
    slots: [
      { x: 0.05, y: 0.11, w: 0.46, h: 0.37 },
      { x: 0.05, y: 0.52, w: 0.46, h: 0.37 }
    ],
    footerHeight: 0.08
  },
  {
    id: 'postcard_collage',
    name: 'Postcard Photo Collage (3)',
    category: 'collage',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Vertical memory postcard with lead shot, two supporting frames & airmail postmark',
    slots: [
      { x: 0.07, y: 0.11, w: 0.86, h: 0.42 },
      { x: 0.07, y: 0.555, w: 0.41, h: 0.25 },
      { x: 0.52, y: 0.555, w: 0.41, h: 0.25 }
    ],
    footerHeight: 0.15
  },
  {
    id: 'ticket_cinema',
    name: 'Event & Cinema Ticket Stub',
    category: 'classic',
    slotsCount: 3,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Perforated ADMIT ONE vintage ticket strip with serial numbers & 3 memory frames',
    slots: [
      { x: 0.09, y: 0.145, w: 0.82, h: 0.21 },
      { x: 0.09, y: 0.375, w: 0.82, h: 0.21 },
      { x: 0.09, y: 0.605, w: 0.82, h: 0.21 }
    ],
    footerHeight: 0.13
  },
  {
    id: 'boarding_pass',
    name: 'Travel Boarding Pass',
    category: 'classic',
    slotsCount: 2,
    aspectRatio: '3 / 2',
    defaultPrintSize: 'cinema_wide',
    description: 'Airline boarding pass photobooth with flight header, two trip snapshots & stub barcode',
    slots: [
      { x: 0.055, y: 0.23, w: 0.34, h: 0.58 },
      { x: 0.415, y: 0.23, w: 0.34, h: 0.58 }
    ],
    footerHeight: 0.12
  },
  {
    id: 'bookmark_strip',
    name: 'Bookmark 3-Cut Strip',
    category: 'booth',
    slotsCount: 3,
    aspectRatio: '1 / 3',
    defaultPrintSize: 'strip_2x6',
    description: 'Slim 2×6 keepsake bookmark strip with top eyelet hole & literary quote footer',
    slots: [
      { x: 0.08, y: 0.09, w: 0.84, h: 0.25 },
      { x: 0.08, y: 0.36, w: 0.84, h: 0.25 },
      { x: 0.08, y: 0.63, w: 0.84, h: 0.25 }
    ],
    footerHeight: 0.10
  },
  // SIGNATURE POLAROID, RECEIPT TRACKLIST, SCRAPBOOK, GAZETTE, CALENDAR & INSTAGRAM FEED
  {
    id: 'polaroid_staggered',
    name: 'Staggered Polaroid Duo',
    category: 'classic',
    slotsCount: 2,
    aspectRatio: '1 / 1',
    defaultPrintSize: 'square_4x4',
    description: 'Offset twin Polaroid frames with authentic white borders and wide bottom chins',
    slots: [
      { x: 0.055, y: 0.065, w: 0.39, h: 0.49 },
      { x: 0.555, y: 0.315, w: 0.39, h: 0.49 }
    ],
    footerHeight: 0.05
  },
  {
    id: 'polaroid_portrait',
    name: 'Instant Portrait Polaroid',
    category: 'classic',
    slotsCount: 1,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Centered classic vertical Polaroid card with silver-white mat border and dark backdrop',
    slots: [
      { x: 0.145, y: 0.085, w: 0.71, h: 0.69 }
    ],
    footerHeight: 0.14
  },
  {
    id: 'scrapbook_botanical',
    name: 'Botanical Keepsake Scrapbook',
    category: 'collage',
    slotsCount: 2,
    aspectRatio: '1 / 1',
    defaultPrintSize: 'square_4x4',
    description: 'Overlapping tilted Polaroid cards with top folded ribbon, floral envelope & cursive quote',
    slots: [
      { x: 0.275, y: 0.155, w: 0.32, h: 0.355, rotate: -6 },
      { x: 0.545, y: 0.45, w: 0.315, h: 0.35, rotate: 14 }
    ],
    footerHeight: 0.06
  },
  {
    id: 'strip_3_taped',
    name: 'Taped Linen 3-Cut Strip',
    category: 'booth',
    slotsCount: 3,
    aspectRatio: '9 / 16',
    defaultPrintSize: 'ig_story',
    description: 'White 3-cut photostrip pinned onto textured kraft linen with translucent masking tape',
    slots: [
      { x: 0.275, y: 0.08, w: 0.45, h: 0.255 },
      { x: 0.275, y: 0.355, w: 0.45, h: 0.255 },
      { x: 0.275, y: 0.63, w: 0.45, h: 0.255 }
    ],
    footerHeight: 0.05
  },
  {
    id: 'receipt_track_2',
    name: 'Tracklist Receipt Booth',
    category: 'booth',
    slotsCount: 2,
    aspectRatio: '1 / 3',
    defaultPrintSize: 'strip_2x6',
    description: 'Thermal receipt strip with tracklist timestamps top, 2 photo cuts & scannable QR footer',
    slots: [
      { x: 0.09, y: 0.275, w: 0.82, h: 0.24 },
      { x: 0.09, y: 0.53, w: 0.82, h: 0.24 }
    ],
    footerHeight: 0.20
  },
  {
    id: 'newspaper_gazette',
    name: 'The Celebration Gazette',
    category: 'editorial',
    slotsCount: 2,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Crisp ivory broadsheet newspaper with blackletter masthead, crossword puzzle & milestone stats',
    slots: [
      { x: 0.07, y: 0.195, w: 0.86, h: 0.405 },
      { x: 0.07, y: 0.625, w: 0.37, h: 0.305 }
    ],
    footerHeight: 0.05
  },
  {
    id: 'editorial_calendar',
    name: 'Monthly Calendar & Keepsake',
    category: 'editorial',
    slotsCount: 1,
    aspectRatio: '2 / 3',
    defaultPrintSize: 'photo_4x6',
    description: 'Editorial portrait keepsake paired with a live local-time monthly calendar & schedule footer',
    slots: [
      { x: 0.07, y: 0.135, w: 0.86, h: 0.435 }
    ],
    footerHeight: 0.05
  },
  {
    id: 'ig_feed_frame',
    name: 'Instagram Feed Card',
    category: 'social',
    slotsCount: 1,
    aspectRatio: '4 / 5',
    defaultPrintSize: 'ig_feed',
    description: 'Classic 4:5 Instagram post card with profile header, likes, hashtags & bottom app nav',
    slots: [
      { x: 0.055, y: 0.165, w: 0.89, h: 0.555 }
    ],
    footerHeight: 0.08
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

export const NEWSPAPER_COPY = {
  front: {
    captionMain: 'Fig. 1 — Headline Print Captured at POSE. Digital Studio.',
    captionClippings: 'Fig. 2–3 — Same-Session Archival Booth Clippings • 300 DPI.',
    boxScriptTitle: 'Free Studio',
    boxBody: 'Zero account sign-up or cloud server upload needed. Shoot timed webcam bursts or load portraits privately on-device.',
    rollIntro: 'Featured Optics — Classic twin-lens & 35mm film rolls inside POSE.:',
    filmBullet: 'BULLETIN: 65+ PRESETS',
    filmBody: 'MANILA — Grade portraits with Classic M, INS P, TOY F, ROL 3.5, 4008N, Digicam CCD, halation bloom & 90s color science rendered live across single cuts or full multi-frame broadsheets.',
    footerTitle: 'POSE. STUDIO EDITIONS',
    footerCol1: 'MANILA — POSE. Digital Self-Photo Studio brings tactile 4-cut booths, Manila broadsheets, thermal receipts, and archival travel postcards into one private workspace with live Canva-style snap guides, adjustable corner rounding, and precision frame crop controls built directly into your browser.',
    footerCol2Title: 'IN TODAY\'S EDITION:',
    footerCol2: '• 65+ Old Roll film & light-leak looks (Classic M, INS P, TOY F, 4008N, Digicam & VHS).  • Custom mastheads, ribbons, frames & curated studio stickers with keyboard Delete & snap.  • Print-ready 300 DPI lossless PNG, crisp JPG, instant PDF & full-bleed physical prints anytime.',
    footerFigCaption: 'Fig. 4 — Archival Reel Camera',
  },
  classic: {
    captionHero: 'Fig. 1 — Self-Portrait Plate • Manila Old Press Edition.',
    storyP1: 'MANILA — POSE. Studio turns every browser into a tactile digital self-photo booth engineered around complete privacy. Capture timed countdown webcam bursts or import favorite studio portraits with zero server uploads, accounts, or watermarks.',
    storyP2: 'Color-grade each portrait individually or apply authentic Classic M, INS P, TOY F, ROL 3.5, 4008N, Digicam CCD, and warm 90s Old Roll film palettes uniformly across your entire broadsheet with subtle archival halide grain.',
    storyP3: 'Refine every composition smoothly using live Canva-style alignment guides, custom aspect ratios, rounded inner corners, adjustable gutter spacing, and expressive studio stickers that snap cleanly into place.',
    storySubhead: 'PRINT DESK BRIEF • ZERO SIGN-IN REQUIRED',
    storyP4: 'Every optical filter, exposure curve, custom caption, crop adjustment, and multi-layer sticker renders strictly inside your own device at crisp 300 DPI studio resolution—ensuring treasured moments look razor sharp on screen and at the print shop.',
    storyP5: 'Switch effortlessly between portrait, strip, square, and postcard aspect presets without losing layout alignment, undo or redo multi-step tweaks freely, and lock in nostalgic newsprint toning with one click before exporting to paper.',
    storyP6: 'Keep your favorite press templates pinned at the top of the gallery, toggle live date stamps or custom studio watermarks anytime, and save studio-grade keepsakes in seconds without leaving your browser.',
    camerasBody: 'From authentic 35mm halide grain and direct Digicam flash to VHS scanlines and Manila broadsheets, POSE. Studio puts analog optical craft right in your hands.',
    camerasSubhead: 'ANALOG OPTICS ARCHIVE',
    camerasCaption: 'CLASSIC M • INS P • TOY F • 90S • VHS',
    hotlineTitle: 'POSE. DESK',
    hotlineCode: '100% PRIVATE',
    hotlineSub: 'Client-Side • Zero Cloud Tracking',
    hotlineBody: 'Every portrait, film preset roll, crop adjustment, and sticker layer renders locally right inside your own device—no cloud servers, mandatory accounts, or hidden tracking cookies, standing ready anytime at full 300 DPI print clarity.',
    hotlineBody2: 'Start a timed solo booth session or import full-resolution photos straight from your roll; edit captions, apply archival grain, and print cleanly from any tab.',
    rightFooterTitle: 'INSIDE THIS STUDIO ISSUE',
    rightFooterBody: 'Switch seamlessly between Manila Press, Wanted Poster, Thermal Receipt, Airmail Postcard, Editorial Cover & 4-cut strip templates—each automatically matched to its authentic print aspect ratio so frames stay aligned.',
    rightFooterBody2: 'Pin favorite templates, drag-reorder cuts between frames, step back through Undo/Redo history, and preview subtle film halation and sepia toning before committing your session to print.',
    rightFooterBody3: 'Export lossless PNG, high-quality JPG, multi-cut PDF sheets, or send straight to a desktop printer in one click with true borderless margins and sharp blackletter typography.',
    rightFooterBody4: 'Decorate broadsheets and photostrips with handpicked stamps, ribbons, and doodles that snap along smart guides and erase cleanly with a single press of the Delete key.',
    bottomFolio: `MANILA OLD PRESS • ARCHIVE ${new Date().getFullYear()} • 300 DPI`,
  },
};

// Deterministic dry-brush grunge border specks for Wanted Poster frame (shared 1:1 by SVG preview & Canvas2D export)
export const WANTED_GRUNGE_SPECKS = (() => {
  const specks = [];
  let s = 42197;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  ['top', 'bottom', 'left', 'right'].forEach((side) => {
    for (let i = 0; i < 42; i++) {
      specks.push({
        side,
        t: rnd(),
        off: (rnd() - 0.35) * 0.036,
        len: 0.015 + rnd() * 0.065,
        thick: 0.008 + rnd() * 0.024,
        alpha: 0.45 + rnd() * 0.52,
      });
    }
  });
  return specks;
})();

// Maximum practical outer sheet corner radius (at 360px reference width) so strips & cards never become circular
export const MAX_SHEET_BORDER_RADIUS = 18;

/**
 * Scales and safely clamps outer layout corner radius against the composition's shortest edge.
 */
export function getEffectiveSheetRadius(rawRadius, width, height) {
  const numeric = Math.max(0, Math.min(MAX_SHEET_BORDER_RADIUS, Number(rawRadius) || 0));
  if (numeric === 0 || !width || !height) return 0;
  const scaled = (numeric / 360) * width;
  const maxSafeByShape = Math.min(width, height) * 0.1;
  return Math.min(scaled, maxSafeByShape);
}

/**
 * Formats the browser's current local date & time (never UTC) for template stamps and export filenames.
 */
export function getLocalDateParts(date = new Date()) {
  const year = String(date.getFullYear());
  const monthIndex = date.getMonth();
  const month = String(monthIndex + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const monthShort = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][monthIndex];
  return {
    year,
    yy: year.slice(-2),
    month,
    day,
    monthShort,
    dotted: `${year}.${month}.${day}`,
    isoLocal: `${year}-${month}-${day}`,
    quartz: `'${year.slice(-2)} ${month} ${day}`,
  };
}

/**
 * Generates a live Sunday-start 7-column calendar matrix for the browser's current local month.
 */
export function getCalendarGridData(date = new Date()) {
  const year = date.getFullYear();
  const monthIndex = date.getMonth();
  const todayDate = date.getDate();
  const monthNames = [
    'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
    'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
  ];
  const weekdayHeaders = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, isToday: d === todayDate });
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }

  return {
    year: String(year),
    monthName: monthNames[monthIndex],
    weekdayHeaders,
    cells,
  };
}

// Deterministic 9x9 QR matrix for receipt_tracklist footer (shared by Preview, Editor & 300 DPI Export)
export const RECEIPT_QR_MATRIX = [
  [1, 1, 1, 0, 1, 0, 1, 1, 1],
  [1, 0, 1, 0, 0, 1, 1, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 1, 1],
  [0, 0, 0, 1, 0, 1, 0, 0, 0],
  [1, 0, 1, 1, 1, 0, 1, 0, 1],
  [0, 1, 0, 0, 1, 1, 0, 1, 0],
  [1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 0, 1, 0, 1, 0],
  [1, 1, 1, 0, 1, 1, 1, 0, 1],
];

// Deterministic 6x6 mini crossword layout for Celebration Gazette spread
export const GAZETTE_CROSSWORD_CELLS = [
  ['L', 'O', 'V', 'E', '#', '1'],
  ['I', '#', 'O', '#', 'U', 'S'],
  ['F', 'I', 'W', 'S', '#', 'A'],
  ['E', '#', 'S', 'T', 'A', 'Y'],
  ['#', 'P', 'O', 'S', 'E', '#'],
  ['Y', 'O', 'U', '#', '2', '6'],
];

/**
 * Computes outer Polaroid card bounds around a photo slot for polaroid_card and botanical frames.
 */
export function getPolaroidMatBox(slot, compact = false) {
  const padX = compact ? 0.022 : 0.032;
  const padTop = compact ? 0.024 : 0.034;
  const padBottom = compact ? 0.085 : 0.135;
  return {
    x: slot.x - padX,
    y: slot.y - padTop,
    w: slot.w + padX * 2,
    h: slot.h + padTop + padBottom,
    rotate: slot.rotate || 0,
  };
}
