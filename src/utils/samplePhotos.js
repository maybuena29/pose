/**
 * POSE. Client-Side Sample Photo Generator
 * Generates aesthetic minimalist studio portraits using clean SVG gradients & silhouettes
 * so users can preview filters, layouts, and print setups immediately before uploading.
 */

export function generateSamplePhotos() {
  const samples = [
    {
      id: 'sample_1',
      name: 'Studio Portrait I',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23EBE7DF"/><stop offset="100%" stop-color="%23D4B996"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g1)"/><circle cx="300" cy="340" r="140" fill="%23433E37" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%23433E37" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 01</text></svg>`
    },
    {
      id: 'sample_2',
      name: 'Studio Portrait II',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23FDF0F4"/><stop offset="100%" stop-color="%23C58F8B"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g2)"/><circle cx="300" cy="340" r="140" fill="%238D5265" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%238D5265" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 02</text></svg>`
    },
    {
      id: 'sample_3',
      name: 'Studio Portrait III',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g3" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23F0F7F4"/><stop offset="100%" stop-color="%2398A892"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g3)"/><circle cx="300" cy="340" r="140" fill="%232D5A43" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%232D5A43" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 03</text></svg>`
    },
    {
      id: 'sample_4',
      name: 'Studio Portrait IV',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g4" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23FFF8E7"/><stop offset="100%" stop-color="%23C87D65"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g4)"/><circle cx="300" cy="340" r="140" fill="%23433E37" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%23433E37" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 04</text></svg>`
    },
    {
      id: 'sample_5',
      name: 'Studio Portrait V',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g5" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23F3E8FF"/><stop offset="100%" stop-color="%23A855F7"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g5)"/><circle cx="300" cy="340" r="140" fill="%236B21A8" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%236B21A8" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 05</text></svg>`
    },
    {
      id: 'sample_6',
      name: 'Studio Portrait VI',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g6" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23FEF3C7"/><stop offset="100%" stop-color="%23F59E0B"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g6)"/><circle cx="300" cy="340" r="140" fill="%2392400E" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%2392400E" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 06</text></svg>`
    },
    {
      id: 'sample_7',
      name: 'Studio Portrait VII',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g7" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23E0F2FE"/><stop offset="100%" stop-color="%230284C7"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g7)"/><circle cx="300" cy="340" r="140" fill="%23075985" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%23075985" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 07</text></svg>`
    },
    {
      id: 'sample_8',
      name: 'Studio Portrait VIII',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g8" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23FFE4E6"/><stop offset="100%" stop-color="%23E11D48"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g8)"/><circle cx="300" cy="340" r="140" fill="%239F1239" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%239F1239" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 08</text></svg>`
    },
    {
      id: 'sample_9',
      name: 'Studio Portrait IX',
      presetId: 'original',
      adjustments: { panX: 0, panY: 0, zoom: 1 },
      url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800"><defs><linearGradient id="g9" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%23F4F4F5"/><stop offset="100%" stop-color="%2352525B"/></linearGradient></defs><rect width="600" height="800" fill="url(%23g9)"/><circle cx="300" cy="340" r="140" fill="%2318181B" opacity="0.85"/><ellipse cx="300" cy="620" rx="220" ry="180" fill="%2318181B" opacity="0.85"/><text x="300" y="750" font-family="serif" font-size="28" fill="%23FFFFFF" text-anchor="middle" letter-spacing="4">POSE. SAMPLE 09</text></svg>`
    }
  ];
  return samples;
}
