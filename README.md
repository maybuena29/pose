# POSE. — Minimalist Digital Self-Photo Studio

> **"Your moment, your style."**

POSE. is a modern, mobile-first Korean self-photo booth and digital studio web application. Users can take pictures using their device camera or upload existing photos, customize them with aesthetic filters, presets, Korean 4-cut layouts, vintage film frames, stickers, and custom typography, then download or print their finished photos at true 300 DPI high-definition resolution.

---

## ✨ Key Features

- **📱 Mobile-First Native Feel**: Designed from 320px up to 4K desktop screens. Features iOS safe-area support, touch-optimized controls, expandable bottom sheets, and single-hand mobile workflows.
- **📷 Real-Time Camera Studio**:
  - Live viewfinder with front and rear camera switching.
  - Selfie mirror mode toggle.
  - 3s, 5s, and 10s countdown timers with animated visual pulse.
  - **4-Cut Booth Burst Mode**: Automatically takes 4 consecutive shots with timed pauses, recreating the authentic Korean photo booth experience.
  - Flash animation on capture and instant photo reel review.
  - Automatic stream termination on exit to preserve battery and privacy.
- **🖼️ Dynamic Photo Layouts**:
  - **4-Cut Korean Strip** (Iconic 1×4 vertical strip, 2×6" ratio)
  - **4-Cut 2×2 Grid** (Balanced postcard format)
  - **Instant Polaroid** (Vintage frame with wide bottom signature margin)
  - **Single Editorial Portrait**
  - **3-Photo Vertical Strip**
  - **2-Photo Horizontal** & **2-Photo Vertical**
  - **6-Photo Memory Grid** (2×3)
  - **Editorial Asymmetric Trio Collage**
- **🎨 Curated Preset Collections**:
  - **Vintage**: Retro 80s, Film 35mm, Instant Polaroid
  - **Aesthetic**: Soft Glow, Dreamy Bloom, Pastel Pop
  - **Classic**: B&W Noir, Sepia Silk
  - **Modern**: Clean Studio, Bright Day, Vogue Editorial
  - **Mood**: Golden Hour, Nordic Cool, Moody Indigo
- **🎛️ Precision Adjustments**:
  - Real-time sliders for Brightness, Contrast, Saturation, Exposure, Warmth/Temperature tint, Film Grain, Soft Blur, and Vignette.
  - 90° Rotation, Flip Horizontal, Flip Vertical.
  - **"Hold to Compare"** button to check original unfiltered photo at any moment.
- **🎀 Themes & Creative Customization**:
  - 10 Ready-Made Themes: Minimalist Studio, 35mm Analog Film (with realistic edge sprocket perforations and frame numbers), Blush & Pastel, Vogue Editorial, Birthday Party, Valentine Romance, Best Friends, Endless Summer, Winter Cozy, and Travel Memories.
  - Custom color palette picks for backgrounds, frames, and corner roundness.
  - Typography styles: Modern Sans (`Inter`), Editorial Serif (`Playfair Display`), Vintage Mono (`Space Mono`), and Handwritten Cursive (`Caveat`).
  - Analog date stamp toggles and Korean booth barcodes.
  - Drag-and-drop cute stickers and studio badges.
- **🖨️ High-Definition 300 DPI Export & Direct Printing**:
  - **Formats**: PNG (Lossless), JPG (Optimized), and PDF (Vector Print-Ready via `jsPDF`).
  - **Print Dimensions**:
    - **2 × 6 inches** (Classic Korean Photo Booth Strip — 600×1800 px @ 300 DPI)
    - **4 × 6 inches** (Universal Postcard — 1200×1800 px @ 300 DPI)
    - **4 × 4 inches** (Square Print — 1200×1200 px @ 300 DPI)
    - **5 × 7 inches** (Desk Frame Portrait — 1500×2100 px @ 300 DPI)
    - **A4 Sheet** (8.27 × 11.69 inches — 2480×3508 px @ 300 DPI)
  - Zero-clutter direct browser printing using isolated print stylesheets without browser UI or margins.
- **🔒 Absolute Privacy Guarantee**:
  - **100% Client-Side**: All image filters, composite rendering, and exports happen directly on your device CPU/GPU via HTML5 Canvas.
  - Zero server uploads, zero databases, zero external AI processing, and zero tracking cookies.
  - Temporary Object URLs are tracked and released from RAM on reset or page unload.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS 3
- **Icons**: Lucide React
- **PDF Generation**: jsPDF (high-res physical inch-ratio rasterization)
- **Image Processing**: HTML5 Canvas 2D API, CSS Filter Pipelines
- **Camera**: Browser `navigator.mediaDevices.getUserMedia()` API
- **Deployment**: Netlify

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

### Installation

```bash
# Clone the repository or navigate to project directory
cd pose

# Install dependencies
npm install
```

### Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. On smartphones connected to the same Wi-Fi network, access the Network URL shown in the terminal.

### Production Build

```bash
npm run build
```

The production assets will be built in the `dist` directory with chunk splitting for optimal mobile loading speeds.

---

## 🌐 Netlify Deployment

This project includes a pre-configured `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(self), microphone=()"
```

### Steps to Deploy:
1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In the Netlify dashboard, click **"Add new site"** → **"Import an existing project"**.
3. Select your repository.
4. Netlify will auto-detect:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
5. Click **Deploy**. Camera permissions and client-side processing will work immediately over Netlify's automatic HTTPS.

---

## 📄 License

MIT © POSE. Digital Studio
