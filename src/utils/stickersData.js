/**
 * POSE. Realistic & Funny Photo Booth Stickers, Props, Headbands & Washi Tape
 * High-definition SVG graphics & meme badges for real-time dragging & 300 DPI printing
 */

function svgDataUrl(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}

export const STICKER_CATEGORIES = [
  { id: 'all', label: 'All Stickers' },
  { id: 'templates', label: 'Template Props' },
  { id: 'postcards', label: 'Postcards & Mail' },
  { id: 'scrapbook', label: 'Scrapbook & Paper' },
  { id: 'floral', label: 'Floral & Botanical' },
  { id: 'coquette', label: 'Coquette & Ribbons' },
  { id: 'editorial', label: 'Film & Retro' },
  { id: 'y2k', label: 'Y2K & Chrome' },
  { id: 'tape', label: 'Tape & Pins' },
  { id: 'seasonal', label: 'Seasonal & Party' },
  { id: 'glasses', label: 'Funny Glasses' },
  { id: 'headbands', label: 'Ears & Hats' },
  { id: 'face', label: 'Face & Props' },
  { id: 'memes', label: 'Memes & Badges' },
  { id: 'emojis', label: 'Emojis' },
];

export const ALL_STICKERS = [
  // 1. Funny Glasses & Eyewear
  {
    id: 'prop_thug_glasses',
    label: 'Thug Life Pixel Shades',
    category: 'glasses',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="40" viewBox="0 0 160 40">
        <!-- Pixel shades -->
        <rect x="0" y="8" width="70" height="24" fill="#000000"/>
        <rect x="90" y="8" width="70" height="24" fill="#000000"/>
        <rect x="70" y="14" width="20" height="8" fill="#000000"/>
        <!-- White pixel glare -->
        <rect x="10" y="10" width="8" height="8" fill="#FFFFFF"/>
        <rect x="18" y="18" width="8" height="8" fill="#FFFFFF"/>
        <rect x="100" y="10" width="8" height="8" fill="#FFFFFF"/>
        <rect x="108" y="18" width="8" height="8" fill="#FFFFFF"/>
      </svg>
    `),
    size: 0.32,
    aspect: 4,
  },
  {
    id: 'prop_heart_glasses',
    label: 'Heart Sunglasses',
    category: 'glasses',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="70" viewBox="0 0 160 70">
        <!-- Bridge -->
        <path d="M 65 30 Q 80 20 95 30" stroke="#FF1493" stroke-width="6" fill="none" stroke-linecap="round"/>
        <!-- Left Heart -->
        <path d="M 40 10 A 18 18 0 0 1 70 30 Q 70 48 40 68 Q 10 48 10 30 A 18 18 0 0 1 40 10 Z" fill="#FF69B4" opacity="0.85" stroke="#FF1493" stroke-width="4"/>
        <path d="M 22 24 A 8 8 0 0 1 34 16" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
        <!-- Right Heart -->
        <path d="M 120 10 A 18 18 0 0 1 150 30 Q 150 48 120 68 Q 90 48 90 30 A 18 18 0 0 1 120 10 Z" fill="#FF69B4" opacity="0.85" stroke="#FF1493" stroke-width="4"/>
        <path d="M 102 24 A 8 8 0 0 1 114 16" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.30,
    aspect: 2.3,
  },
  {
    id: 'prop_star_shades',
    label: 'Gold Star Shades',
    category: 'glasses',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="70" viewBox="0 0 160 70">
        <path d="M 68 35 L 92 35" stroke="#D4AF37" stroke-width="6" stroke-linecap="round"/>
        <!-- Left Star -->
        <polygon points="40,5 49,24 70,27 54,42 58,63 40,53 22,63 26,42 10,27 31,24" fill="#FFD700" stroke="#B8860B" stroke-width="3"/>
        <polygon points="40,12 46,26 60,28 49,38 52,52 40,45 28,52 31,38 20,28 34,26" fill="#FFF275" opacity="0.6"/>
        <!-- Right Star -->
        <polygon points="120,5 129,24 150,27 134,42 138,63 120,53 102,63 106,42 90,27 111,24" fill="#FFD700" stroke="#B8860B" stroke-width="3"/>
        <polygon points="120,12 126,26 140,28 129,38 132,52 120,45 108,52 111,38 100,28 114,26" fill="#FFF275" opacity="0.6"/>
      </svg>
    `),
    size: 0.30,
    aspect: 2.3,
  },
  {
    id: 'prop_hypno_glasses',
    label: 'Hypno Party Glasses',
    category: 'glasses',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="70" viewBox="0 0 160 70">
        <path d="M 65 35 L 95 35" stroke="#111" stroke-width="6"/>
        <!-- Left circle swirl -->
        <circle cx="35" cy="35" r="30" fill="#FFF" stroke="#111" stroke-width="6"/>
        <circle cx="35" cy="35" r="20" fill="none" stroke="#111" stroke-width="4"/>
        <circle cx="35" cy="35" r="10" fill="none" stroke="#111" stroke-width="4"/>
        <circle cx="35" cy="35" r="3" fill="#111"/>
        <!-- Right circle swirl -->
        <circle cx="125" cy="35" r="30" fill="#FFF" stroke="#111" stroke-width="6"/>
        <circle cx="125" cy="35" r="20" fill="none" stroke="#111" stroke-width="4"/>
        <circle cx="125" cy="35" r="10" fill="none" stroke="#111" stroke-width="4"/>
        <circle cx="125" cy="35" r="3" fill="#111"/>
      </svg>
    `),
    size: 0.30,
    aspect: 2.3,
  },

  // 2. Ears, Headbands & Hats
  {
    id: 'prop_cat_ears',
    label: 'Cute Cat Ears',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="80" viewBox="0 0 180 80">
        <!-- Headband arch -->
        <path d="M 15 80 A 80 60 0 0 1 165 80" stroke="#222" stroke-width="6" fill="none" stroke-linecap="round"/>
        <!-- Left Ear -->
        <polygon points="25,60 10,10 65,40" fill="#222" stroke="#111" stroke-width="3"/>
        <polygon points="28,52 18,18 55,38" fill="#FFB6C1"/>
        <!-- Right Ear -->
        <polygon points="155,60 170,10 115,40" fill="#222" stroke="#111" stroke-width="3"/>
        <polygon points="152,52 162,18 125,38" fill="#FFB6C1"/>
      </svg>
    `),
    size: 0.35,
    aspect: 2.25,
  },
  {
    id: 'prop_bunny_ears',
    label: 'Bunny Ears Headband',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="120" viewBox="0 0 180 120">
        <!-- Headband -->
        <path d="M 20 120 A 75 55 0 0 1 160 120" stroke="#FF69B4" stroke-width="7" fill="none" stroke-linecap="round"/>
        <!-- Left Bunny Ear -->
        <path d="M 40 100 C 10 50, 20 5, 50 5 C 75 5, 65 60, 60 100 Z" fill="#FFFFFF" stroke="#FFB6C1" stroke-width="4"/>
        <path d="M 43 90 C 23 50, 30 15, 50 15 C 65 15, 60 55, 55 90 Z" fill="#FFB6C1"/>
        <!-- Right Bunny Ear -->
        <path d="M 140 100 C 170 50, 160 5, 130 5 C 105 5, 115 60, 120 100 Z" fill="#FFFFFF" stroke="#FFB6C1" stroke-width="4"/>
        <path d="M 137 90 C 157 50, 150 15, 130 15 C 115 15, 120 55, 125 90 Z" fill="#FFB6C1"/>
      </svg>
    `),
    size: 0.35,
    aspect: 1.5,
  },
  {
    id: 'prop_frog_headband',
    label: 'Korean Frog Headband',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="90" viewBox="0 0 180 90">
        <!-- Headband green -->
        <path d="M 20 90 A 75 55 0 0 1 160 90" stroke="#4CAF50" stroke-width="8" fill="none" stroke-linecap="round"/>
        <!-- Left Frog Eye -->
        <circle cx="45" cy="40" r="28" fill="#4CAF50"/>
        <circle cx="45" cy="40" r="18" fill="#FFFFFF"/>
        <circle cx="45" cy="40" r="8" fill="#1B5E20"/>
        <circle cx="48" cy="37" r="3" fill="#FFFFFF"/>
        <!-- Right Frog Eye -->
        <circle cx="135" cy="40" r="28" fill="#4CAF50"/>
        <circle cx="135" cy="40" r="18" fill="#FFFFFF"/>
        <circle cx="135" cy="40" r="8" fill="#1B5E20"/>
        <circle cx="138" cy="37" r="3" fill="#FFFFFF"/>
      </svg>
    `),
    size: 0.35,
    aspect: 2,
  },
  {
    id: 'prop_devil_horns',
    label: 'Red Devil Horns',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="80" viewBox="0 0 160 80">
        <path d="M 15 80 A 70 50 0 0 1 145 80" stroke="#222" stroke-width="6" fill="none" stroke-linecap="round"/>
        <!-- Left horn -->
        <path d="M 25 70 C 20 40, 10 20, 5 10 C 25 20, 50 45, 50 70 Z" fill="#D32F2F" stroke="#9A0007" stroke-width="3"/>
        <!-- Right horn -->
        <path d="M 135 70 C 140 40, 150 20, 155 10 C 135 20, 110 45, 110 70 Z" fill="#D32F2F" stroke="#9A0007" stroke-width="3"/>
      </svg>
    `),
    size: 0.32,
    aspect: 2,
  },
  {
    id: 'prop_angel_halo',
    label: 'Angel Golden Halo',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="60" viewBox="0 0 160 60">
        <ellipse cx="80" cy="30" rx="65" ry="18" fill="none" stroke="#FFD700" stroke-width="9" filter="drop-shadow(0 0 8px #FFEA79)"/>
        <ellipse cx="80" cy="30" rx="65" ry="18" fill="none" stroke="#FFF9A6" stroke-width="3"/>
      </svg>
    `),
    size: 0.32,
    aspect: 2.6,
  },
  {
    id: 'prop_party_hat',
    label: 'Party Birthday Hat',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="120" viewBox="0 0 90 120">
        <polygon points="10,110 80,110 45,20" fill="#FF4081" stroke="#C51162" stroke-width="3"/>
        <circle cx="45" cy="15" r="10" fill="#FFD700"/>
        <!-- Polka dots -->
        <circle cx="45" cy="50" r="5" fill="#FFEB3B"/>
        <circle cx="30" cy="80" r="6" fill="#00E676"/>
        <circle cx="60" cy="80" r="6" fill="#00E5FF"/>
      </svg>
    `),
    size: 0.22,
    aspect: 0.75,
  },
  {
    id: 'prop_tiara',
    label: 'Princess Tiara Crown',
    category: 'headbands',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="80" viewBox="0 0 140 80">
        <path d="M 10 75 Q 70 65 130 75 L 125 45 L 105 55 L 70 20 L 35 55 L 15 45 Z" fill="#FFE082" stroke="#FFB300" stroke-width="3"/>
        <!-- Gems -->
        <circle cx="70" cy="35" r="7" fill="#E91E63"/>
        <circle cx="35" cy="55" r="5" fill="#2196F3"/>
        <circle cx="105" cy="55" r="5" fill="#2196F3"/>
      </svg>
    `),
    size: 0.28,
    aspect: 1.75,
  },

  // 3. Face Props & Funny Expressions
  {
    id: 'prop_mustache',
    label: 'Gentleman Mustache',
    category: 'face',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40">
        <path d="M 60 25 C 50 10, 20 0, 5 20 C 20 38, 45 35, 60 25 C 75 35, 100 38, 115 20 C 100 0, 70 10, 60 25 Z" fill="#1C1A18"/>
      </svg>
    `),
    size: 0.25,
    aspect: 3,
  },
  {
    id: 'prop_clown_nose',
    label: 'Red Clown Nose',
    category: 'face',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <circle cx="30" cy="30" r="26" fill="#FF1744" stroke="#D50000" stroke-width="3"/>
        <ellipse cx="22" cy="20" rx="7" ry="5" fill="#FFFFFF" opacity="0.8"/>
      </svg>
    `),
    size: 0.15,
    aspect: 1,
  },
  {
    id: 'prop_blush',
    label: 'Anime Blush Cheeks',
    category: 'face',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="35" viewBox="0 0 140 35">
        <!-- Left blush -->
        <ellipse cx="25" cy="18" rx="20" ry="12" fill="#FF6B8B" opacity="0.5"/>
        <line x1="15" y1="22" x2="25" y2="10" stroke="#FF3366" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="25" y1="24" x2="35" y2="12" stroke="#FF3366" stroke-width="2.5" stroke-linecap="round"/>
        <!-- Right blush -->
        <ellipse cx="115" cy="18" rx="20" ry="12" fill="#FF6B8B" opacity="0.5"/>
        <line x1="105" y1="22" x2="115" y2="10" stroke="#FF3366" stroke-width="2.5" stroke-linecap="round"/>
        <line x1="115" y1="24" x2="125" y2="12" stroke="#FF3366" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.30,
    aspect: 4,
  },
  {
    id: 'prop_tears',
    label: 'Crying Anime Tears',
    category: 'face',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="90" viewBox="0 0 140 90">
        <!-- Left stream -->
        <path d="M 25 5 Q 15 45, 20 85 Q 35 45, 25 5 Z" fill="#00B0FF" opacity="0.85"/>
        <!-- Right stream -->
        <path d="M 115 5 Q 105 45, 110 85 Q 125 45, 115 5 Z" fill="#00B0FF" opacity="0.85"/>
      </svg>
    `),
    size: 0.28,
    aspect: 1.5,
  },
  {
    id: 'prop_bandaid',
    label: 'Nose Band-Aid',
    category: 'face',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="35" viewBox="0 0 80 35">
        <rect x="5" y="5" width="70" height="25" rx="12" fill="#F4C29D" stroke="#D79E78" stroke-width="2"/>
        <rect x="25" y="7" width="30" height="21" rx="4" fill="#E8B28B"/>
        <!-- Red Cross -->
        <rect x="37" y="12" width="6" height="11" fill="#E91E63"/>
        <rect x="34" y="15" width="12" height="5" fill="#E91E63"/>
      </svg>
    `),
    size: 0.20,
    aspect: 2.3,
  },
  {
    id: 'prop_kiss',
    label: 'Red Lipstick Kiss',
    category: 'face',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="70" height="50" viewBox="0 0 70 50">
        <path d="M 10 25 C 20 10, 35 15, 35 22 C 35 15, 50 10, 60 25 C 50 22, 40 28, 35 28 C 30 28, 20 22, 10 25 Z" fill="#D50000"/>
        <path d="M 15 28 C 25 42, 45 42, 55 28 C 45 34, 25 34, 15 28 Z" fill="#C51162"/>
      </svg>
    `),
    size: 0.18,
    aspect: 1.4,
  },

  // 4. Realistic Tape, Paperclips & Pins
  {
    id: 'tape_washi_yellow',
    label: 'Yellow Washi Tape',
    category: 'tape',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="36" viewBox="0 0 120 36">
        <path d="M 3 2 L 117 2 L 115 34 L 5 34 Z" fill="#FFF176" opacity="0.8" stroke="#FBC02D" stroke-width="1"/>
      </svg>
    `),
    size: 0.26,
    aspect: 3.3,
  },
  {
    id: 'tape_washi_pink',
    label: 'Pink Grid Tape',
    category: 'tape',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="36" viewBox="0 0 120 36">
        <rect x="2" y="2" width="116" height="32" fill="#F8BBD0" opacity="0.85"/>
        <line x1="20" y1="2" x2="20" y2="34" stroke="#F06292" stroke-width="1"/>
        <line x1="40" y1="2" x2="40" y2="34" stroke="#F06292" stroke-width="1"/>
        <line x1="60" y1="2" x2="60" y2="34" stroke="#F06292" stroke-width="1"/>
        <line x1="80" y1="2" x2="80" y2="34" stroke="#F06292" stroke-width="1"/>
        <line x1="100" y1="2" x2="100" y2="34" stroke="#F06292" stroke-width="1"/>
        <line x1="2" y1="18" x2="118" y2="18" stroke="#F06292" stroke-width="1"/>
      </svg>
    `),
    size: 0.26,
    aspect: 3.3,
  },
  {
    id: 'tape_pushpin',
    label: 'Red Push Pin',
    category: 'tape',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="50" viewBox="0 0 40 50">
        <line x1="20" y1="25" x2="20" y2="50" stroke="#757575" stroke-width="3" stroke-linecap="round"/>
        <circle cx="20" cy="18" r="14" fill="#E53935" stroke="#B71C1C" stroke-width="2"/>
        <ellipse cx="16" cy="14" rx="4" ry="2.5" fill="#FFFFFF" opacity="0.7"/>
      </svg>
    `),
    size: 0.12,
    aspect: 0.8,
  },
  {
    id: 'tape_paperclip',
    label: 'Silver Paperclip',
    category: 'tape',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="30" height="70" viewBox="0 0 30 70">
        <path d="M 8 20 L 8 55 A 7 7 0 0 0 22 55 L 22 15 A 11 11 0 0 0 0 15 L 0 50 A 15 15 0 0 0 30 50 L 30 25" stroke="#B0BEC5" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.10,
    aspect: 0.45,
  },
  {
    id: 'prop_bow_red',
    label: 'Red Coquette Bow',
    category: 'tape',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="60" viewBox="0 0 90 60">
        <circle cx="45" cy="25" r="7" fill="#B71C1C"/>
        <path d="M 40 25 C 10 5, 5 45, 40 25 Z" fill="#E53935" stroke="#B71C1C" stroke-width="2"/>
        <path d="M 50 25 C 80 5, 85 45, 50 25 Z" fill="#E53935" stroke="#B71C1C" stroke-width="2"/>
        <path d="M 42 28 Q 30 50, 22 58" stroke="#C62828" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M 48 28 Q 60 50, 68 58" stroke="#C62828" stroke-width="5" fill="none" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.22,
    aspect: 1.5,
  },

  // 5. Funny Memes & Studio Badges
  { id: 'badge_slay', text: 'SLAY 💅', label: 'SLAY', type: 'badge', bg: '#FF2A6D', color: '#FFFFFF', category: 'memes' },
  { id: 'badge_main', text: 'MAIN CHARACTER 🌟', label: 'Main Character', type: 'badge', bg: '#141413', color: '#FFD700', category: 'memes' },
  { id: 'badge_nothoughts', text: 'NO THOUGHTS 🧠', label: 'No Thoughts', type: 'badge', bg: '#E0E0E0', color: '#222222', category: 'memes' },
  { id: 'badge_chaos', text: 'CHAOS ENERGY 🌪️', label: 'Chaos Energy', type: 'badge', bg: '#00E676', color: '#000000', category: 'memes' },
  { id: 'badge_clown', text: 'CLOWN CERTIFIED 🤡', label: 'Clown Certified', type: 'badge', bg: '#FF9100', color: '#000000', category: 'memes' },
  { id: 'badge_10out10', text: '10/10 ICONIC', label: '10/10 Iconic', type: 'badge', bg: '#7C4DFF', color: '#FFFFFF', category: 'memes' },
  { id: 'badge_bestie', text: 'BFF FOREVER 👯‍♀️', label: 'BFF Forever', type: 'badge', bg: '#FF80AB', color: '#FFFFFF', category: 'memes' },
  { id: 'badge_unbothered', text: 'HOT & UNBOTHERED', label: 'Unbothered', type: 'badge', bg: '#FF5252', color: '#FFFFFF', category: 'memes' },

  // 6. Y2K & Chrome Accents
  {
    id: 'y2k_chrome_heart',
    label: '3D Chrome Heart',
    category: 'y2k',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70">
        <defs>
          <linearGradient id="ch" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="35%" stop-color="#C0C0C0"/>
            <stop offset="70%" stop-color="#808080"/>
            <stop offset="100%" stop-color="#E8E8E8"/>
          </linearGradient>
        </defs>
        <path d="M 35 15 C 20 -5, 0 10, 0 30 C 0 48, 22 58, 35 68 C 48 58, 70 48, 70 30 C 70 10, 50 -5, 35 15 Z" fill="url(#ch)" stroke="#4A4A4A" stroke-width="2"/>
        <path d="M 18 18 A 8 8 0 0 1 30 14" stroke="#FFFFFF" stroke-width="3" fill="none" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.18,
    aspect: 1,
  },
  {
    id: 'y2k_chrome_star',
    label: '3D Chrome 4-Point Star',
    category: 'y2k',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70">
        <defs>
          <linearGradient id="cs" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="50%" stop-color="#BDBDBD"/>
            <stop offset="100%" stop-color="#616161"/>
          </linearGradient>
        </defs>
        <path d="M 35 0 Q 35 35, 70 35 Q 35 35, 35 70 Q 35 35, 0 35 Q 35 35, 35 0 Z" fill="url(#cs)" stroke="#212121" stroke-width="1.5"/>
      </svg>
    `),
    size: 0.18,
    aspect: 1,
  },
  {
    id: 'y2k_butterfly',
    label: 'Y2K Chrome Butterfly',
    category: 'y2k',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="70" viewBox="0 0 80 70">
        <path d="M 40 35 Q 15 0, 5 25 Q 0 45, 35 40 Q 15 55, 25 65 Q 40 55, 40 45 Z" fill="#D1C4E9" stroke="#7E57C2" stroke-width="2"/>
        <path d="M 40 35 Q 65 0, 75 25 Q 80 45, 45 40 Q 65 55, 55 65 Q 40 55, 40 45 Z" fill="#D1C4E9" stroke="#7E57C2" stroke-width="2"/>
        <line x1="40" y1="20" x2="40" y2="55" stroke="#4527A0" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.20,
    aspect: 1.15,
  },

  // 7. Emojis
  { id: 'stk_heart_sparkle', text: '💖', label: 'Sparkle Heart', type: 'emoji', category: 'emojis' },
  { id: 'stk_sparkle', text: '✨', label: 'Glitter', type: 'emoji', category: 'emojis' },
  { id: 'stk_cherries', text: '🍒', label: 'Cherries', type: 'emoji', category: 'emojis' },
  { id: 'stk_camera', text: '📸', label: 'Camera', type: 'emoji', category: 'emojis' },
  { id: 'stk_peace', text: '✌️', label: 'Peace Sign', type: 'emoji', category: 'emojis' },
  { id: 'stk_cake', text: '🎂', label: 'Cake', type: 'emoji', category: 'emojis' },
  { id: 'stk_clover', text: '🍀', label: 'Clover', type: 'emoji', category: 'emojis' },
  { id: 'stk_cat_paw', text: '🐾', label: 'Cat Paw', type: 'emoji', category: 'emojis' },

  // 8. Film, Camera Labels & Editorial Magazine Stamps
  { id: 'ed_kodak_label', text: 'KODAK 400', label: 'Kodak Label', type: 'badge', category: 'editorial', bg: '#EAB308', color: '#141413' },
  { id: 'ed_vogue_issue', text: 'COVER ISSUE', label: 'Magazine Label', type: 'badge', category: 'editorial', bg: '#0A0A0A', color: '#FFFFFF' },
  { id: 'ed_35mm_frame', text: 'FRAME 24A', label: 'Frame 24A', type: 'badge', category: 'editorial', bg: '#262421', color: '#E6A15C' },
  { id: 'ed_seoul_booth', text: 'SEOUL 4CUT', label: 'Seoul 4-Cut', type: 'badge', category: 'editorial', bg: '#1E3A8A', color: '#FFFFFF' },
  { id: 'ed_hand_note', text: 'you & me ♡', label: 'Handwritten Note', type: 'badge', category: 'editorial', bg: '#FAF9F6', color: '#141413' },
  {
    id: 'ed_postage_stamp',
    label: 'Vintage Air Mail Stamp',
    category: 'editorial',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="70" viewBox="0 0 90 70">
        <rect x="4" y="4" width="82" height="62" fill="#FAF6EE" stroke="#8C3B3B" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="45" cy="35" r="20" fill="none" stroke="#8C3B3B" stroke-width="1.5"/>
        <text x="45" y="33" font-family="monospace" font-size="8" font-weight="bold" fill="#8C3B3B" text-anchor="middle">POSE.</text>
        <text x="45" y="44" font-family="monospace" font-size="6" fill="#8C3B3B" text-anchor="middle">AIR MAIL</text>
      </svg>
    `),
    size: 0.24,
    aspect: 1.3,
  },

  // 9. Flowers & Coquette Ribbons
  {
    id: 'fl_coquette_bow',
    label: 'Coquette Silk Bow',
    category: 'floral',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="70" viewBox="0 0 100 70">
        <path d="M50 32 C25 8, 5 18, 15 38 C22 50, 42 40, 50 35 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="2"/>
        <path d="M50 32 C75 8, 95 18, 85 38 C78 50, 58 40, 50 35 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="2"/>
        <path d="M46 36 L30 64 L42 60 L50 38 Z" fill="#F472B6" stroke="#DB2777" stroke-width="1.5"/>
        <path d="M54 36 L70 64 L58 60 L50 38 Z" fill="#F472B6" stroke="#DB2777" stroke-width="1.5"/>
        <circle cx="50" cy="34" r="6" fill="#EC4899" stroke="#DB2777" stroke-width="2"/>
      </svg>
    `),
    size: 0.24,
    aspect: 1.4,
  },
  {
    id: 'fl_daisy',
    label: 'Pastel Daisy Flower',
    category: 'floral',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <g fill="#FFFFFF" stroke="#E5E7EB" stroke-width="1.5">
          <ellipse cx="40" cy="18" rx="9" ry="15"/>
          <ellipse cx="40" cy="62" rx="9" ry="15"/>
          <ellipse cx="18" cy="40" rx="15" ry="9"/>
          <ellipse cx="62" cy="40" rx="15" ry="9"/>
          <ellipse cx="24" cy="24" rx="12" ry="8" transform="rotate(45 24 24)"/>
          <ellipse cx="56" cy="56" rx="12" ry="8" transform="rotate(45 56 56)"/>
          <ellipse cx="56" cy="24" rx="12" ry="8" transform="rotate(-45 56 24)"/>
          <ellipse cx="24" cy="56" rx="12" ry="8" transform="rotate(-45 24 56)"/>
        </g>
        <circle cx="40" cy="40" r="11" fill="#FACC15" stroke="#CA8A04" stroke-width="1.5"/>
      </svg>
    `),
    size: 0.2,
    aspect: 1,
  },
  { id: 'fl_tulip', text: '🌷', label: 'Spring Tulip', type: 'emoji', category: 'floral' },
  { id: 'fl_sakura', text: '🌸', label: 'Sakura', type: 'emoji', category: 'floral' },

  // 10. Seasonal & Celebration Stickers
  { id: 'sea_xmas_tree', text: '🎄', label: 'Christmas Tree', type: 'emoji', category: 'seasonal' },
  { id: 'sea_snowflake', text: '❄️', label: 'Snowflake', type: 'emoji', category: 'seasonal' },
  { id: 'sea_champagne', text: '🥂', label: 'Champagne', type: 'emoji', category: 'seasonal' },
  { id: 'sea_fireworks', text: '🎆', label: 'Fireworks', type: 'emoji', category: 'seasonal' },
  { id: 'sea_pumpkin', text: '🎃', label: 'Halloween', type: 'emoji', category: 'seasonal' },
  { id: 'sea_party_hat', text: '🥳', label: 'Birthday Vibe', type: 'emoji', category: 'seasonal' },
  { id: 'sea_grad', text: '🎓', label: 'Graduation', type: 'emoji', category: 'seasonal' },
  { id: 'sea_bday_badge', text: 'HAPPY BDAY', label: 'Birthday Tag', type: 'badge', category: 'seasonal', bg: '#F59E0B', color: '#FFFFFF' },
  { id: 'sea_xmas_badge', text: 'DEC 25', label: 'Christmas Tag', type: 'badge', category: 'seasonal', bg: '#166534', color: '#FEF3C7' },
  { id: 'sea_ny_badge', text: 'HAPPY 2027', label: 'New Year Tag', type: 'badge', category: 'seasonal', bg: '#111827', color: '#FDE68A' },

  // 11. POSTCARD & MAIL STICKERS (Crisp Transparent SVG Artwork)
  {
    id: 'pc_stamp_manila',
    label: 'Manila Air Mail Stamp',
    category: 'postcards',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="120" viewBox="0 0 100 120">
        <path d="M8 6 h84 v108 h-84 z" fill="#FAF6EB" stroke="#B83A3A" stroke-width="2" stroke-dasharray="4 3"/>
        <rect x="14" y="14" width="72" height="92" fill="none" stroke="#1E3A5F" stroke-width="1.5"/>
        <circle cx="50" cy="52" r="18" fill="#E6A15C" opacity="0.85"/>
        <path d="M36 62 Q50 42 64 62" fill="none" stroke="#1E3A5F" stroke-width="2"/>
        <text x="50" y="28" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="#B83A3A">AIR MAIL</text>
        <text x="50" y="96" text-anchor="middle" font-family="serif" font-size="9" font-weight="bold" fill="#1E3A5F">MANILA 50¢</text>
      </svg>
    `),
    size: 0.22,
    aspect: 0.83,
  },
  {
    id: 'pc_postmark_circle',
    label: 'Circular Postmark Seal',
    category: 'postcards',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="110" height="110" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r="46" fill="none" stroke="#2D2A26" stroke-width="2.5" opacity="0.82"/>
        <circle cx="55" cy="55" r="34" fill="none" stroke="#2D2A26" stroke-width="1.5" stroke-dasharray="3 2" opacity="0.8"/>
        <text x="55" y="34" text-anchor="middle" font-family="monospace" font-size="9" font-weight="bold" fill="#2D2A26">MANILA POST</text>
        <text x="55" y="59" text-anchor="middle" font-family="monospace" font-size="10" font-weight="bold" fill="#2D2A26">${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][new Date().getMonth()]} ${new Date().getFullYear()}</text>
        <text x="55" y="82" text-anchor="middle" font-family="monospace" font-size="8" font-weight="bold" fill="#2D2A26">PAR AVION</text>
      </svg>
    `),
    size: 0.24,
    aspect: 1,
  },
  {
    id: 'pc_cancel_waves',
    label: 'Postal Cancellation Waves',
    category: 'postcards',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="54" viewBox="0 0 140 54">
        <path d="M6 12 Q24 4 42 12 T78 12 T114 12 T134 12" fill="none" stroke="#1E1D1B" stroke-width="2.5" opacity="0.75"/>
        <path d="M6 26 Q24 18 42 26 T78 26 T114 26 T134 26" fill="none" stroke="#1E1D1B" stroke-width="2.5" opacity="0.75"/>
        <path d="M6 40 Q24 32 42 40 T78 40 T114 40 T134 40" fill="none" stroke="#1E1D1B" stroke-width="2.5" opacity="0.75"/>
      </svg>
    `),
    size: 0.28,
    aspect: 2.6,
  },
  {
    id: 'pc_envelope_wax',
    label: 'Airmail Wax Envelope',
    category: 'postcards',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="84" viewBox="0 0 120 84">
        <rect x="6" y="8" width="108" height="68" rx="4" fill="#FAF4E6" stroke="#3B3228" stroke-width="2"/>
        <path d="M6 10 L60 48 L114 10" fill="none" stroke="#3B3228" stroke-width="2"/>
        <circle cx="60" cy="46" r="10" fill="#9E2A2B" stroke="#78191A" stroke-width="1.5"/>
        <text x="60" y="50" text-anchor="middle" font-family="serif" font-size="9" font-weight="bold" fill="#FCE7E7">P.</text>
      </svg>
    `),
    size: 0.25,
    aspect: 1.42,
  },
  {
    id: 'pc_airmail_ribbon',
    label: 'Airmail Border Strip',
    category: 'postcards',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="22" viewBox="0 0 180 22">
        <rect width="180" height="22" fill="#FAF8F4"/>
        <polygon points="0,0 18,0 10,22 -8,22" fill="#B83A3A"/>
        <polygon points="32,0 50,0 42,22 24,22" fill="#1E3A5F"/>
        <polygon points="64,0 82,0 74,22 56,22" fill="#B83A3A"/>
        <polygon points="96,0 114,0 106,22 88,22" fill="#1E3A5F"/>
        <polygon points="128,0 146,0 138,22 120,22" fill="#B83A3A"/>
        <polygon points="160,0 178,0 170,22 152,22" fill="#1E3A5F"/>
      </svg>
    `),
    size: 0.36,
    aspect: 8.1,
  },

  // 12. SCRAPBOOK & PAPER STICKERS
  {
    id: 'sb_torn_note',
    label: 'Torn Kraft Paper Note',
    category: 'scrapbook',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="130" height="80" viewBox="0 0 130 80">
        <path d="M6 8 L124 6 L118 22 L126 38 L120 56 L124 72 L8 74 L12 52 L5 32 Z" fill="#EFE4CE" stroke="#C7B293" stroke-width="1.5"/>
        <line x1="20" y1="28" x2="108" y2="28" stroke="#D1C2AA" stroke-width="1"/>
        <line x1="20" y1="44" x2="108" y2="44" stroke="#D1C2AA" stroke-width="1"/>
        <line x1="20" y1="60" x2="90" y2="60" stroke="#D1C2AA" stroke-width="1"/>
      </svg>
    `),
    size: 0.28,
    aspect: 1.6,
  },
  {
    id: 'sb_paper_clip',
    label: 'Vintage Brass Paper Clip',
    category: 'scrapbook',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="44" height="100" viewBox="0 0 44 100">
        <path d="M14 26 V74 A10 10 0 0 0 34 74 V20 A14 14 0 0 0 6 20 V68 A6 6 0 0 0 18 68 V28" fill="none" stroke="#8C6D46" stroke-width="3.5" stroke-linecap="round"/>
      </svg>
    `),
    size: 0.12,
    aspect: 0.44,
  },
  {
    id: 'sb_washi_gingham',
    label: 'Gingham Washi Strip',
    category: 'scrapbook',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="36" viewBox="0 0 140 36">
        <rect x="2" y="2" width="136" height="32" fill="#FBE4EB" opacity="0.92"/>
        <path d="M20 2 V34 M40 2 V34 M60 2 V34 M80 2 V34 M100 2 V34 M120 2 V34" stroke="#F49DB8" stroke-width="8" opacity="0.4"/>
        <path d="M2 12 H138 M2 24 H138" stroke="#F49DB8" stroke-width="6" opacity="0.35"/>
      </svg>
    `),
    size: 0.28,
    aspect: 3.88,
  },
  {
    id: 'sb_ticket_stub',
    label: 'Vintage Admit One Ticket',
    category: 'scrapbook',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="68" viewBox="0 0 140 68">
        <path d="M8 8 H132 V24 A8 8 0 0 0 132 44 V60 H8 V44 A8 8 0 0 0 8 24 Z" fill="#F2D7A7" stroke="#6E4726" stroke-width="2"/>
        <rect x="16" y="14" width="108" height="40" fill="none" stroke="#6E4726" stroke-width="1" stroke-dasharray="3 2"/>
        <text x="70" y="34" text-anchor="middle" font-family="monospace" font-size="12" font-weight="bold" fill="#4A2D16">ADMIT ONE</text>
        <text x="70" y="48" text-anchor="middle" font-family="monospace" font-size="8" fill="#6E4726">NO. 04218</text>
      </svg>
    `),
    size: 0.28,
    aspect: 2.05,
  },
  {
    id: 'sb_arrow_doodle',
    label: 'Hand-Drawn Ink Arrow',
    category: 'scrapbook',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="60" viewBox="0 0 100 60">
        <path d="M10 44 Q42 14 84 26" fill="none" stroke="#231F20" stroke-width="3" stroke-linecap="round"/>
        <path d="M72 16 L86 27 L70 36" fill="none" stroke="#231F20" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    `),
    size: 0.2,
    aspect: 1.66,
  },

  // 13. ADDITIONAL FLORAL & BOTANICAL SVG STICKERS
  {
    id: 'fl_botanical_sprig',
    label: 'Pressed Botanical Branch',
    category: 'floral',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="120" viewBox="0 0 90 120">
        <path d="M45 112 Q42 64 48 14" fill="none" stroke="#5A6B48" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="32" cy="78" rx="14" ry="7" transform="rotate(-25 32 78)" fill="#8C9E76"/>
        <ellipse cx="60" cy="66" rx="14" ry="7" transform="rotate(25 60 66)" fill="#7B8E65"/>
        <ellipse cx="31" cy="50" rx="13" ry="6" transform="rotate(-30 31 50)" fill="#9BAE84"/>
        <ellipse cx="59" cy="40" rx="13" ry="6" transform="rotate(28 59 40)" fill="#8C9E76"/>
        <circle cx="48" cy="14" r="6" fill="#E8B4B8"/>
      </svg>
    `),
    size: 0.2,
    aspect: 0.75,
  },
  {
    id: 'fl_dried_rose',
    label: 'Pressed Vintage Rose',
    category: 'floral',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="100" viewBox="0 0 90 100">
        <path d="M45 94 L45 48" stroke="#5C6B4B" stroke-width="3" stroke-linecap="round"/>
        <ellipse cx="34" cy="72" rx="11" ry="5" transform="rotate(-30 34 72)" fill="#6E7F5B"/>
        <circle cx="45" cy="34" r="18" fill="#D87A88"/>
        <path d="M35 34 Q45 20 55 34 Q45 46 35 34 Z" fill="#B55061"/>
        <circle cx="45" cy="34" r="6" fill="#8C3140"/>
      </svg>
    `),
    size: 0.2,
    aspect: 0.9,
  },
  {
    id: 'fl_monarch_moth',
    label: 'Vintage Botanical Moth',
    category: 'floral',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="110" height="80" viewBox="0 0 110 80">
        <path d="M55 38 C32 10, 8 18, 16 42 C22 58, 42 52, 55 44 Z" fill="#C99A5B" stroke="#4A341A" stroke-width="2"/>
        <path d="M55 38 C78 10, 102 18, 94 42 C88 58, 68 52, 55 44 Z" fill="#C99A5B" stroke="#4A341A" stroke-width="2"/>
        <circle cx="32" cy="34" r="5" fill="#4A341A"/>
        <circle cx="78" cy="34" r="5" fill="#4A341A"/>
        <ellipse cx="55" cy="44" rx="4" ry="18" fill="#362411"/>
      </svg>
    `),
    size: 0.22,
    aspect: 1.37,
  },

  // 14. COQUETTE, RIBBONS & PEARLS SVG STICKERS
  {
    id: 'coq_pearl_bow',
    label: 'Satin Bow & Pearl',
    category: 'coquette',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 120 80">
        <path d="M60 36 C32 10, 8 16, 16 40 C24 54, 48 44, 60 38 Z" fill="#FBCFE8" stroke="#DB2777" stroke-width="2"/>
        <path d="M60 36 C88 10, 112 16, 104 40 C96 54, 72 44, 60 38 Z" fill="#FBCFE8" stroke="#DB2777" stroke-width="2"/>
        <path d="M54 40 L36 74 L50 68 L60 42 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.5"/>
        <path d="M66 40 L84 74 L70 68 L60 42 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="1.5"/>
        <circle cx="60" cy="38" r="7" fill="#FFFDF9" stroke="#DB2777" stroke-width="2"/>
      </svg>
    `),
    size: 0.25,
    aspect: 1.5,
  },
  {
    id: 'coq_lace_heart',
    label: 'Lace Scallop Heart',
    category: 'coquette',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="84" viewBox="0 0 90 84">
        <path d="M45 76 C20 56, 6 40, 12 24 C18 10, 36 12, 45 26 C54 12, 72 10, 78 24 C84 40, 70 56, 45 76 Z" fill="#FFE4EE" stroke="#E57FA3" stroke-width="2.5" stroke-dasharray="4 2"/>
        <path d="M45 64 C28 50, 18 38, 22 28 C26 19, 38 20, 45 31 C52 20, 64 19, 68 28 C72 38, 62 50, 45 64 Z" fill="#F9A8D4" opacity="0.7"/>
      </svg>
    `),
    size: 0.2,
    aspect: 1.07,
  },
  {
    id: 'coq_pearl_strand',
    label: 'Pearl Divider Strand',
    category: 'coquette',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="160" height="24" viewBox="0 0 160 24">
        <line x1="8" y1="12" x2="152" y2="12" stroke="#E5D8D0" stroke-width="1.5"/>
        <circle cx="16" cy="12" r="5" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
        <circle cx="34" cy="12" r="6" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
        <circle cx="54" cy="12" r="7" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
        <circle cx="80" cy="12" r="8" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
        <circle cx="106" cy="12" r="7" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
        <circle cx="126" cy="12" r="6" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
        <circle cx="144" cy="12" r="5" fill="#FFFDF9" stroke="#D6C7BE" stroke-width="1"/>
      </svg>
    `),
    size: 0.34,
    aspect: 6.6,
  },

  // 15. Y2K & DIGITAL NOSTALGIA SVG STICKERS
  {
    id: 'y2k_pixel_heart_svg',
    label: 'Y2K Pixel Heart',
    category: 'y2k',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="72" viewBox="0 0 80 72">
        <path d="M16 8 H32 V16 H48 V8 H64 V16 H72 V32 H64 V40 H56 V48 H48 V56 H32 V48 H24 V40 H16 V32 H8 V16 H16 Z" fill="#F472B6" stroke="#18181B" stroke-width="4"/>
        <rect x="20" y="18" width="8" height="8" fill="#FFFFFF"/>
      </svg>
    `),
    size: 0.18,
    aspect: 1.11,
  },
  {
    id: 'y2k_digicam_icon',
    label: 'Mini Silver Digicam',
    category: 'y2k',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="110" height="74" viewBox="0 0 110 74">
        <rect x="6" y="12" width="98" height="56" rx="10" fill="#D4DCE8" stroke="#334155" stroke-width="2.5"/>
        <rect x="20" y="6" width="20" height="6" rx="2" fill="#94A3B8"/>
        <circle cx="62" cy="40" r="18" fill="#1E293B" stroke="#94A3B8" stroke-width="3"/>
        <circle cx="62" cy="40" r="10" fill="#38BDF8" opacity="0.65"/>
        <rect x="16" y="22" width="16" height="8" rx="2" fill="#FEF08A" stroke="#64748B" stroke-width="1"/>
      </svg>
    `),
    size: 0.24,
    aspect: 1.48,
  },
  {
    id: 'retro_35mm_camera',
    label: 'Vintage Rangefinder Camera',
    category: 'editorial',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="80" viewBox="0 0 120 80">
        <rect x="8" y="18" width="104" height="54" rx="5" fill="#292524" stroke="#1C1917" stroke-width="2"/>
        <rect x="8" y="18" width="104" height="16" rx="3" fill="#D6D3D1"/>
        <circle cx="60" cy="48" r="18" fill="#1C1917" stroke="#A8A29E" stroke-width="3"/>
        <circle cx="60" cy="48" r="10" fill="#44403C"/>
        <rect x="20" y="22" width="14" height="8" rx="1" fill="#1C1917"/>
      </svg>
    `),
    size: 0.25,
    aspect: 1.5,
  },

  // 16. REAL TEMPLATE PROPS & EXTRAS (Scrapbook PNGs, Newspaper Etchings, Editorial & Social Props)
  {
    id: 'tpl_sage_ribbon',
    label: 'Chiffon Sage Ribbon',
    category: 'scrapbook',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/scrapbook/ribbon-banner.png',
    size: 0.45,
    aspect: 3.52,
  },
  {
    id: 'tpl_kraft_envelope',
    label: 'Kraft Floral Envelope',
    category: 'floral',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/scrapbook/kraft-envelope.png',
    size: 0.3,
    aspect: 0.87,
  },
  {
    id: 'tpl_blue_thistle',
    label: 'Pressed Blue Thistle',
    category: 'floral',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/scrapbook/blue-thistle.png',
    size: 0.2,
    aspect: 0.66,
  },
  {
    id: 'tpl_rolleiflex_cam',
    label: 'Twin-Lens Film Camera',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/newspaper/rolleiflex-camera.png',
    size: 0.24,
    aspect: 0.79,
  },
  {
    id: 'tpl_cinema_tripod',
    label: 'Cinema Tripod Camera',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/newspaper/cinema-tripod.png',
    size: 0.25,
    aspect: 0.95,
  },
  {
    id: 'tpl_movie_camera',
    label: 'Archival Reel Camera',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/newspaper/movie-camera.png',
    size: 0.26,
    aspect: 1.34,
  },
  {
    id: 'tpl_rotary_phone',
    label: 'Vintage Rotary Phone',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: '/assets/newspaper/rotary-phone.png',
    size: 0.28,
    aspect: 1.62,
  },
  {
    id: 'tpl_torn_pink_scrap',
    label: 'Torn Rose Paper Scrap',
    category: 'scrapbook',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="110" viewBox="0 0 100 110">
        <polygon points="6,4 22,2 38,5 54,1 72,6 92,3 97,18 93,34 98,52 94,70 96,88 92,106 74,103 55,108 36,104 18,107 4,102 8,82 3,62 7,42 2,22" fill="#D79CA0"/>
      </svg>
    `),
    size: 0.22,
    aspect: 0.91,
  },
  {
    id: 'tpl_white_gouache',
    label: 'White Paint Brushstroke',
    category: 'scrapbook',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="180" height="100" viewBox="0 0 180 100">
        <path d="M12 24 L56 14 L112 20 L146 12 L172 24 L160 36 L176 48 L162 60 L174 74 L148 86 L114 80 L76 88 L36 82 L14 88 L22 72 L6 60 L20 46 L8 34 Z" fill="#FAF9F6" stroke="#E5E0D8" stroke-width="1.5"/>
      </svg>
    `),
    size: 0.34,
    aspect: 1.8,
  },
  {
    id: 'tpl_linen_masking_tape',
    label: 'Linen Masking Tape',
    category: 'tape',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="44" viewBox="0 0 140 44">
        <polygon points="4,4 136,2 132,12 138,22 133,32 137,40 4,42 8,30 2,20 7,10" fill="#F4EFE2" fill-opacity="0.88" stroke="#D5CCB8" stroke-width="1.5"/>
      </svg>
    `),
    size: 0.28,
    aspect: 3.18,
  },
  {
    id: 'tpl_sage_craft_tape',
    label: 'Sage Botanical Tape',
    category: 'tape',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="36" viewBox="0 0 120 36">
        <polygon points="4,3 116,4 113,18 117,33 3,32 6,18" fill="#ADC6AD" fill-opacity="0.86" stroke="#8EAD8E" stroke-width="1.5"/>
      </svg>
    `),
    size: 0.24,
    aspect: 3.33,
  },
  {
    id: 'tpl_receipt_qr',
    label: 'Receipt QR Stamp',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90">
        <rect x="2" y="2" width="86" height="86" fill="#FFFFFF" stroke="#161615" stroke-width="2"/>
        <rect x="10" y="10" width="22" height="22" fill="none" stroke="#161615" stroke-width="4"/>
        <rect x="17" y="17" width="8" height="8" fill="#161615"/>
        <rect x="58" y="10" width="22" height="22" fill="none" stroke="#161615" stroke-width="4"/>
        <rect x="65" y="17" width="8" height="8" fill="#161615"/>
        <rect x="10" y="58" width="22" height="22" fill="none" stroke="#161615" stroke-width="4"/>
        <rect x="17" y="65" width="8" height="8" fill="#161615"/>
        <rect x="40" y="12" width="8" height="8" fill="#161615"/>
        <rect x="40" y="28" width="8" height="16" fill="#161615"/>
        <rect x="12" y="40" width="20" height="8" fill="#161615"/>
        <rect x="42" y="50" width="14" height="10" fill="#161615"/>
        <rect x="62" y="42" width="16" height="8" fill="#161615"/>
        <rect x="54" y="66" width="12" height="12" fill="#161615"/>
        <rect x="70" y="58" width="10" height="20" fill="#161615"/>
      </svg>
    `),
    size: 0.2,
    aspect: 1,
  },
  {
    id: 'tpl_crossword_mini',
    label: 'Mini Crossword Clip',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
        <rect x="2" y="2" width="92" height="92" fill="#FAF8F4" stroke="#161513" stroke-width="2"/>
        <g stroke="#161513" stroke-width="1" opacity="0.4">
          <line x1="25" y1="2" x2="25" y2="94"/><line x1="48" y1="2" x2="48" y2="94"/><line x1="71" y1="2" x2="71" y2="94"/>
          <line x1="2" y1="25" x2="94" y2="25"/><line x1="2" y1="48" x2="94" y2="48"/><line x1="2" y1="71" x2="94" y2="71"/>
        </g>
        <rect x="71" y="2" width="23" height="23" fill="#161513"/>
        <rect x="25" y="25" width="23" height="23" fill="#161513"/>
        <rect x="2" y="71" width="23" height="23" fill="#161513"/>
        <text x="13" y="18" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">P</text>
        <text x="36" y="18" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">O</text>
        <text x="59" y="18" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">S</text>
        <text x="59" y="41" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">E</text>
        <text x="59" y="64" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">L</text>
        <text x="59" y="87" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">O</text>
        <text x="82" y="87" text-anchor="middle" font-family="monospace" font-size="13" font-weight="bold" fill="#161513">V</text>
      </svg>
    `),
    size: 0.22,
    aspect: 1,
  },
  {
    id: 'tpl_ig_heart_bar',
    label: 'IG Reaction Bar',
    category: 'y2k',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="130" height="44" viewBox="0 0 130 44">
        <rect x="2" y="2" width="126" height="40" rx="20" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="2"/>
        <path d="M30 31 C22 25, 17 20, 19 15 C21 11, 26 11, 30 16 C34 11, 39 11, 41 15 C43 20, 38 25, 30 31 Z" fill="#EF4444"/>
        <circle cx="64" cy="21" r="9" fill="none" stroke="#111827" stroke-width="2.2"/>
        <path d="M90 13 L109 21 L94 29 L98 22 Z" fill="none" stroke="#111827" stroke-width="2" stroke-linejoin="round"/>
      </svg>
    `),
    size: 0.28,
    aspect: 2.95,
  },
  {
    id: 'tpl_calendar_day_badge',
    label: 'Local Calendar Date Seal',
    category: 'editorial',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="96" viewBox="0 0 90 96">
        <rect x="4" y="10" width="82" height="82" rx="10" fill="#FAF9F5" stroke="#171716" stroke-width="3"/>
        <rect x="4" y="10" width="82" height="24" rx="8" fill="#171716"/>
        <text x="45" y="26" text-anchor="middle" font-family="monospace" font-size="11" font-weight="bold" fill="#FAF9F5">${['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][new Date().getMonth()]}</text>
        <text x="45" y="72" text-anchor="middle" font-family="serif" font-size="34" font-weight="bold" fill="#171716">${String(new Date().getDate()).padStart(2, '0')}</text>
      </svg>
    `),
    size: 0.19,
    aspect: 0.94,
  },
  {
    id: 'tpl_boarding_stub',
    label: 'Boarding Pass Air Stub',
    category: 'postcards',
    fromTemplate: true,
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="140" height="64" viewBox="0 0 140 64">
        <rect x="3" y="3" width="134" height="58" rx="6" fill="#F8FAFC" stroke="#0F2942" stroke-width="2.5"/>
        <line x1="94" y1="4" x2="94" y2="60" stroke="#2563EB" stroke-width="1.5" stroke-dasharray="4 3"/>
        <text x="48" y="24" text-anchor="middle" font-family="monospace" font-size="10" font-weight="bold" fill="#2563EB">BOARDING PASS</text>
        <text x="48" y="45" text-anchor="middle" font-family="monospace" font-size="15" font-weight="bold" fill="#0F2942">MNL ✈ TYO</text>
        <text x="116" y="38" text-anchor="middle" font-family="monospace" font-size="10" font-weight="bold" fill="#0F2942">FIRST</text>
      </svg>
    `),
    size: 0.3,
    aspect: 2.18,
  }
];
