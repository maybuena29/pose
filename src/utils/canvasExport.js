/**
 * POSE. High-Resolution Canvas Export & PDF Generator
 * Renders print-ready compositions up to 300 DPI with zero server overhead.
 */

import { jsPDF } from 'jspdf';
import { renderProcessedImageToCanvas } from './imageProcessing';
import {
  LAYOUTS,
  THEMES,
  PRINT_SIZES,
  NEWSPAPER_COPY,
  WANTED_GRUNGE_SPECKS,
  getEffectiveSheetRadius,
  getLocalDateParts,
  getCalendarGridData,
  RECEIPT_QR_MATRIX,
  GAZETTE_CROSSWORD_CELLS,
  getPolaroidMatBox,
} from './templatesData';
import { createTrackedBlobUrl } from './privacyUtils';
import {
  NEWSPRINT_SPECKLES,
  drawEtchedBellowsCamera,
  drawEtchedTypewriter,
  drawEtchedCinemaCamera,
  drawEtchedRotaryPhone,
} from './newspaperArtwork';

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
  const canvasRatio = W / Math.max(1, H);

  // Preserve exact template aspect ratio centered on the export canvas whenever
  // the print size differs materially from the layout's native ratio so text,
  // frames, stamps, and overlays never squash or clip on export.
  if (Math.abs(layoutRatio - canvasRatio) / Math.max(0.1, layoutRatio) > 0.08) {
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
    } else if (overlayType === 'torn_paper') {
      const tapeW = W * 0.12;
      const tapeH = W * 0.036;
      ctx.save();
      ctx.translate(slotX + slotW * 0.78, slotY);
      ctx.rotate(((sIdx % 2 === 0 ? 18 : -16) * Math.PI) / 180);
      ctx.fillStyle = sIdx % 2 === 0 ? 'rgba(244, 157, 184, 0.78)' : 'rgba(235, 219, 185, 0.88)';
      ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
      ctx.restore();
      if (sIdx === 0) {
        ctx.save();
        ctx.strokeStyle = '#8C6D46';
        ctx.lineWidth = Math.max(2, W * 0.005);
        roundRect(ctx, slotX + slotW * 0.08, slotY - H * 0.015, W * 0.028, W * 0.07, W * 0.014);
        ctx.stroke();
        ctx.restore();
      }
    } else if (overlayType === 'pressed_flowers') {
      const fr = W * 0.042;
      const fx = sIdx % 2 === 0 ? slotX : slotX + slotW;
      const fy = slotY + slotH * 0.85;
      ctx.save();
      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = '#D6CFC2';
      ctx.lineWidth = Math.max(1, W * 0.002);
      [0, 90, 180, 270].forEach((deg) => {
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate((deg * Math.PI) / 180);
        ctx.beginPath();
        ctx.ellipse(0, -fr * 0.55, fr * 0.24, fr * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      ctx.fillStyle = '#EAB308';
      ctx.beginPath();
      ctx.arc(fx, fy, fr * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (overlayType === 'lace_ribbon' && sIdx === 0) {
      const bx = compX + W * 0.5;
      const by = compY + Math.max(H * 0.025, slotY - compY - H * 0.01);
      const bw = W * 0.1;
      ctx.save();
      ctx.fillStyle = '#F9A8D4';
      ctx.strokeStyle = '#DB2777';
      ctx.lineWidth = Math.max(1.5, W * 0.004);
      ctx.beginPath();
      ctx.ellipse(bx - bw * 0.5, by, bw * 0.5, bw * 0.28, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(bx + bw * 0.5, by, bw * 0.5, bw * 0.28, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF9';
      ctx.beginPath();
      ctx.arc(bx, by, bw * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });

  if (overlayType === 'airmail_border') {
    ctx.save();
    ctx.beginPath();
    ctx.rect(compX, compY, W, H);
    ctx.clip();
    const barH = Math.max(10, H * 0.018);
    const step = W * 0.075;
    [compY, compY + H - barH].forEach((by) => {
      for (let x = -step; x < W + step; x += step) {
        ctx.fillStyle = (Math.floor(x / step) % 2 === 0) ? '#B83A3A' : '#1E3A5F';
        ctx.beginPath();
        ctx.moveTo(compX + x, by);
        ctx.lineTo(compX + x + step * 0.55, by);
        ctx.lineTo(compX + x + step * 0.35, by + barH);
        ctx.lineTo(compX + x - step * 0.2, by + barH);
        ctx.closePath();
        ctx.fill();
      }
    });
    ctx.restore();
  } else if (overlayType === 'banderitas') {
    const colors = ['#DC2626', '#2563EB', '#FACC15', '#16A34A', '#EC4899'];
    const count = 9;
    const fw = W / count;
    const fh = W * 0.07;
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(compX + i * fw, compY);
      ctx.lineTo(compX + (i + 1) * fw, compY);
      ctx.lineTo(compX + (i + 0.5) * fw, compY + fh);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawInkEngraving(ctx, img, x, y, w, h) {
  if (!img || !img.naturalWidth || w <= 0 || h <= 0) return false;
  const imgR = img.naturalWidth / img.naturalHeight;
  const boxR = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  if (imgR > boxR) {
    dh = w / imgR;
  } else {
    dw = h * imgR;
  }
  const dx = x + (w - dw) / 2;
  const dy = y + (h - dh) / 2;

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = 0.92;
  ctx.drawImage(img, dx, dy, dw, dh);
  ctx.restore();
  return true;
}

function drawContainImageRotated(ctx, img, x, y, w, h, rotDeg = 0, withShadow = false) {
  if (!img || !img.naturalWidth || !img.naturalHeight) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = w / Math.max(1, h);
  let dw = w;
  let dh = h;
  if (imgRatio > boxRatio) {
    dh = w / imgRatio;
  } else {
    dw = h * imgRatio;
  }
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (rotDeg) ctx.rotate((rotDeg * Math.PI) / 180);
  if (withShadow) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
    ctx.shadowBlur = Math.max(6, w * 0.04);
    ctx.shadowOffsetY = Math.max(3, h * 0.02);
  }
  ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

/**
 * Draws specialized template variant chrome (Newspaper, Wanted, Receipt, Postcard, Editorial, Digicam, Ticket)
 */
function drawTemplateVariantChrome(ctx, theme, layout, compX, compY, W, H, userDate, customThemeSettings, caption, effectiveSlots = [], newspaperImgs = null, scrapbookImgs = null) {
  const variant = theme.templateVariant;
  if (!variant) return;
  const tplMeta = { ...(theme.templateMeta || {}), ...(customThemeSettings?.templateMeta || {}) };
  const ink = theme.textColor || '#141413';
  const muted = theme.accentColor || '#6E6456';
  const userCaption = caption !== null && caption !== undefined ? caption : (theme.defaultCaption || '');

  ctx.save();
  ctx.fillStyle = ink;
  ctx.strokeStyle = ink;

  if (variant === 'newspaper') {
    const paperTone = theme.bgColor || '#DFCCA4';
    const isClassic = layout.id === 'newspaper_classic';
    const isFront = layout.id === 'newspaper_front';

    // Authentic Aged Newsprint Patina Wash + Ink Fiber Speckles matching live canvas
    ctx.save();
    ctx.globalAlpha = 0.32;
    const g1 = ctx.createRadialGradient(compX + W * 0.2, compY + H * 0.24, 0, compX + W * 0.2, compY + H * 0.24, W * 0.42);
    g1.addColorStop(0, 'rgba(162,130,82,0.45)');
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(compX, compY, W, H);
    const g2 = ctx.createRadialGradient(compX + W * 0.8, compY + H * 0.78, 0, compX + W * 0.8, compY + H * 0.78, W * 0.48);
    g2.addColorStop(0, 'rgba(154,120,72,0.5)');
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(compX, compY, W, H);

    ctx.fillStyle = ink;
    NEWSPRINT_SPECKLES.forEach((pt) => {
      ctx.globalAlpha = pt.alpha * 0.85;
      ctx.beginPath();
      ctx.arc(compX + pt.x * W, compY + pt.y * H, pt.r * W, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    const drawDoubleBox = (bx, by, bw, bh, gap = Math.max(2, W * 0.005)) => {
      ctx.save();
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1.2, W * 0.0032);
      ctx.strokeRect(bx, by, bw, bh);
      ctx.lineWidth = Math.max(1, W * 0.0018);
      ctx.globalAlpha = 0.82;
      ctx.strokeRect(bx + gap, by + gap, bw - gap * 2, bh - gap * 2);
      ctx.restore();
    };

    const countWrappedLines = (text, mw) => {
      let cur = '';
      let count = 0;
      const words = (text || '').split(' ');
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > mw && cur) {
          count += 1;
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) count += 1;
      return Math.max(1, count);
    };

    const wrapTextBlock = (text, sx, sy, mw, lh, maxY = Infinity) => {
      let cur = '';
      let cy = sy;
      const words = (text || '').split(' ');
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > mw && cur) {
          if (cy + lh > maxY) return cy;
          ctx.fillText(cur, sx, cy, mw);
          cy += lh;
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur && cy + lh * 0.7 <= maxY) {
        ctx.fillText(cur, sx, cy, mw);
        cy += lh;
      }
      return cy;
    };

    // Double-Ruled Broadsheet Frames around active photo slots (matching CSS border-box + padding)
    const slotGap = Math.max(2, W * 0.006);
    (effectiveSlots || []).forEach((s) => {
      if (s?.deleted) return;
      drawDoubleBox(
        compX + s.x * W - slotGap,
        compY + s.y * H - slotGap,
        s.w * W + slotGap * 2,
        s.h * H + slotGap * 2,
        slotGap - W * 0.0005
      );
    });

    const padX = W * 0.06;
    const innerW = W - padX * 2;

    if (isClassic) {
      // Masthead on top (exact Reference 2 style matching height 20.5% justify-end)
      ctx.font = `700 ${Math.round(W * 0.106)}px "UnifrakturMaguntia", "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tplMeta.masthead || 'Manila Old Press', compX + W / 2, compY + H * 0.098, innerW);

      // Double hairline rule with Edition Subhead + Date aligned to 20.5% bottom
      ctx.lineWidth = Math.max(2, W * 0.004);
      ctx.beginPath();
      ctx.moveTo(compX + padX, compY + H * 0.168);
      ctx.lineTo(compX + W - padX, compY + H * 0.168);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, W * 0.0018);
      ctx.beginPath();
      ctx.moveTo(compX + padX, compY + H * 0.204);
      ctx.lineTo(compX + W - padX, compY + H * 0.204);
      ctx.stroke();

      ctx.font = `700 ${Math.round(W * 0.021)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText((tplMeta.subheadline || 'POSE. DIGITAL SELF-PHOTO STUDIO').toUpperCase(), compX + padX, compY + H * 0.186, innerW * 0.72);
      ctx.textAlign = 'right';
      ctx.fillText(userDate || '', compX + W - padX, compY + H * 0.186);

      // Vertical Column Gutter Divider Rule
      ctx.save();
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = Math.max(1, W * 0.002);
      ctx.beginPath();
      ctx.moveTo(compX + W * 0.53, compY + H * 0.22);
      ctx.lineTo(compX + W * 0.53, compY + H * 0.96);
      ctx.stroke();
      ctx.restore();

      // Left Column: Unclipped Woodcut Headline -> Double-Framed Photo -> Italic Caption -> Drop Cap Dense Story -> Rotary Phone Box
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `400 ${Math.round(W * 0.0315)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText((tplMeta.headline || userCaption || 'SEIZE THE MOMENT').toUpperCase(), compX + W * 0.06, compY + H * 0.22, W * 0.455);

      // Italic Caption beneath hero frame
      ctx.font = `italic 400 ${Math.round(W * 0.0135)}px "Playfair Display", Georgia, serif`;
      ctx.globalAlpha = 0.85;
      ctx.fillText(NEWSPAPER_COPY.classic.captionHero, compX + W * 0.06, compY + H * 0.506, W * 0.455);

      // Drop Cap + Dense Newsprint Paragraphs + Print Desk Sub-Brief
      const storyStartY = compY + H * 0.53;
      const bodySize = Math.round(W * 0.0114);
      const bodyLineH = W * 0.0130;
      const dropSize = Math.round(W * 0.0285);
      const dropChar = NEWSPAPER_COPY.classic.storyP1.charAt(0);
      ctx.globalAlpha = 0.92;
      ctx.font = `900 ${dropSize}px "Playfair Display", Georgia, serif`;
      ctx.fillText(dropChar, compX + W * 0.06, storyStartY - W * 0.004);
      const dropW = ctx.measureText(dropChar).width + W * 0.011;

      ctx.font = `400 ${bodySize}px "Playfair Display", Georgia, serif`;
      const restP1 = NEWSPAPER_COPY.classic.storyP1.slice(1);
      const p1Words = restP1.split(' ');
      let curL = '';
      let pY = storyStartY;
      let lineIdx = 0;
      for (let i = 0; i < p1Words.length; i++) {
        const w = p1Words[i];
        const useIndent = lineIdx < 2;
        const lx = useIndent ? compX + W * 0.06 + dropW : compX + W * 0.06;
        const lw = useIndent ? W * 0.455 - dropW : W * 0.455;
        const test = curL ? `${curL} ${w}` : w;
        if (ctx.measureText(test).width > lw && curL) {
          ctx.fillText(curL, lx, pY, lw);
          pY += bodyLineH;
          lineIdx += 1;
          curL = w;
        } else {
          curL = test;
        }
      }
      if (curL) {
        const useIndent = lineIdx < 2;
        ctx.fillText(curL, useIndent ? compX + W * 0.06 + dropW : compX + W * 0.06, pY, useIndent ? W * 0.455 - dropW : W * 0.455);
        pY += bodyLineH;
      }

      pY = wrapTextBlock(NEWSPAPER_COPY.classic.storyP2, compX + W * 0.06, pY + W * 0.004, W * 0.455, bodyLineH, compY + H * 0.725);
      pY = wrapTextBlock(NEWSPAPER_COPY.classic.storyP3, compX + W * 0.06, pY + W * 0.004, W * 0.455, bodyLineH, compY + H * 0.725);

      const briefTopY = pY + W * 0.006;
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1, W * 0.0018);
      ctx.beginPath();
      ctx.moveTo(compX + W * 0.06, briefTopY);
      ctx.lineTo(compX + W * 0.515, briefTopY);
      ctx.stroke();
      ctx.font = `700 ${Math.round(W * 0.0108)}px "Space Mono", monospace`;
      ctx.fillText(NEWSPAPER_COPY.classic.storySubhead, compX + W * 0.06, briefTopY + W * 0.005, W * 0.455);
      ctx.font = `400 ${bodySize}px "Playfair Display", Georgia, serif`;
      const p4EndY = wrapTextBlock(NEWSPAPER_COPY.classic.storyP4, compX + W * 0.06, briefTopY + W * 0.020, W * 0.455, bodyLineH, compY + H * 0.784);
      const p5EndY = wrapTextBlock(NEWSPAPER_COPY.classic.storyP5, compX + W * 0.06, p4EndY + W * 0.004, W * 0.455, bodyLineH, compY + H * 0.785);
      wrapTextBlock(NEWSPAPER_COPY.classic.storyP6, compX + W * 0.06, p5EndY + W * 0.004, W * 0.455, bodyLineH, compY + H * 0.786);
      ctx.globalAlpha = 1;

      // Bottom-left Rotary Phone Box
      const pBoxX = compX + W * 0.06;
      const pBoxY = compY + H * 0.792;
      const pBoxW = W * 0.173;
      const pBoxH = H * 0.165;
      drawDoubleBox(pBoxX, pBoxY, pBoxW, pBoxH);
      if (!drawInkEngraving(ctx, newspaperImgs?.rotaryPhone, pBoxX + pBoxW * 0.05, pBoxY + pBoxH * 0.05, pBoxW * 0.9, pBoxH * 0.9)) {
        drawEtchedRotaryPhone(ctx, pBoxX + pBoxW * 0.08, pBoxY + pBoxH * 0.08, pBoxW * 0.84, pBoxH * 0.84, ink, paperTone);
      }

      // POSE. DESK Info Copy
      const hX = compX + W * 0.25;
      const hW = W * 0.265;
      ctx.fillStyle = ink;
      ctx.font = `400 ${Math.round(W * 0.0205)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText(NEWSPAPER_COPY.classic.hotlineTitle, hX, pBoxY, hW);
      ctx.font = `800 ${Math.round(W * 0.0175)}px "Playfair Display", Georgia, serif`;
      ctx.fillText(NEWSPAPER_COPY.classic.hotlineCode, hX, pBoxY + W * 0.025, hW);
      ctx.font = `600 ${Math.round(W * 0.0108)}px "Space Mono", monospace`;
      ctx.globalAlpha = 0.8;
      ctx.fillText(NEWSPAPER_COPY.classic.hotlineSub, hX, pBoxY + W * 0.049, hW);
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(hX, pBoxY + W * 0.067);
      ctx.lineTo(hX + hW, pBoxY + W * 0.067);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = `400 ${Math.round(W * 0.0110)}px "Playfair Display", Georgia, serif`;
      ctx.globalAlpha = 0.92;
      const hEndY = wrapTextBlock(NEWSPAPER_COPY.classic.hotlineBody, hX, pBoxY + W * 0.074, hW, W * 0.0124, pBoxY + pBoxH);
      wrapTextBlock(NEWSPAPER_COPY.classic.hotlineBody2, hX, hEndY + W * 0.004, hW, W * 0.0124, pBoxY + pBoxH);
      ctx.globalAlpha = 1;

      // Right Tall Callout Box ("CAMERAS..." + Transparent Cinema Camera + Specs Panel)
      const cBoxX = compX + W * 0.545;
      const cBoxY = compY + H * 0.224;
      const cBoxW = W * 0.395;
      const cBoxH = H * 0.542;
      drawDoubleBox(cBoxX, cBoxY, cBoxW, cBoxH);

      ctx.textAlign = 'center';
      ctx.font = `400 ${Math.round(W * 0.035)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText((tplMeta.locationText || 'CAMERAS...').toUpperCase(), cBoxX + cBoxW / 2, cBoxY + H * 0.024, cBoxW * 0.88);

      ctx.textAlign = 'left';
      ctx.font = `400 ${Math.round(W * 0.0132)}px "Playfair Display", Georgia, serif`;
      ctx.globalAlpha = 0.92;
      const camTextEndY = wrapTextBlock(NEWSPAPER_COPY.classic.camerasBody, cBoxX + cBoxW * 0.07, cBoxY + H * 0.076, cBoxW * 0.86, W * 0.016, cBoxY + cBoxH * 0.38);
      ctx.globalAlpha = 1;

      const camBotY = cBoxY + cBoxH * 0.855;
      const camAvailH = Math.max(H * 0.08, camBotY - camTextEndY - H * 0.014);
      const camDrawH = Math.min(cBoxH * 0.56, camAvailH);
      const camDrawY = camTextEndY + H * 0.007 + (camAvailH - camDrawH) / 2;
      if (!drawInkEngraving(ctx, newspaperImgs?.cinemaCam, cBoxX + cBoxW * 0.06, camDrawY, cBoxW * 0.88, camDrawH)) {
        drawEtchedCinemaCamera(ctx, cBoxX + cBoxW * 0.09, camDrawY, cBoxW * 0.82, camDrawH, ink, paperTone);
      }

      ctx.strokeStyle = ink;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = Math.max(1, W * 0.0018);
      ctx.beginPath();
      ctx.moveTo(cBoxX + cBoxW * 0.07, camBotY + H * 0.005);
      ctx.lineTo(cBoxX + cBoxW * 0.93, camBotY + H * 0.005);
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = `700 ${Math.round(W * 0.0122)}px "Playfair Display", Georgia, serif`;
      ctx.fillText(NEWSPAPER_COPY.classic.camerasSubhead, cBoxX + cBoxW / 2, camBotY + H * 0.014, cBoxW * 0.86);
      ctx.font = `600 ${Math.round(W * 0.0112)}px "Space Mono", monospace`;
      ctx.fillText(NEWSPAPER_COPY.classic.camerasCaption, cBoxX + cBoxW / 2, camBotY + H * 0.036, cBoxW * 0.86);

      // Bottom-Right Editorial Issue Header + Four Dense Paragraphs + Bottom Edition Folio
      ctx.fillStyle = ink;
      ctx.textAlign = 'left';
      const rfTitleY = compY + H * 0.78;
      ctx.font = `700 ${Math.round(W * 0.0114)}px "Space Mono", monospace`;
      ctx.fillText(NEWSPAPER_COPY.classic.rightFooterTitle, cBoxX, rfTitleY, cBoxW);
      ctx.beginPath();
      ctx.moveTo(cBoxX, rfTitleY + W * 0.016);
      ctx.lineTo(cBoxX + cBoxW, rfTitleY + W * 0.016);
      ctx.stroke();
      ctx.font = `400 ${Math.round(W * 0.0110)}px "Playfair Display", Georgia, serif`;
      ctx.globalAlpha = 0.92;
      const rfEndY = wrapTextBlock(NEWSPAPER_COPY.classic.rightFooterBody, cBoxX, rfTitleY + W * 0.021, cBoxW, W * 0.0124, compY + H * 0.92);
      const rfEnd2Y = wrapTextBlock(NEWSPAPER_COPY.classic.rightFooterBody2, cBoxX, rfEndY + W * 0.004, cBoxW, W * 0.0124, compY + H * 0.925);
      const rfEnd3Y = wrapTextBlock(NEWSPAPER_COPY.classic.rightFooterBody3, cBoxX, rfEnd2Y + W * 0.004, cBoxW, W * 0.0124, compY + H * 0.93);
      wrapTextBlock(NEWSPAPER_COPY.classic.rightFooterBody4, cBoxX, rfEnd3Y + W * 0.004, cBoxW, W * 0.0124, compY + H * 0.935);
      ctx.beginPath();
      ctx.moveTo(cBoxX, compY + H * 0.94);
      ctx.lineTo(cBoxX + cBoxW, compY + H * 0.94);
      ctx.stroke();
      ctx.globalAlpha = 0.8;
      ctx.font = `600 ${Math.round(W * 0.0106)}px "Space Mono", monospace`;
      ctx.fillText(NEWSPAPER_COPY.classic.bottomFolio, cBoxX, compY + H * 0.947, cBoxW);
      ctx.globalAlpha = 1;
    } else {
      // Top Broadsheet Header (newspaper_front / fallback) matching height 23.4%, pt 2.6% of W
      const topRuleY = compY + W * 0.026;
      const subBarBotY = topRuleY + W * 0.038;
      ctx.lineWidth = Math.max(2, W * 0.004);
      ctx.beginPath();
      ctx.moveTo(compX + padX, topRuleY);
      ctx.lineTo(compX + W - padX, topRuleY);
      ctx.stroke();
      ctx.lineWidth = Math.max(1, W * 0.0018);
      ctx.beginPath();
      ctx.moveTo(compX + padX, subBarBotY);
      ctx.lineTo(compX + W - padX, subBarBotY);
      ctx.stroke();

      ctx.font = `700 ${Math.round(W * 0.02)}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const subMidY = (topRuleY + subBarBotY) / 2;
      ctx.fillText((tplMeta.subheadline || 'VOL. CXXVII • POSE. DIGITAL STUDIO').toUpperCase(), compX + padX, subMidY, innerW * 0.72);
      ctx.textAlign = 'right';
      ctx.fillText(userDate || '', compX + W - padX, subMidY);

      ctx.font = `700 ${Math.round(W * 0.088)}px "UnifrakturMaguntia", "Playfair Display", Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.fillText(tplMeta.masthead || 'The Manila Chronicle', compX + W / 2, compY + H * 0.103, innerW);

      const headTopY = compY + H * 0.165;
      const headBotY = compY + H * 0.233;
      ctx.lineWidth = Math.max(2, W * 0.004);
      ctx.beginPath();
      ctx.moveTo(compX + padX, headTopY);
      ctx.lineTo(compX + W - padX, headTopY);
      ctx.moveTo(compX + padX, headBotY);
      ctx.lineTo(compX + W - padX, headBotY);
      ctx.stroke();

      ctx.font = `400 ${Math.round(W * 0.054)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText((tplMeta.headline || userCaption || 'SEIZE THE MOMENT').toUpperCase(), compX + W / 2, (headTopY + headBotY) / 2, innerW);

      if (isFront) {
        // Italic Newspaper Photo Captions
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.globalAlpha = 0.85;
        ctx.font = `italic 400 ${Math.round(W * 0.0138)}px "Playfair Display", Georgia, serif`;
        ctx.fillText(NEWSPAPER_COPY.front.captionMain, compX + W * 0.06, compY + H * 0.543, W * 0.562);
        ctx.fillText(NEWSPAPER_COPY.front.captionClippings, compX + W * 0.06, compY + H * 0.764, W * 0.562);

        // Vertical Gutter Divider Rule
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = Math.max(1, W * 0.002);
        ctx.beginPath();
        ctx.moveTo(compX + W * 0.638, compY + H * 0.25);
        ctx.lineTo(compX + W * 0.638, compY + H * 0.782);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const colX = compX + W * 0.652;
        const colW = W * 0.288;
        const colBotY = compY + H * 0.782;

        // Dark Ink Callout Box ("Free Studio") — dynamically sized to match live flex-shrink-0 wrap
        const dBoxY = compY + H * 0.25;
        const padOut = colW * 0.026;
        const padIn = colW * 0.048;
        const boxBodyFont = Math.round(W * 0.0145);
        const boxBodyLH = W * 0.018;
        const boxTextW = colW - (padOut + padIn) * 2;
        ctx.font = `400 ${boxBodyFont}px "Playfair Display", Georgia, serif`;
        const bodyLines = countWrappedLines(NEWSPAPER_COPY.front.boxBody, boxTextW);
        const scriptH = W * 0.05;
        const dBoxH = (padOut + padIn) * 2 + scriptH + W * 0.012 + bodyLines * boxBodyLH;

        ctx.fillStyle = ink;
        ctx.fillRect(colX, dBoxY, colW, dBoxH);
        ctx.strokeStyle = paperTone;
        ctx.lineWidth = Math.max(1.2, W * 0.0024);
        ctx.strokeRect(colX + padOut, dBoxY + padOut, colW - padOut * 2, dBoxH - padOut * 2);

        ctx.fillStyle = paperTone;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = `400 ${Math.round(W * 0.05)}px "Great Vibes", Georgia, cursive`;
        ctx.fillText(NEWSPAPER_COPY.front.boxScriptTitle, colX + colW / 2, dBoxY + padOut + padIn * 0.8, colW * 0.86);

        ctx.textAlign = 'left';
        ctx.font = `400 ${boxBodyFont}px "Playfair Display", Georgia, serif`;
        wrapTextBlock(NEWSPAPER_COPY.front.boxBody, colX + padOut + padIn, dBoxY + padOut + padIn + scriptH + W * 0.008, boxTextW, boxBodyLH, dBoxY + dBoxH - padOut);

        // Old Roll Heading + Intro positioned cleanly right beneath Free Studio box
        ctx.fillStyle = ink;
        ctx.font = `400 ${Math.round(W * 0.0195)}px "Rye", "Playfair Display", Georgia, serif`;
        const rollY = dBoxY + dBoxH + H * 0.014;
        ctx.fillText((tplMeta.locationText || 'OLD ROLL FILM').toUpperCase(), colX, rollY, colW);
        ctx.strokeStyle = ink;
        ctx.lineWidth = Math.max(1, W * 0.0018);
        ctx.beginPath();
        ctx.moveTo(colX, rollY + W * 0.026);
        ctx.lineTo(colX + colW, rollY + W * 0.026);
        ctx.stroke();

        ctx.font = `italic 400 ${Math.round(W * 0.0124)}px "Playfair Display", Georgia, serif`;
        ctx.globalAlpha = 0.85;
        const introEndY = wrapTextBlock(NEWSPAPER_COPY.front.rollIntro, colX, rollY + W * 0.034, colW, W * 0.0148, colBotY - H * 0.16);
        ctx.globalAlpha = 1;

        // Measure bottom BULLETIN block from colBotY upwards so it aligns flush at bottom like live flex
        const filmFont = Math.round(W * 0.0126);
        const filmLH = W * 0.0148;
        ctx.font = `400 ${filmFont}px "Playfair Display", Georgia, serif`;
        const filmLines = countWrappedLines(NEWSPAPER_COPY.front.filmBody, colW);
        const bulletBlockH = W * 0.024 + filmLines * filmLH;
        const bulletTopY = colBotY - bulletBlockH;

        const camBoxTop = introEndY + H * 0.006;
        const camMaxH = Math.min(H * 0.532 * 0.38, Math.max(H * 0.08, bulletTopY - camBoxTop - H * 0.008));
        const camCenterY = camBoxTop + (bulletTopY - camBoxTop - camMaxH) / 2;
        if (!drawInkEngraving(ctx, newspaperImgs?.bellowsCam, colX + colW * 0.13, camCenterY, colW * 0.74, camMaxH)) {
          drawEtchedBellowsCamera(ctx, colX + colW * 0.11, camCenterY, colW * 0.78, camMaxH, ink, paperTone);
        }

        ctx.beginPath();
        ctx.moveTo(colX, bulletTopY);
        ctx.lineTo(colX + colW, bulletTopY);
        ctx.stroke();
        ctx.font = `700 ${Math.round(W * 0.0122)}px "Space Mono", monospace`;
        ctx.fillText(NEWSPAPER_COPY.front.filmBullet, colX, bulletTopY + W * 0.006, colW);
        ctx.font = `400 ${filmFont}px "Playfair Display", Georgia, serif`;
        ctx.globalAlpha = 0.92;
        wrapTextBlock(NEWSPAPER_COPY.front.filmBody, colX, bulletTopY + W * 0.024, colW, filmLH, colBotY + W * 0.006);
        ctx.globalAlpha = 1;

        // Bottom Double-Bordered Broadsheet Feature Box ("POSE. STUDIO EDITIONS" + Movie Camera)
        const fBoxX = compX + W * 0.06;
        const fBoxY = compY + H * 0.796;
        const fBoxW = W * 0.88;
        const fBoxH = H * 0.17;
        drawDoubleBox(fBoxX, fBoxY, fBoxW, fBoxH, W * 0.0048);

        const fInnerPadX = fBoxW * 0.028;
        const fInnerPadY = fBoxH * 0.095;
        const fInnerW = fBoxW - fInnerPadX * 2;
        const fInnerH = fBoxH - fInnerPadY * 2;
        const mvW = fInnerW * 0.23;
        const leftAreaW = fInnerW - mvW - fInnerW * 0.022;
        const fInX = fBoxX + fInnerPadX;
        const fInY = fBoxY + fInnerPadY;

        ctx.font = `400 ${Math.round(W * 0.028)}px "Rye", "Playfair Display", Georgia, serif`;
        ctx.fillText(NEWSPAPER_COPY.front.footerTitle, fInX, fInY, leftAreaW);
        ctx.beginPath();
        ctx.moveTo(fInX, fInY + W * 0.036);
        ctx.lineTo(fInX + leftAreaW, fInY + W * 0.036);
        ctx.stroke();

        const colGap = leftAreaW * 0.03;
        const colEachW = (leftAreaW - colGap) / 2;
        const colTopY = fInY + W * 0.044;
        ctx.font = `400 ${Math.round(W * 0.0118)}px "Playfair Display", Georgia, serif`;
        ctx.globalAlpha = 0.92;
        wrapTextBlock(NEWSPAPER_COPY.front.footerCol1, fInX, colTopY, colEachW, W * 0.0138, fBoxY + fBoxH - fInnerPadY * 0.5);
        ctx.font = `700 ${Math.round(W * 0.0108)}px "Space Mono", monospace`;
        ctx.fillText(NEWSPAPER_COPY.front.footerCol2Title, fInX + colEachW + colGap, colTopY, colEachW);
        ctx.font = `400 ${Math.round(W * 0.0118)}px "Playfair Display", Georgia, serif`;
        wrapTextBlock(NEWSPAPER_COPY.front.footerCol2, fInX + colEachW + colGap, colTopY + W * 0.015, colEachW, W * 0.0138, fBoxY + fBoxH - fInnerPadY * 0.5);
        ctx.globalAlpha = 1;

        const mvX = fInX + leftAreaW + fInnerW * 0.022;
        if (!drawInkEngraving(ctx, newspaperImgs?.typewriter, mvX, fInY, mvW, fInnerH * 0.84)) {
          drawEtchedTypewriter(ctx, mvX, fInY, mvW, fInnerH * 0.84, ink, paperTone);
        }
        ctx.textAlign = 'center';
        ctx.globalAlpha = 0.8;
        ctx.font = `italic 400 ${Math.round(W * 0.0108)}px "Playfair Display", Georgia, serif`;
        ctx.fillText(NEWSPAPER_COPY.front.footerFigCaption, mvX + mvW / 2, fInY + fInnerH * 0.88, mvW);
        ctx.textAlign = 'left';
        ctx.globalAlpha = 1;
      } else {
        // Fallback folio bar for non-newspaper layouts using newspaper theme
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(compX + padX, compY + H * 0.925);
        ctx.lineTo(compX + W - padX, compY + H * 0.925);
        ctx.stroke();
        ctx.textAlign = 'left';
        ctx.font = `600 ${Math.round(W * 0.019)}px "Space Mono", monospace`;
        ctx.fillText('POSE. DIGITAL SELF-PHOTO STUDIO', compX + padX, compY + H * 0.94);
        ctx.textAlign = 'right';
        ctx.fillText('PRINTED IN 300 DPI', compX + W - padX, compY + H * 0.94);
      }
    }
  } else if (variant === 'wanted') {
    // Charred burnt edge vignette overlay matching live Wanted Poster
    ctx.save();
    ctx.translate(compX + W * 0.5, compY + H * 0.48);
    ctx.scale(1, H / Math.max(1, W));
    const vigR = W * 0.72;
    const vig = ctx.createRadialGradient(0, 0, vigR * 0.48, 0, 0, vigR);
    vig.addColorStop(0, 'rgba(28,16,8,0)');
    vig.addColorStop(0.55, 'rgba(74,48,26,0.28)');
    vig.addColorStop(1, 'rgba(28,16,8,0.82)');
    ctx.fillStyle = vig;
    ctx.fillRect(-W, -H, W * 2, H * 2);
    ctx.restore();

    // Distressed dry-brush grunge border around active Wanted slot(s)
    (effectiveSlots || []).forEach((slot) => {
      if (slot?.deleted) return;
      const bx = compX + (slot.x - 0.026) * W;
      const by = compY + (slot.y - 0.022) * H;
      const bw = (slot.w + 0.052) * W;
      const bh = (slot.h + 0.044) * H;

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(bw / 200, bh / 200);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 3.5;
      ctx.globalAlpha = 0.88;
      ctx.strokeRect(8, 8, 184, 184);
      ctx.fillStyle = ink;
      WANTED_GRUNGE_SPECKS.forEach((sp) => {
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
        ctx.globalAlpha = sp.alpha;
        ctx.fillRect(rx, ry, rw, rh);
      });
      ctx.restore();
    });

    // Top WANTED + DEAD or ALIVE
    const topY = compY + H * 0.042;
    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const wantedSize = Math.round(W * 0.156);
    ctx.font = `400 ${wantedSize}px "Rye", "Playfair Display", Georgia, serif`;
    ctx.fillText((tplMeta.masthead || 'WANTED').toUpperCase(), compX + W / 2, topY, W * 0.94);

    const headlineStr = tplMeta.headline || 'DEAD or ALIVE';
    const orMatch = headlineStr.match(/^(.*?)\s+(or)\s+(.*)$/i);
    const deadY = topY + wantedSize + W * 0.016;
    const deadSize = Math.round(W * 0.088);
    if (orMatch) {
      const p1 = `${orMatch[1].toUpperCase()} `;
      const pOr = orMatch[2].toLowerCase();
      const p2 = ` ${orMatch[3].toUpperCase()}`;
      ctx.font = `400 ${deadSize}px "Rye", "Playfair Display", Georgia, serif`;
      const w1 = ctx.measureText(p1).width;
      const w2 = ctx.measureText(p2).width;
      const orSize = Math.round(deadSize * 0.74);
      ctx.font = `400 ${orSize}px "Rye", "Playfair Display", Georgia, serif`;
      const wOr = ctx.measureText(pOr).width;
      const totalW = Math.min(W * 0.94, w1 + wOr + w2);
      const scaleF = totalW / Math.max(1, w1 + wOr + w2);
      let cx = compX + W / 2 - totalW / 2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      const midY = deadY + deadSize * 0.5;
      ctx.font = `400 ${Math.round(deadSize * scaleF)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText(p1, cx, midY);
      cx += w1 * scaleF;
      ctx.font = `400 ${Math.round(orSize * scaleF)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText(pOr, cx, midY);
      cx += wOr * scaleF;
      ctx.font = `400 ${Math.round(deadSize * scaleF)}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText(p2, cx, midY);
    } else {
      ctx.font = `400 ${deadSize}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText(headlineStr.toUpperCase(), compX + W / 2, deadY, W * 0.94);
    }

    // Bottom REWARD + Bounty Amount
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const hasLoc = Boolean(tplMeta.locationText);
    const amtSize = Math.round(W * 0.095);
    const rewSize = Math.round(W * 0.084);
    const botBaseY = compY + H * 0.952;
    if (hasLoc) {
      ctx.font = `400 ${amtSize}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText(tplMeta.locationText.toUpperCase(), compX + W / 2, botBaseY, W * 0.94);
      ctx.font = `400 ${rewSize}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText((tplMeta.subheadline || 'REWARD').toUpperCase(), compX + W / 2, botBaseY - amtSize - W * 0.018, W * 0.94);
    } else {
      ctx.font = `400 ${rewSize}px "Rye", "Playfair Display", Georgia, serif`;
      ctx.fillText((tplMeta.subheadline || 'REWARD').toUpperCase(), compX + W / 2, botBaseY, W * 0.94);
    }
  } else if (variant === 'receipt') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(W * 0.056)}px "Space Mono", monospace`;
    ctx.fillText((tplMeta.masthead || 'RECEIPT PHOTOBOOTH').toUpperCase(), compX + W / 2, compY + H * 0.052, W * 0.84);
    ctx.globalAlpha = 0.75;
    ctx.font = `500 ${Math.round(W * 0.028)}px "Space Mono", monospace`;
    ctx.fillText(`${userDate || ''} • ${tplMeta.subheadline || 'POSE STUDIO'}`, compX + W / 2, compY + H * 0.088, W * 0.84);
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = Math.max(1.5, W * 0.003);
    ctx.beginPath();
    ctx.moveTo(compX + W * 0.08, compY + H * 0.116);
    ctx.lineTo(compX + W * 0.92, compY + H * 0.116);
    ctx.moveTo(compX + W * 0.08, compY + H * 0.884);
    ctx.lineTo(compX + W * 0.92, compY + H * 0.884);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.font = `700 ${Math.round(W * 0.036)}px "Space Mono", monospace`;
    ctx.fillText((tplMeta.headline || 'THANK YOU! HAVE A NICE DAY').toUpperCase(), compX + W / 2, compY + H * 0.925, W * 0.84);
  } else if (variant === 'postcard') {
    if (layout.aspectRatio === '3 / 2') {
      const divX = compX + W * 0.56;
      const textStartX = divX + W * 0.035;
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = Math.max(1.5, W * 0.0022);
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.moveTo(divX, compY + H * 0.1);
      ctx.lineTo(divX, compY + H * 0.9);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Air Mail Stamp top-right aligned cleanly inside 56%..95% box
      const stW = W * 0.105;
      const stH = W * 0.13;
      const stX = compX + W * 0.95 - stW;
      const stY = compY + H * 0.116;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(stX, stY, stW, stH);
      ctx.strokeStyle = muted;
      ctx.lineWidth = Math.max(2, W * 0.003);
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(stX, stY, stW, stH);
      ctx.setLineDash([]);
      ctx.fillStyle = muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(W * 0.015)}px "Space Mono", monospace`;
      ctx.fillText('AIR MAIL', stX + stW / 2, stY + stH * 0.35, stW * 0.88);
      ctx.fillStyle = ink;
      ctx.font = `900 ${Math.round(W * 0.022)}px "Playfair Display", serif`;
      ctx.fillText('50¢', stX + stW / 2, stY + stH * 0.66, stW * 0.88);

      // Wrap helper so masthead & headline NEVER collide into Air Mail Stamp
      const wrapPostcardLines = (txt, sx, sy, maxW, lineH) => {
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        let line = '';
        let cy = sy;
        const words = (txt || '').split(' ');
        for (let i = 0; i < words.length; i++) {
          const t = line ? `${line} ${words[i]}` : words[i];
          if (ctx.measureText(t).width > maxW && line) {
            ctx.fillText(line, sx, cy, maxW);
            cy += lineH;
            line = words[i];
          } else {
            line = t;
          }
        }
        if (line) {
          ctx.fillText(line, sx, cy, maxW);
          cy += lineH;
        }
        return cy;
      };

      const maxHeadW = Math.max(W * 0.15, stX - textStartX - W * 0.018);
      ctx.fillStyle = muted;
      const mastSize = Math.round(W * 0.022);
      ctx.font = `700 ${mastSize}px "Space Mono", monospace`;
      const afterMastY = wrapPostcardLines((tplMeta.masthead || 'PAR AVION').toUpperCase(), textStartX, stY, maxHeadW, mastSize * 1.25);

      ctx.fillStyle = ink;
      const headSize = Math.round(W * 0.034);
      ctx.font = `700 ${headSize}px "Playfair Display", serif`;
      wrapPostcardLines(tplMeta.headline || 'POST CARD', textStartX, afterMastY + W * 0.008, maxHeadW, headSize * 1.15);

      // Bottom destination, note & address lines
      const maxBodyW = W * 0.34;
      ctx.fillStyle = muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.font = `600 ${Math.round(W * 0.022)}px "Space Mono", monospace`;
      ctx.fillText((tplMeta.subheadline || 'MANILA, PHILIPPINES').toUpperCase(), textStartX, compY + H * 0.54, maxBodyW);

      ctx.fillStyle = ink;
      const noteSize = Math.round(W * 0.03);
      ctx.font = `600 ${noteSize}px "Caveat", cursive`;
      wrapPostcardLines(tplMeta.locationText || 'Wish you were here!', textStartX, compY + H * 0.60, maxBodyW, noteSize * 1.2);

      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(1, W * 0.002);
      ctx.globalAlpha = 0.3;
      [0.72, 0.79, 0.86].forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(textStartX, compY + H * ly);
        ctx.lineTo(compX + W * 0.94, compY + H * ly);
        ctx.stroke();
      });
    } else {
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillStyle = muted;
      ctx.font = `700 ${Math.round(W * 0.034)}px "Space Mono", monospace`;
      ctx.fillText(`✈ ${(tplMeta.masthead || 'POST CARD').toUpperCase()}`, compX + W * 0.07, compY + H * 0.06, W * 0.54);
      ctx.textAlign = 'right';
      ctx.fillStyle = ink;
      ctx.font = `500 ${Math.round(W * 0.026)}px "Space Mono", monospace`;
      ctx.fillText(tplMeta.subheadline || userDate || '', compX + W * 0.93, compY + H * 0.06, W * 0.32);
    }
  } else if (variant === 'editorial_cover') {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    const edSize = Math.round(W * 0.16);
    ctx.font = `900 ${edSize}px "Playfair Display", Georgia, serif`;
    ctx.fillText((tplMeta.masthead || 'ATELIER').toUpperCase(), compX + W / 2, compY + H * 0.022, W * 0.88);
    ctx.fillStyle = muted;
    ctx.font = `600 ${Math.round(W * 0.022)}px "Space Mono", monospace`;
    ctx.fillText((tplMeta.subheadline || 'SPECIAL EDITION').toUpperCase(), compX + W / 2, compY + H * 0.022 + edSize * 1.02, W * 0.88);
  } else if (variant === 'digicam') {
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(compX + W * 0.095, compY + H * 0.075, W * 0.011, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.font = `700 ${Math.round(W * 0.028)}px "Space Mono", monospace`;
    ctx.fillText(tplMeta.masthead || '4.0MP', compX + W * 0.118, compY + H * 0.075, W * 0.36);
    ctx.textAlign = 'right';
    ctx.font = `600 ${Math.round(W * 0.026)}px "Space Mono", monospace`;
    ctx.fillText(tplMeta.subheadline || 'FLASH ON', compX + W * 0.91, compY + H * 0.075, W * 0.36);

    // Metallic D-Pad matching preview
    const dR = W * 0.11;
    const dX = compX + W * 0.23;
    const dY = compY + H * 0.8;
    ctx.strokeStyle = 'rgba(100,116,139,0.75)';
    ctx.lineWidth = Math.max(2, W * 0.005);
    ctx.fillStyle = 'rgba(226,232,240,0.85)';
    ctx.beginPath();
    ctx.arc(dX, dY, dR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(dX, dY, dR * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Two round metallic function buttons above filename
    const bR = W * 0.035;
    [compX + W * 0.77, compX + W * 0.865].forEach((bx) => {
      ctx.fillStyle = '#E2E8F0';
      ctx.strokeStyle = 'rgba(100,116,139,0.6)';
      ctx.lineWidth = Math.max(1.5, W * 0.003);
      ctx.beginPath();
      ctx.arc(bx, compY + H * 0.765, bR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = ink;
    ctx.textAlign = 'right';
    ctx.font = `700 ${Math.round(W * 0.024)}px "Space Mono", monospace`;
    ctx.fillText(tplMeta.headline || 'DCIM_0418.JPG', compX + W * 0.88, compY + H * 0.835, W * 0.45);
  } else if (variant === 'ticket') {
    const isBoardingPass = layout.aspectRatio === '3 / 2';
    ctx.strokeStyle = muted;
    ctx.lineWidth = Math.max(1.5, W * 0.0022);
    if (isBoardingPass) {
      // Top Boarding Header strictly inside y: 3.5%..20% (clears slots at y: 23%)
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ink;
      ctx.font = `900 ${Math.round(W * 0.024)}px "Space Mono", monospace`;
      ctx.fillText(`★ ${(tplMeta.masthead || 'BOARDING PASS • POSE AIRWAYS').toUpperCase()}`, compX + W * 0.055, compY + H * 0.092, W * 0.7);
      ctx.fillStyle = muted;
      ctx.font = `600 ${Math.round(W * 0.0155)}px "Space Mono", monospace`;
      ctx.fillText((tplMeta.subheadline || 'GATE B12 • FIRST CLASS MEMORIES').toUpperCase(), compX + W * 0.055, compY + H * 0.148, W * 0.7);

      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(compX + W * 0.055, compY + H * 0.2);
      ctx.lineTo(compX + W * 0.755, compY + H * 0.2);
      ctx.stroke();

      // Bottom Route & Date beneath slots
      ctx.font = `600 ${Math.round(W * 0.016)}px "Space Mono", monospace`;
      ctx.fillText((tplMeta.headline || 'MNL ✈ TYO').toUpperCase(), compX + W * 0.055, compY + H * 0.935, W * 0.34);
      ctx.textAlign = 'right';
      ctx.fillText((userDate || 'POSE. AIRWAYS').toUpperCase(), compX + W * 0.755, compY + H * 0.935, W * 0.34);

      // Right Tear-Off Stub Column
      const stubDivX = compX + W * 0.775;
      ctx.beginPath();
      ctx.moveTo(stubDivX, compY + H * 0.06);
      ctx.lineTo(stubDivX, compY + H * 0.94);
      ctx.stroke();
      ctx.setLineDash([]);

      const stX = stubDivX + W * 0.022;
      const stW = W * 0.153;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = muted;
      ctx.font = `700 ${Math.round(W * 0.014)}px "Space Mono", monospace`;
      ctx.fillText('BOARDING', stX, compY + H * 0.075, stW);
      ctx.fillStyle = ink;
      ctx.font = `900 ${Math.round(W * 0.022)}px "Space Mono", monospace`;
      ctx.fillText((tplMeta.headline || 'MNL ✈ TYO').toUpperCase(), stX, compY + H * 0.145, stW);
      ctx.fillStyle = muted;
      ctx.font = `600 ${Math.round(W * 0.013)}px "Space Mono", monospace`;
      ctx.fillText((userDate || 'FIRST CLASS').toUpperCase(), stX, compY + H * 0.22, stW);

      drawBarcode(ctx, stX, compY + H * 0.72, stW, H * 0.19, ink);
    } else {
      // Portrait Cinema Ticket strictly above slots (y: 2.2%..12.6% < 14.5%)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = ink;
      ctx.font = `900 ${Math.round(W * 0.036)}px "Space Mono", monospace`;
      ctx.fillText(`★ ${(tplMeta.masthead || 'ADMIT ONE • CINEMA TICKET').toUpperCase()} ★`, compX + W / 2, compY + H * 0.056, W * 0.88);
      ctx.fillStyle = muted;
      ctx.font = `600 ${Math.round(W * 0.019)}px "Space Mono", monospace`;
      ctx.fillText((tplMeta.subheadline || 'ROW A • SEAT 04 • SERIES 1998').toUpperCase(), compX + W / 2, compY + H * 0.095, W * 0.88);

      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(compX + W * 0.06, compY + H * 0.126);
      ctx.lineTo(compX + W * 0.94, compY + H * 0.126);
      ctx.moveTo(compX + W * 0.06, compY + H * 0.838);
      ctx.lineTo(compX + W * 0.94, compY + H * 0.838);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bottom Cinema Ticket Stub (y: 83.8%..96.3% > 81.5% slot bottom)
      ctx.fillStyle = ink;
      ctx.font = `700 ${Math.round(W * 0.028)}px "Space Mono", monospace`;
      ctx.fillText(`★ ${(tplMeta.headline || 'MIDNIGHT FEATURE').toUpperCase()} ★`, compX + W / 2, compY + H * 0.885, W * 0.88);
      ctx.fillStyle = muted;
      ctx.globalAlpha = 0.85;
      ctx.font = `600 ${Math.round(W * 0.017)}px "Space Mono", monospace`;
      ctx.fillText((userDate || 'NO. 00842 • POSE. CINEMA').toUpperCase(), compX + W / 2, compY + H * 0.928, W * 0.88);
    }
  } else if (variant === 'polaroid_card') {
    const labelStr = caption || userDate;
    const chinSlot = (layout.id === 'polaroid_staggered' ? layout.slots[layout.slots.length - 1] : layout.slots[0]) || layout.slots[0];
    if (labelStr && chinSlot) {
      const chinMat = getPolaroidMatBox(chinSlot, false);
      const chinCenterY = ((chinSlot.y + chinSlot.h) + (chinMat.y + chinMat.h)) / 2;
      ctx.fillStyle = ink;
      ctx.globalAlpha = 0.85;
      ctx.font = `600 ${Math.round(W * (layout.id === 'polaroid_staggered' ? 0.036 : 0.044))}px "Caveat", cursive`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        labelStr,
        compX + W * (chinMat.x + chinMat.w / 2),
        compY + H * chinCenterY,
        W * (chinMat.w - 0.04)
      );
    }
  } else if (variant === 'taped_strip') {
    // Semi-translucent off-white masking tape pinning top of the 3-cut strip
    ctx.save();
    ctx.translate(compX + W * 0.5, compY + H * 0.048);
    ctx.rotate((-1.5 * Math.PI) / 180);
    const tapeW = W * 0.3;
    const tapeH = H * 0.046;
    ctx.fillStyle = 'rgba(247, 243, 232, 0.78)';
    ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = Math.max(1, W * 0.002);
    ctx.strokeRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
    ctx.restore();
  } else if (variant === 'scrapbook_botanical') {
    // Draped folded pale sage-blue chiffon ribbon across top
    if (scrapbookImgs?.ribbon) {
      drawContainImageRotated(ctx, scrapbookImgs.ribbon, compX + W * 0.06, compY - H * 0.02, W * 0.96, H * 0.32, 5, true);
    }

    // Bottom-center pressed blue thistle sprig overlapping lower Polaroid
    if (scrapbookImgs?.thistle) {
      drawContainImageRotated(ctx, scrapbookImgs.thistle, compX + W * 0.38, compY + H * 0.53, W * 0.19, H * 0.31, 8, true);
    }

    // Sage masking tape pinning bottom stem
    ctx.save();
    ctx.fillStyle = 'rgba(173, 198, 173, 0.85)';
    ctx.fillRect(compX + W * 0.435, compY + H * 0.77, W * 0.11, H * 0.034);
    ctx.restore();

    // Cursive memory quote pinned bottom-left over white gouache stroke
    ctx.save();
    ctx.translate(compX + W * 0.09, compY + H * 0.675);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.fillStyle = ink;
    const qSize = Math.round(W * 0.05);
    ctx.font = `400 ${qSize}px "Great Vibes", cursive`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const qWords = (caption || tplMeta.headline || 'Remember the memories you love most.').split(' ');
    let qLine = '';
    let qY = 0;
    const maxQW = W * 0.4;
    qWords.forEach((wd) => {
      const test = qLine ? `${qLine} ${wd}` : wd;
      if (ctx.measureText(test).width > maxQW && qLine) {
        ctx.fillText(qLine, 0, qY, maxQW);
        qY += qSize * 1.15;
        qLine = wd;
      } else {
        qLine = test;
      }
    });
    if (qLine) ctx.fillText(qLine, 0, qY, maxQW);
    ctx.restore();
  } else if (variant === 'receipt_tracklist') {
    const padX = W * 0.09;
    const rows = (tplMeta.locationText || '01 GOLDEN HOUR   03:31 | 02 MEMORIES   04:00 | TOTAL   04:23')
      .split('|')
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 4);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `900 ${Math.round(W * 0.088)}px "Inter", sans-serif`;
    ctx.fillText((tplMeta.masthead || 'SUMMER GO CRAZY').toUpperCase(), compX + W / 2, compY + H * 0.052, W * 0.82);

    ctx.font = `700 ${Math.round(W * 0.032)}px "Space Mono", monospace`;
    ctx.fillText((tplMeta.subheadline || 'TRACK ORDER').toUpperCase(), compX + W / 2, compY + H * 0.092, W * 0.82);
    ctx.globalAlpha = 0.65;
    ctx.font = `500 ${Math.round(W * 0.025)}px "Space Mono", monospace`;
    ctx.fillText(userDate || '', compX + W / 2, compY + H * 0.118, W * 0.82);
    ctx.globalAlpha = 1;

    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.2, W * 0.0028);
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(compX + padX, compY + H * 0.136);
    ctx.lineTo(compX + W - padX, compY + H * 0.136);
    ctx.moveTo(compX + padX, compY + H * 0.258);
    ctx.lineTo(compX + W - padX, compY + H * 0.258);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // Receipt Track Rows
    ctx.textAlign = 'left';
    ctx.font = `600 ${Math.round(W * 0.026)}px "Space Mono", monospace`;
    rows.forEach((row, rIdx) => {
      const ry = compY + H * (0.155 + rIdx * 0.026);
      ctx.globalAlpha = rIdx === rows.length - 1 ? 1 : 0.82;
      ctx.fillText(row.toUpperCase(), compX + padX, ry, W - padX * 2);
    });
    ctx.globalAlpha = 1;

    // Footer Colophon + Deterministic QR Grid
    ctx.textAlign = 'center';
    ctx.globalAlpha = 0.75;
    ctx.font = `400 ${Math.round(W * 0.021)}px "Playfair Display", Georgia, serif`;
    ctx.fillText('Crafted for the moment. Simple, effortless, timeless.', compX + W / 2, compY + H * 0.798, W * 0.82);
    ctx.globalAlpha = 1;
    ctx.font = `700 ${Math.round(W * 0.021)}px "Space Mono", monospace`;
    ctx.fillText('ALL RIGHTS RESERVED', compX + W / 2, compY + H * 0.826, W * 0.82);

    const qrSize = W * 0.15;
    const qrX = compX + W / 2 - qrSize / 2;
    const qrY = compY + H * 0.848;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX - 3, qrY - 3, qrSize + 6, qrSize + 6);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = Math.max(1, W * 0.002);
    ctx.strokeRect(qrX - 3, qrY - 3, qrSize + 6, qrSize + 6);
    const cellSz = qrSize / 9;
    ctx.fillStyle = ink;
    RECEIPT_QR_MATRIX.forEach((row, ry) => {
      row.forEach((bit, rx) => {
        if (bit) {
          ctx.fillRect(qrX + rx * cellSz, qrY + ry * cellSz, Math.ceil(cellSz), Math.ceil(cellSz));
        }
      });
    });

    ctx.font = `700 ${Math.round(W * 0.028)}px "Space Mono", monospace`;
    ctx.fillText((tplMeta.headline || 'THE ART OF THE MOMENT').toUpperCase(), compX + W / 2, compY + H * 0.96, W * 0.82);
  } else if (variant === 'gazette') {
    const padX = W * 0.07;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, W * 0.0022);
    ctx.beginPath();
    ctx.moveTo(compX + padX, compY + H * 0.028);
    ctx.lineTo(compX + W - padX, compY + H * 0.028);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = ink;
    ctx.font = `400 ${Math.round(W * 0.088)}px "UnifrakturMaguntia", "Playfair Display", Georgia, serif`;
    ctx.fillText(tplMeta.masthead || 'The Celebration News', compX + W / 2, compY + H * 0.082, W - padX * 2);

    ctx.font = `600 ${Math.round(W * 0.024)}px "Playfair Display", Georgia, serif`;
    ctx.fillText((tplMeta.headline || 'CELEBRATING THE STORY OF US').toUpperCase(), compX + W / 2, compY + H * 0.136, W - padX * 2);

    ctx.beginPath();
    ctx.moveTo(compX + padX, compY + H * 0.156);
    ctx.lineTo(compX + W - padX, compY + H * 0.156);
    ctx.moveTo(compX + padX, compY + H * 0.183);
    ctx.lineTo(compX + W - padX, compY + H * 0.183);
    ctx.stroke();

    ctx.globalAlpha = 0.8;
    ctx.font = `600 ${Math.round(W * 0.019)}px "Space Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.fillText((tplMeta.subheadline || 'SPECIAL EDITION').toUpperCase(), compX + padX, compY + H * 0.17, W * 0.56);
    ctx.textAlign = 'right';
    ctx.fillText(userDate || '', compX + W - padX, compY + H * 0.17, W * 0.28);
    ctx.globalAlpha = 1;

    // Lower-right Crossword + Milestones
    const rX = compX + W * 0.475;
    const rW = W * 0.455;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${Math.round(W * 0.024)}px "Playfair Display", Georgia, serif`;
    ctx.fillText((tplMeta.locationText || 'THE JOURNEY OF US').toUpperCase(), rX, compY + H * 0.625, rW);
    ctx.beginPath();
    ctx.moveTo(rX, compY + H * 0.65);
    ctx.lineTo(rX + rW, compY + H * 0.65);
    ctx.stroke();

    const cwSize = rW * 0.78;
    const cwX = rX;
    const cwY = compY + H * 0.665;
    const cwCell = cwSize / 6;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cwX, cwY, cwSize, cwSize);
    ctx.strokeRect(cwX, cwY, cwSize, cwSize);
    GAZETTE_CROSSWORD_CELLS.forEach((row, ry) => {
      row.forEach((ch, rx) => {
        const cx = cwX + rx * cwCell;
        const cy = cwY + ry * cwCell;
        if (ch === '#') {
          ctx.fillStyle = ink;
          ctx.fillRect(cx, cy, cwCell, cwCell);
        } else {
          ctx.fillStyle = '#FAF8F4';
          ctx.fillRect(cx, cy, cwCell, cwCell);
          ctx.strokeStyle = 'rgba(0,0,0,0.28)';
          ctx.lineWidth = Math.max(1, W * 0.0014);
          ctx.strokeRect(cx, cy, cwCell, cwCell);
          ctx.fillStyle = ink;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.font = `700 ${Math.round(W * 0.018)}px "Space Mono", monospace`;
          ctx.fillText(ch, cx + cwCell / 2, cy + cwCell / 2);
        }
      });
    });

    // Bottom 4-stat Milestone Row matching editorial spread
    const msY = compY + H * 0.875;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.2, W * 0.002);
    ctx.beginPath();
    ctx.moveTo(rX, msY);
    ctx.lineTo(rX + rW, msY);
    ctx.stroke();
    const localParts = getLocalDateParts();
    [
      { v: localParts.day, l: 'DAY' },
      { v: '300', l: 'DPI' },
      { v: localParts.month, l: 'MO' },
      { v: localParts.yy, l: 'YR' },
    ].forEach((st, idx) => {
      const sx = rX + (rW / 4) * (idx + 0.5);
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = `700 ${Math.round(W * 0.032)}px "Playfair Display", Georgia, serif`;
      ctx.fillText(st.v, sx, msY + H * 0.012);
      ctx.globalAlpha = 0.65;
      ctx.font = `500 ${Math.round(W * 0.013)}px "Space Mono", monospace`;
      ctx.fillText(st.l, sx, msY + H * 0.04);
      ctx.globalAlpha = 1;
    });
  } else if (variant === 'calendar') {
    const cal = getCalendarGridData();
    const padX = W * 0.07;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(1.5, W * 0.0022);
    ctx.beginPath();
    ctx.moveTo(compX + padX, compY + H * 0.118);
    ctx.lineTo(compX + W - padX, compY + H * 0.118);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.font = `900 ${Math.round(W * 0.078)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(cal.monthName, compX + padX, compY + H * 0.105, W * 0.56);

    ctx.textAlign = 'right';
    ctx.font = `700 ${Math.round(W * 0.044)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(cal.year, compX + W - padX, compY + H * 0.085, W * 0.3);
    ctx.fillStyle = muted;
    ctx.font = `600 ${Math.round(W * 0.017)}px "Space Mono", monospace`;
    ctx.fillText((tplMeta.masthead || 'MONTHLY EDITION').toUpperCase(), compX + W - padX, compY + H * 0.108, W * 0.36);

    // 7-column live calendar grid
    const gridLeft = compX + padX;
    const gridW = W - padX * 2;
    const colW = gridW / 7;
    const headerY = compY + H * 0.605;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = muted;
    ctx.font = `700 ${Math.round(W * 0.02)}px "Space Mono", monospace`;
    cal.weekdayHeaders.forEach((wd, colIdx) => {
      ctx.fillText(wd, gridLeft + colW * (colIdx + 0.5), headerY);
    });

    const numRows = Math.ceil(cal.cells.length / 7);
    const gridTopY = compY + H * 0.642;
    const rowStep = (H * 0.255) / Math.max(1, numRows);
    cal.cells.forEach((cell, idx) => {
      if (!cell) return;
      const col = idx % 7;
      const row = Math.floor(idx / 7);
      const cx = gridLeft + colW * (col + 0.5);
      const cy = gridTopY + rowStep * (row + 0.45);
      if (cell.isToday) {
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(cx, cy, W * 0.026, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = theme.bgColor || '#FAF9F5';
        ctx.font = `700 ${Math.round(W * 0.025)}px "Playfair Display", Georgia, serif`;
      } else {
        ctx.fillStyle = ink;
        ctx.font = `500 ${Math.round(W * 0.025)}px "Playfair Display", Georgia, serif`;
      }
      ctx.fillText(String(cell.day), cx, cy);
    });

    // Bottom schedule divider
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.moveTo(compX + padX, compY + H * 0.916);
    ctx.lineTo(compX + W - padX, compY + H * 0.916);
    ctx.stroke();
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = ink;
    ctx.font = `600 ${Math.round(W * 0.02)}px "Space Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText((tplMeta.headline || 'SCHEDULE & HIGHLIGHTS').toUpperCase(), compX + padX, compY + H * 0.936, W * 0.56);
    ctx.textAlign = 'right';
    ctx.fillText(userDate || '', compX + W - padX, compY + H * 0.936, W * 0.3);
    ctx.globalAlpha = 1;
  } else if (variant === 'ig_feed') {
    const padX = W * 0.055;
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;

    // Top Instagram header bar
    ctx.lineWidth = Math.max(2, W * 0.004);
    ctx.strokeRect(compX + padX, compY + H * 0.028, W * 0.048, W * 0.036);
    ctx.beginPath();
    ctx.arc(compX + padX + W * 0.024, compY + H * 0.028 + W * 0.018, W * 0.01, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(W * 0.058)}px "Great Vibes", cursive`;
    ctx.fillText('Instagram', compX + W / 2, compY + H * 0.046);

    // Heart & DM icons top right
    ctx.beginPath();
    ctx.arc(compX + W - padX - W * 0.078, compY + H * 0.046, W * 0.017, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(compX + W - padX - W * 0.02, compY + H * 0.046, W * 0.019, 0, Math.PI * 2);
    ctx.stroke();

    // Profile row
    const avR = W * 0.041;
    const avX = compX + padX + avR;
    const avY = compY + H * 0.115;
    const avGrad = ctx.createLinearGradient(avX - avR, avY + avR, avX + avR, avY - avR);
    avGrad.addColorStop(0, '#F59E0B');
    avGrad.addColorStop(0.5, '#EC4899');
    avGrad.addColorStop(1, '#8B5CF6');
    ctx.fillStyle = avGrad;
    ctx.beginPath();
    ctx.arc(avX, avY, avR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(avX, avY, avR * 0.82, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = `700 ${Math.round(W * 0.022)}px "Playfair Display", serif`;
    ctx.fillText('P.', avX, avY + 1);

    ctx.textAlign = 'left';
    ctx.font = `700 ${Math.round(W * 0.031)}px "Inter", sans-serif`;
    ctx.fillText(tplMeta.masthead || 'pose.studio', avX + avR + W * 0.022, avY - H * 0.011, W * 0.6);
    ctx.globalAlpha = 0.65;
    ctx.font = `400 ${Math.round(W * 0.024)}px "Inter", sans-serif`;
    ctx.fillText(tplMeta.subheadline || 'The Best Day Ever', avX + avR + W * 0.022, avY + H * 0.015, W * 0.6);
    ctx.globalAlpha = 1;

    // Bottom engagement row + red heart + bookmark
    const actY = compY + H * 0.754;
    ctx.fillStyle = '#EF4444';
    const hr = W * 0.022;
    const hx = compX + padX + hr;
    ctx.beginPath();
    ctx.arc(hx - hr * 0.45, actY - hr * 0.2, hr * 0.55, 0, Math.PI * 2);
    ctx.arc(hx + hr * 0.45, actY - hr * 0.2, hr * 0.55, 0, Math.PI * 2);
    ctx.moveTo(hx - hr, actY);
    ctx.lineTo(hx, actY + hr);
    ctx.lineTo(hx + hr, actY);
    ctx.fill();

    // Likes & Caption & Blue Hashtags
    ctx.fillStyle = ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = `400 ${Math.round(W * 0.026)}px "Inter", sans-serif`;
    ctx.fillText('Liked by friends and others', compX + padX, compY + H * 0.798, W - padX * 2);

    const handleStr = `${tplMeta.masthead || 'pose.studio'} `;
    ctx.font = `700 ${Math.round(W * 0.025)}px "Inter", sans-serif`;
    const handleW = ctx.measureText(handleStr).width;
    ctx.fillText(handleStr, compX + padX, compY + H * 0.835);
    ctx.font = `400 ${Math.round(W * 0.025)}px "Inter", sans-serif`;
    ctx.fillText(caption || tplMeta.headline || 'Together is our favorite place to be.', compX + padX + handleW, compY + H * 0.835, W - padX * 2 - handleW);

    ctx.fillStyle = muted;
    ctx.font = `400 ${Math.round(W * 0.023)}px "Inter", sans-serif`;
    ctx.fillText(tplMeta.locationText || '#bestdayever #photobooth #pose', compX + padX, compY + H * 0.868, W - padX * 2);

    // Bottom app nav divider + 5 geometric glyphs
    ctx.strokeStyle = 'rgba(0,0,0,0.12)';
    ctx.lineWidth = Math.max(1.5, W * 0.0025);
    ctx.beginPath();
    ctx.moveTo(compX + padX, compY + H * 0.908);
    ctx.lineTo(compX + W - padX, compY + H * 0.908);
    ctx.stroke();

    const navY = compY + H * 0.952;
    const navStep = (W - padX * 2) / 5;
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineWidth = Math.max(2, W * 0.004);
    // Home glyph
    const h0 = compX + padX + navStep * 0.5;
    ctx.fillRect(h0 - W * 0.018, navY - W * 0.012, W * 0.036, W * 0.028);
    // Search glyph
    const h1 = compX + padX + navStep * 1.5;
    ctx.beginPath(); ctx.arc(h1, navY, W * 0.016, 0, Math.PI * 2); ctx.stroke();
    // Plus glyph
    const h2 = compX + padX + navStep * 2.5;
    ctx.strokeRect(h2 - W * 0.018, navY - W * 0.018, W * 0.036, W * 0.036);
    // Reels glyph
    const h3 = compX + padX + navStep * 3.5;
    ctx.strokeRect(h3 - W * 0.018, navY - W * 0.015, W * 0.036, W * 0.03);
    // Avatar dot
    const h4 = compX + padX + navStep * 4.5;
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath(); ctx.arc(h4, navY, W * 0.018, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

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
  opaqueCornerBg = null, // solid corner fill when exporting non-alpha formats (JPG / PDF)
}) {
  try {
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Proceed cleanly if document.fonts is unavailable
  }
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
  const sheetRadius = getEffectiveSheetRadius(theme.sheetBorderRadius ?? 0, compW, compH);

  if (sheetRadius > 0) {
    if (opaqueCornerBg) {
      ctx.fillStyle = opaqueCornerBg;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.save();
    roundRect(ctx, compX, compY, compW, compH, sheetRadius);
    ctx.clip();
  }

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

  // Preload botanical scrapbook assets when needed so both underlay and foreground share them cleanly
  let scrapbookImgs = null;
  if (theme.templateVariant === 'scrapbook_botanical') {
    const [ribbon, envelope, thistle] = await Promise.all([
      loadImageAsync('/assets/scrapbook/ribbon-banner.png'),
      loadImageAsync('/assets/scrapbook/kraft-envelope.png'),
      loadImageAsync('/assets/scrapbook/blue-thistle.png'),
    ]);
    scrapbookImgs = { ribbon, envelope, thistle };
  }

  // Draw Behind-Slot Variant Mats (Taped Strip white strip & Botanical Scrapbook backdrop/envelope)
  // Note: Polaroid mat cards for polaroid_card and scrapbook_botanical are drawn per-slot inside the slot loop
  // right before each slot photo so later Polaroid frames cleanly overlap earlier photos.
  if (theme.templateVariant === 'taped_strip') {
    const sx = compX + compW * 0.245;
    const sy = compY + compH * 0.045;
    const sw = compW * 0.51;
    const sh = compH * 0.885;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
    ctx.shadowBlur = Math.max(10, compW * 0.025);
    ctx.shadowOffsetY = Math.max(4, compW * 0.01);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = Math.max(1.5, compW * 0.0025);
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.restore();
  } else if (theme.templateVariant === 'scrapbook_botanical') {
    // Organic dry-brush white gouache paint strokes left + right
    ctx.save();
    ctx.fillStyle = 'rgba(250, 249, 246, 0.93)';
    const sx = (px) => compX + (px / 400) * compW;
    const sy = (py) => compY + (py / 400) * compH;
    ctx.beginPath();
    [
      [18, 228], [62, 215], [118, 222], [152, 216], [186, 226], [176, 238], [198, 248],
      [184, 260], [205, 270], [182, 288], [195, 300], [158, 314], [126, 308], [92, 318],
      [48, 310], [26, 318], [34, 304], [12, 294], [28, 278], [16, 264], [32, 248],
    ].forEach(([px, py], i) => (i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py))));
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    [
      [235, 122], [268, 112], [305, 118], [348, 110], [386, 122], [374, 134], [392, 146],
      [378, 158], [394, 172], [376, 186], [390, 202], [372, 222], [386, 244], [368, 264],
      [344, 274], [298, 266], [258, 274], [228, 258], [242, 232], [222, 198], [240, 162],
    ].forEach(([px, py], i) => (i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py))));
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Jagged torn pink paper scrap behind Polaroid #2
    ctx.save();
    ctx.translate(compX + compW * 0.87, compY + compH * 0.54);
    ctx.rotate((14 * Math.PI) / 180);
    const pw = compW * 0.2;
    const ph = compH * 0.24;
    ctx.fillStyle = '#D79CA0';
    ctx.beginPath();
    [
      [6, 4], [22, 2], [38, 5], [54, 1], [72, 6], [92, 3], [97, 18], [93, 34], [98, 52],
      [94, 70], [96, 88], [92, 106], [74, 103], [55, 108], [36, 104], [18, 107], [4, 102],
      [8, 82], [3, 62], [7, 42], [2, 22],
    ].forEach(([px, py], i) => {
      const rx = ((px / 100) - 0.5) * pw;
      const ry = ((py / 110) - 0.5) * ph;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    });
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Upper-right dried blue thistle sprig
    if (scrapbookImgs?.thistle) {
      drawContainImageRotated(ctx, scrapbookImgs.thistle, compX + compW * 0.74, compY + compH * 0.29, compW * 0.17, compH * 0.21, -5, false);
    }

    // Photorealistic Kraft Floral Envelope tucked behind upper Polaroid
    if (scrapbookImgs?.envelope) {
      drawContainImageRotated(ctx, scrapbookImgs.envelope, compX - compW * 0.02, compY + compH * 0.27, compW * 0.35, compH * 0.43, -16, true);
    }
  }

  // 3. Render Photo Slots (paired with per-slot Polaroid mats so later Polaroid cards cleanly overlap earlier photos)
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

    if (theme.templateVariant === 'polaroid_card' || theme.templateVariant === 'scrapbook_botanical') {
      const isCompactMat = theme.templateVariant === 'scrapbook_botanical';
      const mat = getPolaroidMatBox(slot, isCompactMat);
      const mx = compX + mat.x * compW;
      const my = compY + mat.y * compH;
      const mw = mat.w * compW;
      const mh = mat.h * compH;
      ctx.save();
      if (mat.rotate) {
        ctx.translate(mx + mw / 2, my + mh / 2);
        ctx.rotate((mat.rotate * Math.PI) / 180);
        ctx.translate(-(mx + mw / 2), -(my + mh / 2));
      }
      ctx.shadowColor = 'rgba(0, 0, 0, 0.16)';
      ctx.shadowBlur = Math.max(8, compW * 0.024);
      ctx.shadowOffsetY = Math.max(4, compW * 0.01);
      ctx.fillStyle = isCompactMat ? '#FFFFFF' : (theme.frameColor || '#F6F6F3');
      ctx.fillRect(mx, my, mw, mh);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.lineWidth = Math.max(1.5, compW * 0.0025);
      ctx.strokeRect(mx, my, mw, mh);
      ctx.restore();
    }

    const slotX = compX + slot.x * compW;
    const slotY = compY + slot.y * compH;
    const slotW = slot.w * compW;
    const slotH = slot.h * compH;
    const baseR = theme.borderRadius !== undefined ? Number(theme.borderRadius) : 6;
    const borderRadius = baseR === 0 ? 0 : Math.round((baseR / 360) * compW);
    const slotRad = ((slot.rotate || 0) * Math.PI) / 180;

    ctx.save();
    if (slotRad) {
      ctx.translate(slotX + slotW / 2, slotY + slotH / 2);
      ctx.rotate(slotRad);
      ctx.translate(-(slotX + slotW / 2), -(slotY + slotH / 2));
    }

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
    ctx.restore();
  }

  // Draw Overlapping Frame Designs (washi tape, bear ears/paws, sparkle stars, doodle hearts, pushpins, airmail, banderitas)
  if (theme.overlayType) {
    drawOverlappingFrameDesign(ctx, theme.overlayType, effectiveSlots, compX, compY, compW, compH);
  }

  const userDate = dateText || (showDate ? getLocalDateParts().dotted : '');

  // Draw Specialized Template Variant Chrome (Newspaper, Wanted, Receipt, Postcard, Editorial, Digicam, Ticket)
  if (theme.templateVariant) {
    let newspaperImgs = null;
    if (theme.templateVariant === 'newspaper') {
      const [cinemaCam, bellowsCam, rotaryPhone, typewriter] = await Promise.all([
        loadImageAsync('/assets/newspaper/cinema-tripod.png'),
        loadImageAsync('/assets/newspaper/rolleiflex-camera.png'),
        loadImageAsync('/assets/newspaper/rotary-phone.png'),
        loadImageAsync('/assets/newspaper/movie-camera.png'),
      ]);
      newspaperImgs = { cinemaCam, bellowsCam, rotaryPhone, typewriter };
    }
    drawTemplateVariantChrome(ctx, theme, layout, compX, compY, compW, compH, userDate, customThemeSettings, caption, effectiveSlots, newspaperImgs, scrapbookImgs);
  }

  // 4. Render Footer Section (Captions, Date, Branding — skipped on bespoke/new templates that manage their own chrome)
  const hideGenericFooter = Boolean(theme.templateVariant || theme.hideDefaultFooter);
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

  const hasBottomLogo = !hideGenericFooter && showLogo && logoPosition === 'bottom';
  const hasDate = Boolean(userDate && showDate && hasBottomLogo);
  const hasCaption = Boolean(!hideGenericFooter && userCaption);
  const hasBarcode = Boolean(!hideGenericFooter && showBarcode && theme.showBarcode);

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

  if (sheetRadius > 0) {
    ctx.restore();
  }

  return canvas;
}

/**
 * Exports composition as a high-res PNG or JPEG File / Blob
 */
export async function exportToImageBlob(options, format = 'image/png') {
  const canvas = await renderCompositionToCanvas({
    ...options,
    opaqueCornerBg: format === 'image/jpeg' ? '#FFFFFF' : null,
  });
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
 * Renders a lightweight in-memory PNG thumbnail Data URL from an existing composition canvas.
 * Returns a stable base64 data URI (never a transient blob URL) so thumbnails remain valid across navigation.
 */
export async function createCanvasPreviewUrl(sourceCanvas, maxDim = 540) {
  if (!sourceCanvas || !sourceCanvas.width || !sourceCanvas.height) return null;
  try {
    const scale = Math.min(1, maxDim / Math.max(sourceCanvas.width, sourceCanvas.height));
    const targetCanvas = scale < 1 ? document.createElement('canvas') : sourceCanvas;
    if (scale < 1) {
      targetCanvas.width = Math.max(1, Math.round(sourceCanvas.width * scale));
      targetCanvas.height = Math.max(1, Math.round(sourceCanvas.height * scale));
      const tCtx = targetCanvas.getContext('2d');
      tCtx.drawImage(sourceCanvas, 0, 0, targetCanvas.width, targetCanvas.height);
    }
    const dataUrl = targetCanvas.toDataURL('image/png');
    if (scale < 1) {
      targetCanvas.width = 0;
      targetCanvas.height = 0;
    }
    return dataUrl || null;
  } catch {
    return null;
  }
}

/**
 * Triggers direct browser download for PNG/JPG and returns an in-memory session preview URL
 */
export async function downloadCompositionImage(options, format = 'png') {
  const mimeType = format === 'jpg' ? 'image/jpeg' : 'image/png';
  const canvas = await renderCompositionToCanvas({
    ...options,
    opaqueCornerBg: mimeType === 'image/jpeg' ? '#FFFFFF' : null,
  });
  const [blob, previewUrl] = await Promise.all([
    new Promise((resolve) =>
      canvas.toBlob(resolve, mimeType, mimeType === 'image/jpeg' ? 0.95 : undefined)
    ),
    createCanvasPreviewUrl(canvas),
  ]);
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) return { previewUrl: null };

  const url = createTrackedBlobUrl(blob);
  const a = document.createElement('a');
  a.href = url;
  const dateStr = getLocalDateParts().isoLocal;
  a.download = `POSE_${options.layoutId || 'strip'}_${dateStr}.${format}`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return { previewUrl };
}

/**
 * Exports composition as a print-ready, high-resolution PDF via jsPDF
 */
export async function exportToPdf(options) {
  const chosenPrintSize = PRINT_SIZES.find(p => p.id === options.printSizeId) || PRINT_SIZES[0];
  const canvas = await renderCompositionToCanvas({
    ...options,
    opaqueCornerBg: '#FFFFFF',
  });
  const imgData = canvas.toDataURL('image/jpeg', 0.95);
  const previewUrl = await createCanvasPreviewUrl(canvas);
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

  const dateStr = getLocalDateParts().isoLocal;
  pdf.save(`POSE_${options.layoutId || 'strip'}_${dateStr}.pdf`);
  return { previewUrl };
}
