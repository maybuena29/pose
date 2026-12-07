/**
 * POSE. High-Resolution Canvas Export & PDF Generator
 * Renders print-ready compositions up to 300 DPI with zero server overhead.
 */

import { jsPDF } from 'jspdf';
import { renderProcessedImageToCanvas } from './imageProcessing';
import { LAYOUTS, THEMES, PRINT_SIZES } from './templatesData';
import { createTrackedBlobUrl } from './privacyUtils';

/**
 * Loads an HTMLImageElement asynchronously from an Object URL or Image source
 */
export function loadImageAsync(src) {
  return new Promise((resolve, reject) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      console.warn('Failed to load image', err);
      resolve(null); // resolve null rather than failing whole export
    };
    img.src = src;
  });
}

/**
 * Draws rounded rectangle path
 */
function roundRect(ctx, x, y, width, height, radius) {
  if (width < 2 * radius) radius = width / 2;
  if (height < 2 * radius) radius = height / 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

/**
 * Draws the official POSE. studio branding logo mark
 */
function drawPoseLogo(ctx, centerX, centerY, scale, theme) {
  ctx.save();
  const circleR = scale * 10;
  const logoText = "POSE.";

  // Monogram circle [P.]
  ctx.beginPath();
  ctx.arc(centerX - scale * 26, centerY, circleR, 0, Math.PI * 2);
  ctx.fillStyle = theme.textColor || '#141413';
  ctx.fill();

  ctx.fillStyle = theme.bgColor || '#FAF9F6';
  ctx.font = `900 ${Math.round(scale * 12)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P.', centerX - scale * 26, centerY + 1);

  // POSE. wordmark
  ctx.fillStyle = theme.textColor || '#141413';
  ctx.font = `900 ${Math.round(scale * 16)}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(logoText, centerX - scale * 12, centerY);

  ctx.restore();
}

/**
 * Draws realistic 35mm film strip sprocket perforations on the edges
 */
function drawFilmSprockets(ctx, width, height, textColor) {
  const refDim = Math.min(width, height * 0.7);
  const sprocketW = Math.max(8, refDim * 0.036);
  const sprocketH = Math.max(10, height * 0.017);
  const cornerR = Math.max(2, sprocketW * 0.14);
  const marginX = Math.max(6, width * 0.018);
  const numSprockets = Math.min(18, Math.max(6, Math.floor(height / Math.max(36, sprocketH * 3.2))));
  const step = height / numSprockets;

  for (let i = 0; i < numSprockets; i++) {
    const y = i * step + (step - sprocketH) * 0.5;
    // Left & Right dark sprocket holes
    ctx.fillStyle = '#0E0D0C';
    roundRect(ctx, marginX, y, sprocketW, sprocketH, cornerR);
    ctx.fill();
    roundRect(ctx, width - marginX - sprocketW, y, sprocketW, sprocketH, cornerR);
    ctx.fill();
  }
}

function parseLayoutAspectRatio(aspectRatioStr) {
  if (!aspectRatioStr || typeof aspectRatioStr !== 'string') return 2 / 3;
  const parts = aspectRatioStr.split('/').map((s) => parseFloat(s.trim()));
  if (parts.length === 2 && parts[0] > 0 && parts[1] > 0) {
    return parts[0] / parts[1];
  }
  return 2 / 3;
}

function getCompositionBox(layout, W, H) {
  const layoutRatio = parseLayoutAspectRatio(layout.aspectRatio);
  const isPortraitLayout = layoutRatio < 0.92;
  const isLandscapeLayout = layoutRatio > 1.08;
  const isPortraitCanvas = H > W;
  const isLandscapeCanvas = W > H;

  // If orientation flips (e.g. portrait strip exported to 6x4 landscape), preserve
  // the layout's aspect ratio centered on the canvas so frames never squash.
  if ((isPortraitLayout && isLandscapeCanvas) || (isLandscapeLayout && isPortraitCanvas)) {
    let compW = W;
    let compH = W / layoutRatio;
    if (compH > H) {
      compH = H;
      compW = H * layoutRatio;
    }
    return {
      compX: (W - compW) / 2,
      compY: (H - compH) / 2,
      compW,
      compH,
    };
  }

  return { compX: 0, compY: 0, compW: W, compH: H };
}

/**
 * Draws overlapping frame designs (washi tape, bear paws, stars, hearts, pushpins) on 300 DPI canvas
 */
function drawOverlappingFrameDesign(ctx, overlayType, slots, compX, compY, W, H) {
  ctx.save();

  slots.forEach((slot, sIdx) => {
    if (slot.deleted) return;
    const slotX = compX + slot.x * W;
    const slotY = compY + slot.y * H;
    const slotW = slot.w * W;
    const slotH = slot.h * H;

    if (overlayType === 'washi_tape') {
      const tapeW = W * 0.12;
      const tapeH = H * 0.022;

      // Top-Left Washi Tape
      ctx.save();
      ctx.translate(slotX, slotY);
      ctx.rotate((-22 * Math.PI) / 180);
      ctx.fillStyle = sIdx % 2 === 0 ? 'rgba(255, 225, 175, 0.9)' : 'rgba(215, 235, 255, 0.9)';
      ctx.fillRect(-tapeW * 0.3, -tapeH * 0.5, tapeW, tapeH);
      ctx.restore();

      // Bottom-Right Washi Tape
      ctx.save();
      ctx.translate(slotX + slotW, slotY + slotH);
      ctx.rotate((-15 * Math.PI) / 180);
      ctx.fillStyle = sIdx % 2 === 0 ? 'rgba(255, 210, 225, 0.9)' : 'rgba(220, 255, 220, 0.9)';
      ctx.fillRect(-tapeW * 0.7, -tapeH * 0.5, tapeW, tapeH);
      ctx.restore();
    } else if (overlayType === 'peeking_bear') {
      const earR = Math.min(slotW, slotH) * 0.08;
      // Left Ear
      ctx.fillStyle = '#EAD5B8';
      ctx.beginPath();
      ctx.arc(slotX + slotW * 0.22, slotY - earR * 0.5, earR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFAAA6';
      ctx.beginPath();
      ctx.arc(slotX + slotW * 0.22, slotY - earR * 0.5, earR * 0.6, 0, Math.PI * 2);
      ctx.fill();

      // Right Ear
      ctx.fillStyle = '#EAD5B8';
      ctx.beginPath();
      ctx.arc(slotX + slotW * 0.78, slotY - earR * 0.5, earR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFAAA6';
      ctx.beginPath();
      ctx.arc(slotX + slotW * 0.78, slotY - earR * 0.5, earR * 0.6, 0, Math.PI * 2);
      ctx.fill();

      // Left Paw
      ctx.fillStyle = '#EAD5B8';
      roundRect(ctx, slotX + slotW * 0.35 - earR * 0.6, slotY - 4, earR * 1.2, earR * 0.9, 4);
      ctx.fill();
      // Right Paw
      roundRect(ctx, slotX + slotW * 0.65 - earR * 0.6, slotY - 4, earR * 1.2, earR * 0.9, 4);
      ctx.fill();
    } else if (overlayType === 'sparkle_stars') {
      const drawStar = (cx, cy, r, fill) => {
        ctx.save();
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r);
        ctx.quadraticCurveTo(cx, cy, cx + r, cy);
        ctx.quadraticCurveTo(cx, cy, cx, cy + r);
        ctx.quadraticCurveTo(cx, cy, cx - r, cy);
        ctx.quadraticCurveTo(cx, cy, cx, cy - r);
        ctx.fill();
        ctx.restore();
      };
      drawStar(slotX + slotW, slotY, W * 0.035, '#FFD700');
      drawStar(slotX, slotY + slotH, W * 0.025, '#8CE8FF');
    } else if (overlayType === 'doodle_hearts') {
      ctx.font = `${Math.round(W * 0.05)}px sans-serif`;
      ctx.fillText('💖', slotX + slotW - W * 0.02, slotY + W * 0.02);
      ctx.font = `${Math.round(W * 0.04)}px sans-serif`;
      ctx.fillText('✨', slotX - W * 0.01, slotY + slotH);
    } else if (overlayType === 'pushpins') {
      const pinR = W * 0.018;
      const px = slotX + slotW / 2;
      const py = slotY;
      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.arc(px, py, pinR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath();
      ctx.arc(px - pinR * 0.3, py - pinR * 0.3, pinR * 0.35, 0, Math.PI * 2);
      ctx.fill();
    } else if (overlayType === 'photo_corners') {
      const cs = Math.max(12, W * 0.042);
      ctx.fillStyle = '#1E1A16';
      // Top-left
      ctx.beginPath();
      ctx.moveTo(slotX, slotY);
      ctx.lineTo(slotX + cs, slotY);
      ctx.lineTo(slotX, slotY + cs);
      ctx.closePath();
      ctx.fill();
      // Top-right
      ctx.beginPath();
      ctx.moveTo(slotX + slotW, slotY);
      ctx.lineTo(slotX + slotW - cs, slotY);
      ctx.lineTo(slotX + slotW, slotY + cs);
      ctx.closePath();
      ctx.fill();
      // Bottom-left
      ctx.beginPath();
      ctx.moveTo(slotX, slotY + slotH);
      ctx.lineTo(slotX + cs, slotY + slotH);
      ctx.lineTo(slotX, slotY + slotH - cs);
      ctx.closePath();
      ctx.fill();
      // Bottom-right
      ctx.beginPath();
      ctx.moveTo(slotX + slotW, slotY + slotH);
      ctx.lineTo(slotX + slotW - cs, slotY + slotH);
      ctx.lineTo(slotX + slotW, slotY + slotH - cs);
      ctx.closePath();
      ctx.fill();
    } else if (overlayType === 'masking_tape') {
      const tapeW = W * 0.16;
      const tapeH = W * 0.045;
      ctx.save();
      ctx.translate(slotX + slotW * 0.5, slotY);
      ctx.rotate(((sIdx % 2 === 0 ? -3 : 3) * Math.PI) / 180);
      ctx.fillStyle = 'rgba(235, 219, 185, 0.88)';
      ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
      ctx.restore();
    } else if (overlayType === 'wax_seal') {
      const r = W * 0.038;
      const cx = slotX + slotW - r * 0.25;
      const cy = slotY + slotH - r * 0.25;
      ctx.fillStyle = '#7F1D1D';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(252, 165, 165, 0.45)';
      ctx.lineWidth = Math.max(1, W * 0.003);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FECACA';
      ctx.font = `700 ${Math.round(r * 0.7)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('P.', cx, cy + 1);
    } else if (overlayType === 'film_sprockets') {
      const railW = W * 0.032;
      ctx.fillStyle = 'rgba(18, 16, 14, 0.88)';
      ctx.fillRect(slotX, slotY, railW, slotH);
      ctx.fillRect(slotX + slotW - railW, slotY, railW, slotH);
      ctx.fillStyle = 'rgba(245, 242, 235, 0.9)';
      const holeW = railW * 0.55;
      const holeH = slotH * 0.1;
      for (let k = 0; k < 4; k++) {
        const hy = slotY + slotH * (0.12 + k * 0.22);
        ctx.fillRect(slotX + (railW - holeW) / 2, hy, holeW, holeH);
        ctx.fillRect(slotX + slotW - railW + (railW - holeW) / 2, hy, holeW, holeH);
      }
    } else if (overlayType === 'stamp_postmark') {
      const r = W * 0.055;
      const cx = slotX + slotW - r * 0.4;
      const cy = slotY + r * 0.2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((-12 * Math.PI) / 180);
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.72)';
      ctx.lineWidth = Math.max(1.5, W * 0.004);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(124, 45, 18, 0.82)';
      ctx.font = `700 ${Math.round(r * 0.34)}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AIR MAIL', 0, -r * 0.16);
      ctx.font = `500 ${Math.round(r * 0.28)}px "Space Mono", monospace`;
      ctx.fillText('POSE.', 0, r * 0.22);
      ctx.restore();
    }
  });

  ctx.restore();
}

/**
 * Draws decorative studio barcode
 */
function drawBarcode(ctx, x, y, width, height, color = '#141413') {
  ctx.save();
  ctx.fillStyle = color;
  const numBars = 36;
  const barWidth = width / (numBars * 1.5);
  let currentX = x;

  for (let i = 0; i < numBars; i++) {
    const isThick = (i % 3 === 0 || i % 7 === 0);
    const w = isThick ? barWidth * 2 : barWidth;
    ctx.fillRect(currentX, y, w, height);
    currentX += w + barWidth * (i % 2 === 0 ? 0.8 : 1.4);
    if (currentX > x + width) break;
  }
  ctx.restore();
}

/**
 * Renders the full composition onto an offscreen canvas at specified target resolution
 */
export async function renderCompositionToCanvas({
  layoutId = 'strip_4',
  themeId = 'minimalist',
  printSizeId = null,
  photos = [], // array of { id, url, presetId, adjustments }
  slotOverrides = {}, // { [slotIndex]: { x, y, w, h } }
  extraFrames = [],
  caption = null,
  captionSize = 13,
  dateText = '',
  showDate = true,
  showBarcode = true,
  showLogo = true,
  logoPosition = 'bottom',
  stickers = [], // array of { id, text, type, x, y, size, rotation, bg, color }
  customThemeSettings = {}, // overrides for bgColor, frameColor, textColor, etc.
}) {
  const layout = LAYOUTS.find(l => l.id === layoutId) || LAYOUTS[0];
  const theme = { ...(THEMES.find(t => t.id === themeId) || THEMES[0]), ...customThemeSettings };
  const effectiveSlots = [...layout.slots, ...extraFrames].map((slot, idx) =>
    slotOverrides && slotOverrides[idx] ? { ...slot, ...slotOverrides[idx] } : slot
  );
  
  const chosenPrintSize = PRINT_SIZES.find(p => p.id === printSizeId) || 
    PRINT_SIZES.find(p => p.id === layout.defaultPrintSize) || 
    PRINT_SIZES[0];

  const canvas = document.createElement('canvas');
  canvas.width = chosenPrintSize.canvasWidth;
  canvas.height = chosenPrintSize.canvasHeight;
  const ctx = canvas.getContext('2d');

  const W = canvas.width;
  const H = canvas.height;
  const { compX, compY, compW, compH } = getCompositionBox(layout, W, H);

  // 1. Draw Canvas Background (Solid, Abstract Aura Gradient, Pattern SVG, or Custom Image)
  let bgImg = null;
  if ((theme.bgType === 'svg' || theme.bgType === 'image') && theme.bgValue) {
    bgImg = await loadImageAsync(theme.bgValue);
  }

  if (bgImg) {
    if (theme.bgType === 'svg') {
      const pat = ctx.createPattern(bgImg, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, W, H);
      } else {
        ctx.drawImage(bgImg, 0, 0, W, H);
      }
    } else {
      ctx.drawImage(bgImg, 0, 0, W, H);
    }
  } else if (theme.bgType === 'gradient') {
    const cssGrad = theme.bgValue || '';
    const hexStops = cssGrad.match(/#[0-9A-Fa-f]{6}/g);
    if (hexStops && hexStops.length >= 2) {
      const isRadial = cssGrad.includes('radial-gradient');
      const grad = isRadial
        ? ctx.createRadialGradient(W * 0.5, H * 0.35, W * 0.05, W * 0.5, H * 0.5, Math.max(W, H) * 0.75)
        : ctx.createLinearGradient(0, 0, W, H);
      hexStops.forEach((hex, idx) => {
        grad.addColorStop(idx / (hexStops.length - 1), hex);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
    } else {
      ctx.fillStyle = theme.bgColor || '#FAF9F6';
      ctx.fillRect(0, 0, W, H);
    }
  } else {
    ctx.fillStyle = theme.bgColor || '#FAF9F6';
    ctx.fillRect(0, 0, W, H);
  }

  // Background decorative pattern if any
  if (!theme.bgType && theme.pattern && theme.pattern !== 'none' && theme.pattern !== 'grain') {
    ctx.save();
    ctx.globalAlpha = 0.25;
    const patColor = theme.accentColor || '#000000';
    if (theme.pattern === 'dots' || theme.pattern === 'snow' || theme.pattern === 'stars' || theme.pattern === 'confetti' || theme.pattern === 'hearts') {
      const spacing = W * 0.055;
      ctx.fillStyle = theme.pattern === 'snow' ? '#FFFFFF' : patColor;
      for (let x = spacing; x < W; x += spacing) {
        for (let y = spacing; y < H; y += spacing) {
          if (theme.pattern === 'confetti' && ((Math.round(x + y)) % 2 === 0)) {
            ctx.fillStyle = '#EC4899';
          } else if (theme.pattern === 'snow') {
            ctx.fillStyle = '#FFFFFF';
          } else {
            ctx.fillStyle = patColor;
          }
          ctx.beginPath();
          ctx.arc(x, y, Math.max(2, W * 0.003), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (theme.pattern === 'grid') {
      ctx.strokeStyle = patColor;
      ctx.lineWidth = Math.max(1, W * 0.0015);
      const step = W * 0.06;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
    } else if (theme.pattern === 'stripes') {
      ctx.strokeStyle = patColor;
      ctx.lineWidth = Math.max(2, W * 0.004);
      const step = W * 0.05;
      for (let i = -H; i < W + H; i += step) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H, H); ctx.stroke();
      }
    } else if (theme.pattern === 'checker') {
      ctx.fillStyle = patColor;
      const sq = W * 0.04;
      for (let x = 0; x < W; x += sq) {
        for (let y = 0; y < H; y += sq) {
          if ((Math.floor(x / sq) + Math.floor(y / sq)) % 2 === 0) {
            ctx.fillRect(x, y, sq, sq);
          }
        }
      }
    }
    ctx.restore();
  }

  // 2. Film Sprockets if retro film theme
  if (theme.hasSprockets) {
    ctx.save();
    ctx.translate(compX, compY);
    drawFilmSprockets(ctx, compW, compH, theme.textColor);
    ctx.restore();
  }

  // Draw Top Brand Logo if selected
  if (showLogo && logoPosition === 'top') {
    drawPoseLogo(ctx, compX + compW / 2, compY + compH * 0.022, compW * 0.002, theme);
  }

  // 3. Render Photo Slots
  const loadedImages = await Promise.all(
    effectiveSlots.map(async (slot, index) => {
      const photoItem = photos[index];
      if (!photoItem || !photoItem.url) return null;
      return await loadImageAsync(photoItem.url);
    })
  );

  for (let i = 0; i < effectiveSlots.length; i++) {
    const slot = effectiveSlots[i];
    if (slot.deleted) continue;
    const photoItem = photos[i];
    const img = loadedImages[i];

    const slotX = compX + slot.x * compW;
    const slotY = compY + slot.y * compH;
    const slotW = slot.w * compW;
    const slotH = slot.h * compH;
    const baseR = theme.borderRadius !== undefined ? Number(theme.borderRadius) : 6;
    const borderRadius = baseR === 0 ? 0 : Math.round((baseR / 360) * compW);

    // Slot background / placeholder
    ctx.save();
    roundRect(ctx, slotX, slotY, slotW, slotH, borderRadius);
    ctx.fillStyle = theme.frameColor || '#FFFFFF';
    ctx.fill();
    ctx.restore();

    if (img) {
      ctx.save();
      roundRect(ctx, slotX, slotY, slotW, slotH, borderRadius);
      ctx.clip();

      const adjustments = photoItem?.adjustments || {};
      const presetId = photoItem?.presetId || 'original';
      renderProcessedImageToCanvas(ctx, img, slotX, slotY, slotW, slotH, adjustments, presetId);

      ctx.restore();
    } else {
      // Empty slot placeholder
      ctx.save();
      roundRect(ctx, slotX, slotY, slotW, slotH, borderRadius);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
      ctx.fill();
      
      // Elegant minimalist cross / camera icon placeholder
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
      ctx.lineWidth = 2;
      const iconSize = Math.min(slotW, slotH) * 0.12;
      const cX = slotX + slotW / 2;
      const cY = slotY + slotH / 2;
      ctx.beginPath();
      ctx.moveTo(cX - iconSize, cY);
      ctx.lineTo(cX + iconSize, cY);
      ctx.moveTo(cX, cY - iconSize);
      ctx.lineTo(cX, cY + iconSize);
      ctx.stroke();

      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.font = `500 ${Math.round(W * 0.024)}px "Inter", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(`Photo ${i + 1}`, cX, cY + iconSize + 16);
      ctx.restore();
    }

    // Inner slot border
    if (theme.innerBorder) {
      ctx.save();
      roundRect(ctx, slotX, slotY, slotW, slotH, borderRadius);
      ctx.strokeStyle = theme.innerBorderColor || 'rgba(0,0,0,0.06)';
      ctx.lineWidth = Math.max(1, (theme.borderWidth || 1) * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Draw Overlapping Frame Designs (washi tape, bear ears/paws, sparkle stars, doodle hearts, pushpins)
  if (theme.overlayType) {
    drawOverlappingFrameDesign(ctx, theme.overlayType, effectiveSlots, compX, compY, compW, compH);
  }

  // 4. Render Footer Section (Captions, Date, Branding)
  const footerY = compY + compH * (1 - (layout.footerHeight || 0.065));
  const footerH = compH * (layout.footerHeight || 0.065);
  const centerX = compX + compW / 2;

  ctx.save();
  ctx.fillStyle = theme.textColor || '#141413';

  // Determine Font Family from Theme
  let fontName = '"Inter", sans-serif';
  if (theme.fontStyle === 'serif') fontName = '"Playfair Display", Georgia, serif';
  if (theme.fontStyle === 'mono') fontName = '"Space Mono", "Courier Prime", monospace';
  if (theme.fontStyle === 'handwriting') fontName = '"Caveat", cursive';
  if (theme.fontStyle === 'script') fontName = '"Great Vibes", cursive';
  if (theme.fontStyle === 'display') fontName = '"Syne", sans-serif';
  if (theme.fontStyle === 'korean') fontName = '"Noto Sans KR", "Inter", sans-serif';

  const userCaption = caption !== null && caption !== undefined ? caption : (theme.defaultCaption || '');
  const userDate = dateText || (showDate ? new Date().toISOString().slice(0, 10).replace(/-/g, '.') : '');

  const hasBottomLogo = showLogo && logoPosition === 'bottom';
  const hasDate = Boolean(userDate && showDate && hasBottomLogo);
  const hasCaption = Boolean(userCaption);
  const hasBarcode = Boolean(showBarcode && theme.showBarcode);

  // Distribute footer rows with guaranteed non-overlapping vertical layout
  const refDim = Math.min(compW, compH * 0.72);
  const baseRows = [];
  if (hasBottomLogo) {
    const logoScale = refDim * 0.0021;
    baseRows.push({ type: 'logo', h: logoScale * 20, logoScale });
  }
  if (hasDate) {
    const fontSize = Math.round(refDim * 0.024);
    baseRows.push({ type: 'date', h: fontSize * 1.15, fontSize });
  }
  if (hasCaption) {
    const scaleFactor = (captionSize || 13) / 13;
    const fontSize = Math.round(refDim * (theme.fontStyle === 'handwriting' || theme.fontStyle === 'script' ? 0.042 : 0.031) * scaleFactor);
    baseRows.push({ type: 'caption', h: fontSize * 1.2, fontSize });
  }
  if (hasBarcode) {
    const barcodeH = Math.max(5, footerH * 0.13);
    baseRows.push({ type: 'barcode', h: barcodeH, barcodeH, barcodeW: refDim * 0.24 });
  }

  if (baseRows.length > 0) {
    const gap = Math.max(2, footerH * 0.06);
    const totalNeeded = baseRows.reduce((sum, r) => sum + r.h, 0) + gap * (baseRows.length - 1);
    const fitScale = totalNeeded > footerH * 0.9 ? (footerH * 0.9) / totalNeeded : 1;
    const scaledTotal = totalNeeded * fitScale;
    let cursorY = footerY + (footerH - scaledTotal) / 2;

    baseRows.forEach((row) => {
      const rh = row.h * fitScale;
      const ry = cursorY + rh / 2;
      if (row.type === 'logo') {
        drawPoseLogo(ctx, centerX, ry, row.logoScale * fitScale, theme);
      } else if (row.type === 'date') {
        const fs = Math.max(8, Math.round(row.fontSize * fitScale));
        ctx.font = `500 ${fs}px ${theme.fontStyle === 'mono' ? '"Space Mono", monospace' : '"Inter", sans-serif'}`;
        ctx.fillStyle = theme.accentColor || theme.textColor || '#8E877B';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(userDate, centerX, ry, compW * 0.9);
      } else if (row.type === 'caption') {
        const fs = Math.max(9, Math.round(row.fontSize * fitScale));
        ctx.font = `600 ${fs}px ${fontName}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = theme.textColor || '#141413';
        ctx.fillText(userCaption, centerX, ry, compW * 0.9);
      } else if (row.type === 'barcode') {
        const bw = row.barcodeW * fitScale;
        const bh = Math.max(4, row.barcodeH * fitScale);
        drawBarcode(ctx, centerX - bw / 2, ry - bh / 2, bw, bh, theme.accentColor || theme.textColor);
      }
      cursorY += rh + gap * fitScale;
    });
  }

  ctx.restore();

  // 5. Render Stickers / Badges
  if (stickers && stickers.length > 0) {
    const loadedStickers = await Promise.all(
      stickers.map(async (stk) => {
        if (stk.type === 'svg' && stk.url) {
          return await loadImageAsync(stk.url);
        }
        return null;
      })
    );

    for (let i = 0; i < stickers.length; i++) {
      const stk = stickers[i];
      const stkImg = loadedStickers[i];

      ctx.save();
      const stkX = compX + stk.x * compW;
      const stkY = compY + stk.y * compH;
      const stkSize = (stk.size || 0.085) * compW;

      ctx.translate(stkX, stkY);
      if (stk.rotation) {
        ctx.rotate((stk.rotation * Math.PI) / 180);
      }
      if (stk.scale) {
        ctx.scale(stk.scale, stk.scale);
      }

      if (stk.type === 'svg' && stkImg) {
        const drawW = (stk.size || 0.25) * compW;
        const drawH = drawW / (stk.aspect || 1);
        ctx.drawImage(stkImg, -drawW / 2, -drawH / 2, drawW, drawH);
      } else if (stk.type === 'emoji') {
        const emojiPx = Math.round(0.085 * compW);
        ctx.font = `${emojiPx}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stk.text, 0, 0);
      } else if (stk.type === 'badge') {
        const badgeFontPx = Math.round(0.032 * compW);
        ctx.font = `700 ${badgeFontPx}px "Space Mono", monospace`;
        const textMetrics = ctx.measureText(stk.text);
        const padX = badgeFontPx * 0.7;
        const badgeW = textMetrics.width + padX * 2;
        const badgeH = badgeFontPx * 1.7;

        ctx.fillStyle = stk.bg || '#141413';
        roundRect(ctx, -badgeW / 2, -badgeH / 2, badgeW, badgeH, Math.round(compW * 0.012));
        ctx.fill();

        ctx.fillStyle = stk.color || '#FAF9F6';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(stk.text, 0, 1);
      }
      ctx.restore();
    }
  }

  return canvas;
}

/**
 * Exports composition as a high-res PNG or JPEG File / Blob
 */
export async function exportToImageBlob(options, format = 'image/png') {
  const canvas = await renderCompositionToCanvas(options);
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        canvas.width = 0;
        canvas.height = 0;
        resolve(blob);
      },
      format,
      format === 'image/jpeg' ? 0.95 : undefined
    );
  });
}

/**
 * Triggers direct browser download for PNG/JPG
 */
export async function downloadCompositionImage(options, format = 'png') {
  const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const blob = await exportToImageBlob(options, mimeType);
  if (!blob) return;

  const url = createTrackedBlobUrl(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = new Date().toISOString().slice(0, 10);
  a.download = `POSE_${options.layoutId || 'strip'}_${dateStr}.${format}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Exports composition as a print-ready, high-resolution PDF via jsPDF
 */
export async function exportToPdf(options) {
  const chosenPrintSize = PRINT_SIZES.find(p => p.id === options.printSizeId) || PRINT_SIZES[0];
  const canvas = await renderCompositionToCanvas(options);
  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  canvas.width = 0;
  canvas.height = 0;

  const orientation = chosenPrintSize.widthInches > chosenPrintSize.heightInches ? 'landscape' : 'portrait';

  // Instantiate jsPDF with physical inches
  const pdf = new jsPDF({
    orientation,
    unit: 'in',
    format: [chosenPrintSize.widthInches, chosenPrintSize.heightInches]
  });

  // Zero-margin print layout matching exact print dimensions
  pdf.addImage(imgData, 'JPEG', 0, 0, chosenPrintSize.widthInches, chosenPrintSize.heightInches);

  const dateStr = new Date().toISOString().slice(0, 10);
  pdf.save(`POSE_${options.layoutId || 'strip'}_${dateStr}.pdf`);
}
