/**
 * POSE. Photo Booth Background Patterns, Abstract Gradients & Overlapping Frame Designs
 * Pure SVG data URIs & CSS gradients for 100% client-side 300 DPI rendering
 */

function svgDataUrl(svgString) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
}

export const BACKGROUND_CATEGORIES = [
  { id: 'all', label: 'All Designs' },
  { id: 'overlapping', label: 'Overlapping Frames' },
  { id: 'vintage', label: 'Vintage & Film' },
  { id: 'wacky', label: 'Wacky & Funny' },
  { id: 'cute', label: 'Cute & Pastel' },
  { id: 'minimalist', label: 'Minimalist & Modern' },
  { id: 'aura', label: 'Aura & Gradients' },
  { id: 'retro', label: 'Checkerboard & Retro' },
  { id: 'textures', label: 'Textures & Paper' },
];

export const BACKGROUND_PATTERNS = [
  // 1. Overlapping Frame Designs (Visually overlaps the photo slots!)
  {
    id: 'overlap_washi',
    name: 'Washi Tape Corners',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'washi_tape',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#FAF8F5"/>
        <circle cx="30" cy="30" r="1.5" fill="#E8E2D8"/>
      </svg>
    `),
    textColor: '#2E2B27',
    frameColor: '#FFFFFF',
    preview: '#FAF8F5',
    description: 'Pastel washi tape strips holding each photo corner'
  },
  {
    id: 'overlap_bear',
    name: 'Kawaii Peeking Bear',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'peeking_bear',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#FFF9F2"/>
        <circle cx="20" cy="20" r="3" fill="#FFE5D0"/>
        <circle cx="60" cy="60" r="3" fill="#FFE5D0"/>
      </svg>
    `),
    textColor: '#4A3323',
    frameColor: '#FFFFFF',
    preview: '#FFF9F2',
    description: 'Cute teddy bear paws and ears peeking over photo frames'
  },
  {
    id: 'overlap_sparkle_y2k',
    name: 'Y2K Starburst Overlap',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'sparkle_stars',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#141118"/>
        <circle cx="20" cy="40" r="1.5" fill="#FF8EC7"/>
        <circle cx="60" cy="20" r="1.5" fill="#8CE8FF"/>
      </svg>
    `),
    textColor: '#FFDF78',
    frameColor: '#201C26',
    preview: '#141118',
    description: 'Chrome 4-point glitter stars shining over slot corners'
  },
  {
    id: 'overlap_hearts',
    name: 'Doodle Marker Hearts',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'doodle_hearts',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#FFF5F7"/>
        <path d="M15 15 Q 18 10, 22 15 Q 26 20, 15 28 Q 4 20, 8 15 Q 12 10, 15 15 Z" fill="#FFB6C1" opacity="0.3"/>
      </svg>
    `),
    textColor: '#8D3C52',
    frameColor: '#FFFFFF',
    preview: '#FFF5F7',
    description: 'Hand-drawn marker hearts and smileys crossing photo borders'
  },
  {
    id: 'overlap_pushpin',
    name: 'Corkboard & Pushpins',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'pushpins',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#E2C9A5"/>
        <filter id="cork"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.8  0 0 0 0 0.7  0 0 0 0 0.5  0 0 0 0.25 0"/></filter>
        <rect width="100" height="100" filter="url(#cork)"/>
      </svg>
    `),
    textColor: '#3A2718',
    frameColor: '#FFFFFF',
    preview: '#E2C9A5',
    description: 'Realistic colorful 3D pushpins holding the photos'
  },

  // 2. Wacky & Funny Backgrounds
  {
    id: 'wacky_eyes',
    name: 'Funny Googly Eyes',
    category: 'wacky',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90">
        <rect width="90" height="90" fill="#E5F9E0"/>
        <!-- Eye pair 1 -->
        <circle cx="25" cy="25" r="10" fill="#FFFFFF" stroke="#141413" stroke-width="2"/>
        <circle cx="28" cy="26" r="4.5" fill="#141413"/>
        <circle cx="43" cy="24" r="9" fill="#FFFFFF" stroke="#141413" stroke-width="2"/>
        <circle cx="45" cy="22" r="4" fill="#141413"/>
        <!-- Eye pair 2 (derpy) -->
        <circle cx="70" cy="70" r="8" fill="#FFFFFF" stroke="#141413" stroke-width="2"/>
        <circle cx="68" cy="72" r="3.5" fill="#141413"/>
        <circle cx="84" cy="68" r="7" fill="#FFFFFF" stroke="#141413" stroke-width="2"/>
        <circle cx="86" cy="66" r="3" fill="#141413"/>
      </svg>
    `),
    textColor: '#1A3815',
    frameColor: '#FFFFFF',
    preview: '#E5F9E0',
    description: 'Derpy cartoon eyes glancing in funny directions'
  },
  {
    id: 'wacky_comic',
    name: 'Pop-Art Comic Halftone',
    category: 'wacky',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#FFF056"/>
        <circle cx="15" cy="15" r="5" fill="#FF3860"/>
        <circle cx="45" cy="15" r="5" fill="#FF3860"/>
        <circle cx="30" cy="30" r="5" fill="#FF3860"/>
        <circle cx="15" cy="45" r="5" fill="#FF3860"/>
        <circle cx="45" cy="45" r="5" fill="#FF3860"/>
        <path d="M0 0 L10 10 M50 50 L60 60 M0 60 L10 50 M50 10 L60 0" stroke="#00D1B2" stroke-width="2"/>
      </svg>
    `),
    textColor: '#141413',
    frameColor: '#FFFFFF',
    preview: '#FFF056',
    description: 'Classic pop-art halftone dots and comic explosion vibes'
  },
  {
    id: 'wacky_aliens',
    name: 'Alien UFO Invasion',
    category: 'wacky',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#0D1B2A"/>
        <!-- UFO 1 -->
        <ellipse cx="40" cy="30" rx="18" ry="6" fill="#00FFCC"/>
        <circle cx="40" cy="27" r="7" fill="#E0AAFF" opacity="0.8"/>
        <!-- Beams -->
        <polygon points="32,36 48,36 60,65 20,65" fill="#00FFCC" opacity="0.15"/>
        <!-- Stars -->
        <circle cx="85" cy="20" r="1.5" fill="#FFE169"/>
        <circle cx="15" cy="75" r="2" fill="#FFE169"/>
        <circle cx="80" cy="80" r="1.5" fill="#FF9E00"/>
      </svg>
    `),
    textColor: '#00FFCC',
    frameColor: '#1B263B',
    preview: '#0D1B2A',
    description: 'Quirky flying saucers beaming in outer space'
  },
  {
    id: 'wacky_memes',
    name: 'Funny Meme Cats',
    category: 'wacky',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90">
        <rect width="90" height="90" fill="#FFF8E7"/>
        <!-- Cat Face -->
        <circle cx="45" cy="45" r="16" fill="#FFC857"/>
        <polygon points="33,33 37,20 43,30" fill="#FFC857"/>
        <polygon points="57,33 53,20 47,30" fill="#FFC857"/>
        <!-- Face Details -->
        <ellipse cx="40" cy="43" rx="2" ry="3" fill="#141413"/>
        <ellipse cx="50" cy="43" rx="2" ry="3" fill="#141413"/>
        <path d="M43 48 Q 45 50, 47 48" stroke="#141413" stroke-width="1.5" fill="none"/>
        <line x1="32" y1="46" x2="25" y2="45" stroke="#141413" stroke-width="1.5"/>
        <line x1="58" y1="46" x2="65" y2="45" stroke="#141413" stroke-width="1.5"/>
      </svg>
    `),
    textColor: '#593808',
    frameColor: '#FFFFFF',
    preview: '#FFF8E7',
    description: 'Adorable wacky meme cat doodle faces'
  },
  {
    id: 'wacky_memphis',
    name: '90s MTV Squiggles',
    category: 'wacky',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#FCEADE"/>
        <!-- Zig zag -->
        <path d="M10 20 L 18 10 L 26 20 L 34 10 L 42 20" stroke="#FF5A5F" stroke-width="3" fill="none" stroke-linecap="round"/>
        <!-- Squiggle -->
        <path d="M45 60 Q 55 50, 65 60 T 75 60" stroke="#00A896" stroke-width="3.5" fill="none" stroke-linecap="round"/>
        <!-- Triangle -->
        <polygon points="65,15 75,32 55,32" fill="#F2CC8F" stroke="#141413" stroke-width="1.5"/>
        <circle cx="20" cy="65" r="4" fill="#3D5A80"/>
      </svg>
    `),
    textColor: '#293241',
    frameColor: '#FFFFFF',
    preview: '#FCEADE',
    description: 'Nostalgic 1990s Memphis design zigzags and shapes'
  },

  // 3. Cute & Pastel Backgrounds
  {
    id: 'cute_strawberries',
    name: 'Strawberry Shortcake',
    category: 'cute',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70">
        <rect width="70" height="70" fill="#FFF0F3"/>
        <!-- Strawberry 1 -->
        <path d="M25 20 Q 35 15, 45 20 Q 50 35, 35 50 Q 20 35, 25 20 Z" fill="#FF5376"/>
        <polygon points="30,16 35,12 40,16 35,18" fill="#48C774"/>
        <!-- Seeds -->
        <circle cx="31" cy="27" r="1" fill="#FFE5EC"/>
        <circle cx="39" cy="27" r="1" fill="#FFE5EC"/>
        <circle cx="35" cy="35" r="1" fill="#FFE5EC"/>
        <circle cx="35" cy="43" r="1" fill="#FFE5EC"/>
        <!-- Mini heart -->
        <path d="M55 55 Q 57 52, 60 55 Q 63 58, 55 64 Q 47 58, 50 55 Q 53 52, 55 55 Z" fill="#FFA8BA"/>
      </svg>
    `),
    textColor: '#8D2B44',
    frameColor: '#FFFFFF',
    preview: '#FFF0F3',
    description: 'Sweet pastel strawberries and tiny hearts'
  },
  {
    id: 'cute_teddy',
    name: 'Teddy Bear & Paws',
    category: 'cute',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#FAF3E0"/>
        <!-- Bear Head -->
        <circle cx="40" cy="42" r="14" fill="#C9A66B"/>
        <circle cx="28" cy="30" r="5" fill="#C9A66B"/>
        <circle cx="28" cy="30" r="2.5" fill="#E8D1A7"/>
        <circle cx="52" cy="30" r="5" fill="#C9A66B"/>
        <circle cx="52" cy="30" r="2.5" fill="#E8D1A7"/>
        <!-- Snout -->
        <ellipse cx="40" cy="46" rx="6" ry="4" fill="#FAF0D7"/>
        <circle cx="40" cy="44" r="2" fill="#503723"/>
        <circle cx="35" cy="40" r="1.5" fill="#503723"/>
        <circle cx="45" cy="40" r="1.5" fill="#503723"/>
        <!-- Paws -->
        <circle cx="15" cy="70" r="3" fill="#D8BE93"/>
        <circle cx="70" cy="15" r="3" fill="#D8BE93"/>
      </svg>
    `),
    textColor: '#543D28',
    frameColor: '#FFFFFF',
    preview: '#FAF3E0',
    description: 'Fluffy warm teddy bears and tiny paws'
  },
  {
    id: 'cute_coquette',
    name: 'Coquette Cherry Bows',
    category: 'cute',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#FFF5F7"/>
        <!-- Bow Tie -->
        <polygon points="40,25 25,18 27,32" fill="#FF8FAB"/>
        <polygon points="40,25 55,18 53,32" fill="#FF8FAB"/>
        <circle cx="40" cy="25" r="3" fill="#FB6F92"/>
        <path d="M38 27 Q 34 38, 30 42" stroke="#FB6F92" stroke-width="2" fill="none"/>
        <path d="M42 27 Q 46 38, 50 42" stroke="#FB6F92" stroke-width="2" fill="none"/>
        <!-- Cherries -->
        <circle cx="65" cy="65" r="4.5" fill="#D90429"/>
        <circle cx="73" cy="63" r="4.5" fill="#D90429"/>
        <path d="M65 61 Q 68 53, 70 50 M 73 59 Q 71 53, 70 50" stroke="#38B000" stroke-width="1.5" fill="none"/>
      </svg>
    `),
    textColor: '#801830',
    frameColor: '#FFFFFF',
    preview: '#FFF5F7',
    description: 'Aesthetic pink ribbon bows and twin cherries'
  },
  {
    id: 'cute_daisies',
    name: 'Sunny Daisy Meadow',
    category: 'cute',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="70" height="70" viewBox="0 0 70 70">
        <rect width="70" height="70" fill="#E8F4F8"/>
        <!-- Daisy -->
        <circle cx="35" cy="35" r="10" fill="#FFFFFF"/>
        <circle cx="35" cy="22" r="5" fill="#FFFFFF"/>
        <circle cx="35" cy="48" r="5" fill="#FFFFFF"/>
        <circle cx="22" cy="35" r="5" fill="#FFFFFF"/>
        <circle cx="48" cy="35" r="5" fill="#FFFFFF"/>
        <circle cx="35" cy="35" r="5" fill="#FFD166"/>
      </svg>
    `),
    textColor: '#1E4A5C',
    frameColor: '#FFFFFF',
    preview: '#E8F4F8',
    description: 'Happy mini white daisy flowers on baby sky blue'
  },

  // 4. Minimalist & Modern Backgrounds
  {
    id: 'modern_bauhaus',
    name: 'Bauhaus Modernist',
    category: 'minimalist',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#F8F7F4"/>
        <circle cx="30" cy="30" r="16" fill="#1D3557"/>
        <path d="M80 20 H 110 V 50 H 80 Z" fill="#E63946"/>
        <path d="M20 80 Q 20 60, 40 60 Q 60 60, 60 80 Z" fill="#E9C46A"/>
        <line x1="70" y1="90" x2="110" y2="90" stroke="#141413" stroke-width="3"/>
      </svg>
    `),
    textColor: '#141413',
    frameColor: '#FFFFFF',
    preview: '#F8F7F4',
    description: 'Curated abstract primary geometric shapes on gallery white'
  },
  {
    id: 'modern_concrete',
    name: 'Brutalist Concrete',
    category: 'minimalist',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#E5E4E2"/>
        <filter id="conc"><feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.16 0"/></filter>
        <rect width="100" height="100" filter="url(#conc)"/>
      </svg>
    `),
    textColor: '#1F2022',
    frameColor: '#FFFFFF',
    preview: '#E5E4E2',
    description: 'Clean architectural stone concrete texture with subtle mineral grain'
  },
  {
    id: 'modern_drafting',
    name: 'Architectural Grid',
    category: 'minimalist',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">
        <rect width="24" height="24" fill="#FDFCFA"/>
        <line x1="0" y1="24" x2="24" y2="24" stroke="#E5DFD5" stroke-width="0.8"/>
        <line x1="24" y1="0" x2="24" y2="24" stroke="#E5DFD5" stroke-width="0.8"/>
      </svg>
    `),
    textColor: '#24211D',
    frameColor: '#FFFFFF',
    preview: '#FDFCFA',
    description: 'Crisp precision millimeter drafting grid'
  },
  {
    id: 'modern_linen',
    name: 'Warm Raw Linen',
    category: 'minimalist',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#F5F0E6"/>
        <filter id="lin"><feTurbulence type="fractalNoise" baseFrequency="0.4 0.05" numOctaves="2"/><feColorMatrix type="matrix" values="0 0 0 0 0.7  0 0 0 0 0.65  0 0 0 0 0.55  0 0 0 0.15 0"/></filter>
        <rect width="80" height="80" filter="url(#lin)"/>
      </svg>
    `),
    textColor: '#383025',
    frameColor: '#FFFFFF',
    preview: '#F5F0E6',
    description: 'Natural woven organic cream textile fiber'
  },

  // 5. Aura & Gradients
  {
    id: 'aura_sunset',
    name: 'Sunset Aura',
    category: 'aura',
    type: 'gradient',
    css: 'radial-gradient(circle at 50% 30%, #FF9A8B 0%, #FF6A88 45%, #FF99AC 70%, #FEE140 100%)',
    textColor: '#FFFFFF',
    frameColor: '#FFFFFF',
    preview: 'radial-gradient(circle at 50% 30%, #FF9A8B 0%, #FF6A88 50%, #FEE140 100%)',
  },
  {
    id: 'aura_cyber',
    name: 'Y2K Cyber Aura',
    category: 'aura',
    type: 'gradient',
    css: 'radial-gradient(circle at 50% 40%, #00F2FE 0%, #4FACFE 35%, #9B51E0 70%, #E056FD 100%)',
    textColor: '#FFFFFF',
    frameColor: '#FFFFFF',
    preview: 'radial-gradient(circle at 50% 40%, #00F2FE 0%, #9B51E0 60%, #E056FD 100%)',
  },
  {
    id: 'aura_dream',
    name: 'Dreamy Lavender',
    category: 'aura',
    type: 'gradient',
    css: 'radial-gradient(circle at 30% 30%, #E0C3FC 0%, #8EC5FC 100%)',
    textColor: '#332742',
    frameColor: '#FFFFFF',
    preview: 'radial-gradient(circle at 30% 30%, #E0C3FC 0%, #8EC5FC 100%)',
  },
  {
    id: 'aura_peach',
    name: 'Seoul Peach Milk',
    category: 'aura',
    type: 'gradient',
    css: 'radial-gradient(circle at 50% 20%, #FFE6E6 0%, #FFD1D1 50%, #FFEAA7 100%)',
    textColor: '#703A3A',
    frameColor: '#FFFFFF',
    preview: 'radial-gradient(circle at 50% 20%, #FFE6E6 0%, #FFD1D1 50%, #FFEAA7 100%)',
  },
  {
    id: 'liquid_chrome',
    name: 'Liquid Silver Foil',
    category: 'aura',
    type: 'gradient',
    css: 'linear-gradient(135deg, #E0E0E0 0%, #F5F5F5 25%, #CCCCCC 50%, #FFFFFF 75%, #B8B8B8 100%)',
    textColor: '#1A1A1A',
    frameColor: '#FFFFFF',
    preview: 'linear-gradient(135deg, #E0E0E0 0%, #FFFFFF 50%, #B8B8B8 100%)',
  },

  // 6. Checkerboard & Retro
  {
    id: 'checker_black',
    name: 'Retro B&W Checker',
    category: 'retro',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
        <rect width="40" height="40" fill="#F4EFE6"/>
        <rect width="20" height="20" fill="#1C1A17"/>
        <rect x="20" y="20" width="20" height="20" fill="#1C1A17"/>
      </svg>
    `),
    textColor: '#FFFFFF',
    frameColor: '#FFFFFF',
    preview: 'repeating-conic-gradient(#1C1A17 0% 25%, #F4EFE6 0% 50%) 50% / 16px 16px',
  },
  {
    id: 'checker_pink',
    name: 'Pink Baby Checker',
    category: 'retro',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
        <rect width="40" height="40" fill="#FFF0F5"/>
        <rect width="20" height="20" fill="#FFB6C1"/>
        <rect x="20" y="20" width="20" height="20" fill="#FFB6C1"/>
      </svg>
    `),
    textColor: '#8A3B54',
    frameColor: '#FFFFFF',
    preview: 'repeating-conic-gradient(#FFB6C1 0% 25%, #FFF0F5 0% 50%) 50% / 16px 16px',
  },
  {
    id: 'cow_print',
    name: 'Aesthetic Cow Print',
    category: 'retro',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#FDFBF7"/>
        <path d="M20 15 Q 40 5, 45 25 Q 50 40, 30 45 Q 10 50, 12 30 Z" fill="#1C1814"/>
        <path d="M80 60 Q 110 50, 105 80 Q 95 110, 75 100 Q 60 90, 70 70 Z" fill="#1C1814"/>
        <path d="M85 10 Q 100 15, 95 30 Q 90 40, 80 35 Z" fill="#1C1814"/>
        <path d="M10 85 Q 30 80, 25 105 Q 10 115, 5 95 Z" fill="#1C1814"/>
      </svg>
    `),
    textColor: '#1C1814',
    frameColor: '#FFFFFF',
    preview: '#FDFBF7',
  },

  // 7. Paper & Real Textures
  {
    id: 'paper_kraft',
    name: 'Vintage Kraft Paper',
    category: 'textures',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#D7BEA2"/>
        <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 0.8  0 0 0 0 0.7  0 0 0 0 0.6  0 0 0 0.18 0"/></filter>
        <rect width="100" height="100" filter="url(#noise)"/>
      </svg>
    `),
    textColor: '#3D2A1C',
    frameColor: '#FFFFFF',
    preview: '#D7BEA2',
  },
  {
    id: 'paper_crumpled',
    name: 'Crinkled Off-White Paper',
    category: 'textures',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
        <rect width="100" height="100" fill="#F6F3ED"/>
        <filter id="c"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="4" stitchTiles="stitch"/><feDiffuseLighting lighting-color="#ffffff" surfaceScale="2"><feDistantLight azimuth="45" elevation="60"/></feDiffuseLighting><feBlend mode="multiply" in="SourceGraphic"/></filter>
        <rect width="100" height="100" filter="url(#c)" opacity="0.3"/>
      </svg>
    `),
    textColor: '#24201B',
    frameColor: '#FFFFFF',
    preview: '#F6F3ED',
  },

  // 8. Additional Vintage Overlapping Frame Designs
  {
    id: 'overlap_photo_corners',
    name: 'Album Photo Corners',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'photo_corners',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#F2EAD8"/>
        <circle cx="15" cy="15" r="0.8" fill="#C4B59B" opacity="0.4"/>
        <circle cx="45" cy="45" r="0.8" fill="#C4B59B" opacity="0.4"/>
      </svg>
    `),
    textColor: '#2B2218',
    frameColor: '#FFFDF8',
    preview: '#F2EAD8',
    description: 'Classic 1960s black mounting corners overlapping every photo'
  },
  {
    id: 'overlap_masking_tape',
    name: 'Aged Masking Tape',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'masking_tape',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#EBE1CE"/>
        <line x1="0" y1="40" x2="80" y2="40" stroke="#DDD0B8" stroke-width="0.6"/>
      </svg>
    `),
    textColor: '#3D3124',
    frameColor: '#FFFFFF',
    preview: '#EBE1CE',
    description: 'Torn cream masking tape strips across the top of each frame'
  },
  {
    id: 'overlap_wax_seal',
    name: 'Antique Wax Seal',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'wax_seal',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
        <rect width="80" height="80" fill="#F5EFE2"/>
        <rect x="4" y="4" width="72" height="72" fill="none" stroke="#D8CCB4" stroke-width="0.6"/>
      </svg>
    `),
    textColor: '#5B1F1E',
    frameColor: '#FFFDF7',
    preview: '#F5EFE2',
    description: 'Embossed crimson wax seal overlapping bottom-right photo corners'
  },
  {
    id: 'overlap_film_sprockets',
    name: '35mm Negative Overlap',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'film_sprockets',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#1A1715"/>
        <circle cx="30" cy="30" r="1" fill="#3B332D" opacity="0.5"/>
      </svg>
    `),
    textColor: '#E5A95E',
    frameColor: '#24201C',
    preview: '#1A1715',
    description: 'Celluloid 35mm sprocket rails overlapping left & right frame edges'
  },
  {
    id: 'overlap_postmark',
    name: 'Vintage Postmark Stamp',
    category: 'overlapping',
    type: 'svg',
    overlayType: 'stamp_postmark',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="90" height="90" viewBox="0 0 90 90">
        <rect width="90" height="90" fill="#F6F0E4"/>
        <line x1="0" y1="89" x2="90" y2="89" stroke="#C8BEA8" stroke-width="0.8" stroke-dasharray="4 4"/>
      </svg>
    `),
    textColor: '#4A382B',
    frameColor: '#FFFFFF',
    preview: '#F6F0E4',
    description: 'Circular airmail ink postmarks overlapping photo corners'
  },

  // 9. Vintage & Analog Film Backgrounds
  {
    id: 'vintage_sepia_parchment',
    name: 'Sepia Parchment',
    category: 'vintage',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
        <rect width="120" height="120" fill="#E8D8BE"/>
        <circle cx="25" cy="30" r="18" fill="#D4BE9B" opacity="0.3"/>
        <circle cx="90" cy="85" r="24" fill="#C9AE86" opacity="0.25"/>
        <filter id="sp"><feTurbulence type="fractalNoise" baseFrequency="0.5" numOctaves="3"/><feColorMatrix type="matrix" values="0 0 0 0 0.6  0 0 0 0 0.45  0 0 0 0 0.3  0 0 0 0.16 0"/></filter>
        <rect width="120" height="120" filter="url(#sp)"/>
      </svg>
    `),
    textColor: '#422D1A',
    frameColor: '#FFFBF2',
    preview: '#E8D8BE',
  },
  {
    id: 'vintage_newsprint',
    name: '1970s Newsprint',
    category: 'vintage',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
        <rect width="40" height="40" fill="#EAE6DC"/>
        <circle cx="10" cy="10" r="1" fill="#8C877C" opacity="0.25"/>
        <circle cx="30" cy="10" r="1" fill="#8C877C" opacity="0.25"/>
        <circle cx="20" cy="20" r="1" fill="#8C877C" opacity="0.25"/>
        <circle cx="10" cy="30" r="1" fill="#8C877C" opacity="0.25"/>
        <circle cx="30" cy="30" r="1" fill="#8C877C" opacity="0.25"/>
      </svg>
    `),
    textColor: '#1E1D1B',
    frameColor: '#FAF9F5',
    preview: '#EAE6DC',
  },
  {
    id: 'vintage_damask',
    name: 'Victorian Wallpaper',
    category: 'vintage',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" viewBox="0 0 60 60">
        <rect width="60" height="60" fill="#EFE6DD"/>
        <path d="M30 8 C38 18, 42 25, 30 35 C18 25, 22 18, 30 8 Z" fill="#C9B2A6" opacity="0.35"/>
        <path d="M30 35 C38 42, 40 48, 30 54 C20 48, 22 42, 30 35 Z" fill="#C9B2A6" opacity="0.35"/>
        <circle cx="10" cy="30" r="3" fill="#B59B8E" opacity="0.3"/>
        <circle cx="50" cy="30" r="3" fill="#B59B8E" opacity="0.3"/>
      </svg>
    `),
    textColor: '#4A332D',
    frameColor: '#FFFDFB',
    preview: '#EFE6DD',
  },
  {
    id: 'vintage_polaroid_fade',
    name: 'Aged Cream Fade',
    category: 'vintage',
    type: 'gradient',
    css: 'linear-gradient(155deg, #F8F1E3 0%, #EFE2C8 55%, #E4D2B0 100%)',
    textColor: '#4A3C2A',
    frameColor: '#FFFFFF',
    preview: 'linear-gradient(155deg, #F8F1E3 0%, #E4D2B0 100%)',
  },
  {
    id: 'vintage_darkroom',
    name: 'Darkroom Safelight',
    category: 'vintage',
    type: 'gradient',
    css: 'radial-gradient(circle at 50% 25%, #5C1414 0%, #2A0B0B 55%, #120606 100%)',
    textColor: '#F7C9B6',
    frameColor: '#1E1111',
    preview: 'radial-gradient(circle at 50% 25%, #5C1414 0%, #120606 100%)',
  },
  {
    id: 'vintage_houndstooth',
    name: '60s Mod Houndstooth',
    category: 'vintage',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
        <rect width="40" height="40" fill="#F4EFE6"/>
        <path d="M0 0 L20 0 L20 20 L10 20 L0 10 Z" fill="#3B332B" opacity="0.85"/>
        <path d="M20 20 L40 20 L40 40 L30 40 L20 30 Z" fill="#3B332B" opacity="0.85"/>
        <path d="M20 0 L30 10 L20 20 Z" fill="#3B332B" opacity="0.85"/>
        <path d="M0 20 L10 30 L0 40 Z" fill="#3B332B" opacity="0.85"/>
      </svg>
    `),
    textColor: '#241E19',
    frameColor: '#FFFFFF',
    preview: '#F4EFE6',
  },
  {
    id: 'vintage_airmail_ledger',
    name: 'Airmail Postcard',
    category: 'vintage',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="80" height="40" viewBox="0 0 80 40">
        <rect width="80" height="40" fill="#F8F3E8"/>
        <polygon points="0,0 20,0 10,8 -10,8" fill="#B83B3B" opacity="0.7"/>
        <polygon points="40,0 60,0 50,8 30,8" fill="#2B4C7E" opacity="0.7"/>
        <line x1="0" y1="24" x2="80" y2="24" stroke="#D5CBB8" stroke-width="0.6"/>
      </svg>
    `),
    textColor: '#2B3A4A',
    frameColor: '#FFFFFF',
    preview: '#F8F3E8',
  },
  {
    id: 'vintage_gingham_sepia',
    name: '70s Mustard Gingham',
    category: 'vintage',
    type: 'svg',
    url: svgDataUrl(`
      <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
        <rect width="40" height="40" fill="#FBF6EA"/>
        <rect x="0" y="0" width="20" height="40" fill="#D9A84E" opacity="0.22"/>
        <rect x="0" y="0" width="40" height="20" fill="#D9A84E" opacity="0.22"/>
      </svg>
    `),
    textColor: '#5C3D14',
    frameColor: '#FFFFFF',
    preview: '#FBF6EA',
  }
];
