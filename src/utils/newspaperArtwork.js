/**
 * Pen-and-ink etched Canvas2D illustrations & deterministic paper speckles
 * for realistic vintage newspaper broadsheets (Manila Chronicle & Manila Old Press).
 */

export const NEWSPRINT_SPECKLES = (() => {
  const pts = [];
  let s = 81913;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = 0; i < 140; i++) {
    pts.push({
      x: rnd(),
      y: rnd(),
      r: 0.0012 + rnd() * 0.0038,
      alpha: 0.05 + rnd() * 0.09,
    });
  }
  return pts;
})();

/**
 * Draws fine diagonal ink hatching inside an arbitrary axis-aligned strip or slanted region
 */
function drawHatchLines(ctx, x1, y1, x2, y2, count, dx, dy, ink, alpha = 0.55) {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 0.9;
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    const sx = x1 + (x2 - x1) * t;
    const sy = y1 + (y2 - y1) * t;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + dx, sy + dy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Engraved wooden bellows view camera on tall wooden tripod (viewBox 0 0 120 140)
 */
export function drawEtchedBellowsCamera(ctx, x, y, w, h, ink, paperTone) {
  const scale = Math.min(w / 120, h / 140);
  ctx.save();
  ctx.translate(x + (w - 120 * scale) / 2, y + (h - 140 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Rear wooden film back & brass corner braces
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.25;
  ctx.fillRect(20, 22, 16, 40);
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(20, 22, 16, 40);
  drawHatchLines(ctx, 21, 24, 21, 59, 9, 14, 0, ink, 0.5);
  ctx.fillRect(18, 22, 5, 6);
  ctx.fillRect(18, 56, 5, 6);

  // Accordion pleated bellows
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.moveTo(36, 20);
  ctx.lineTo(66, 25);
  ctx.lineTo(66, 59);
  ctx.lineTo(36, 64);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();

  for (let i = 1; i <= 5; i++) {
    const px = 36 + i * 5;
    const topY = 20 + i * 0.8;
    const botY = 64 - i * 0.8;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(px, topY);
    ctx.lineTo(px + 2, (topY + botY) * 0.5);
    ctx.lineTo(px, botY);
    ctx.stroke();
    drawHatchLines(ctx, px - 2, (topY + botY) * 0.52, px - 2, botY - 2, 4, 3, -1, ink, 0.45);
  }

  // Front standard board + brass bed rail
  ctx.fillStyle = ink;
  ctx.globalAlpha = 0.28;
  ctx.fillRect(66, 24, 15, 36);
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(66, 24, 15, 36);
  ctx.fillRect(18, 62, 74, 5);

  // Triple-ring protruding brass lens barrel
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.ellipse(86, 42, 7, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(87, 42, 4.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.arc(85.5, 39, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Pan head & three crosshatched tripod legs
  ctx.fillStyle = ink;
  ctx.fillRect(46, 67, 22, 6);
  [
    [50, 73, 24, 135, 29, 136, 54, 73],
    [55, 73, 55, 137, 60, 137, 59, 73],
    [60, 73, 89, 135, 84, 136, 57, 73],
  ].forEach(([ax, ay, bx, by, cx, cy, dx, dy]) => {
    ctx.fillStyle = paperTone;
    ctx.beginPath();
    ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.lineTo(dx, dy);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.stroke();
    drawHatchLines(ctx, ax + 1, ay + 6, bx + 1, by - 4, 12, 3, -1, ink, 0.65);
  });
  ctx.restore();
}

/**
 * Engraved manual typewriter with stationery pages & staggered keybank (viewBox 0 0 120 100)
 */
export function drawEtchedTypewriter(ctx, x, y, w, h, ink, paperTone) {
  const scale = Math.min(w / 120, h / 100);
  ctx.save();
  ctx.translate(x + (w - 120 * scale) / 2, y + (h - 100 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Two curled stationery sheets from platen
  ctx.fillStyle = paperTone;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(42, 35);
  ctx.quadraticCurveTo(48, 12, 62, 6);
  ctx.lineTo(106, 12);
  ctx.quadraticCurveTo(96, 22, 92, 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Fine typed text lines on sheet
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(57 - i * 1.5, 15 + i * 5);
    ctx.lineTo(94 - i * 1.5, 19 + i * 5);
    ctx.lineWidth = 0.9;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Platen roller & side knobs + carriage return lever
  ctx.fillStyle = ink;
  ctx.fillRect(22, 34, 72, 10);
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(22, 39);
  ctx.lineTo(14, 39);
  ctx.lineTo(12, 30);
  ctx.stroke();
  ctx.fillRect(16, 35, 5, 8);
  ctx.fillRect(94, 35, 5, 8);

  // Tapered sculpted body shell
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.moveTo(10, 62);
  ctx.lineTo(22, 44);
  ctx.lineTo(94, 44);
  ctx.lineTo(106, 62);
  ctx.lineTo(102, 90);
  ctx.lineTo(14, 90);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  drawHatchLines(ctx, 13, 62, 17, 88, 7, 6, 0, ink, 0.5);
  drawHatchLines(ctx, 96, 62, 93, 88, 7, 6, 0, ink, 0.5);

  // Dark recessed keywell + 3 staggered mechanical key rows + spacebar
  ctx.fillStyle = ink;
  ctx.fillRect(22, 54, 72, 28);
  for (let r = 0; r < 3; r++) {
    const ky = 60 + r * 7.5;
    const cols = r === 1 ? 7 : 8;
    const startX = r === 1 ? 30 : 27;
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = paperTone;
      ctx.beginPath();
      ctx.arc(startX + c * 9, ky, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(startX + c * 9, ky, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = paperTone;
  ctx.fillRect(36, 84, 44, 3.2);
  ctx.restore();
}

/**
 * Engraved Twin-Reel Cinema Camera on Tall Tripod (viewBox 0 0 120 155)
 */
export function drawEtchedCinemaCamera(ctx, x, y, w, h, ink, paperTone) {
  const scale = Math.min(w / 120, h / 155);
  ctx.save();
  ctx.translate(x + (w - 120 * scale) / 2, y + (h - 155 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Twin overlapping film reels with spokes
  [
    { cx: 52, cy: 23, r: 15, ir: 4.5 },
    { cx: 80, cy: 26, r: 13, ir: 4 },
  ].forEach((reel) => {
    ctx.fillStyle = paperTone;
    ctx.beginPath();
    ctx.arc(reel.cx, reel.cy, reel.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(reel.cx, reel.cy, reel.r * 0.72, 0, Math.PI * 2);
    ctx.lineWidth = 1.1;
    ctx.stroke();
    for (let a = 0; a < 4; a++) {
      const ang = (a * Math.PI) / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(reel.cx + Math.cos(ang) * reel.ir, reel.cy + Math.sin(ang) * reel.ir);
      ctx.lineTo(reel.cx + Math.cos(ang) * reel.r * 0.72, reel.cy + Math.sin(ang) * reel.r * 0.72);
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(reel.cx, reel.cy, reel.ir, 0, Math.PI * 2);
    ctx.fill();
  });

  // Main camera housing + hatched side plate
  ctx.fillStyle = paperTone;
  ctx.fillRect(44, 40, 44, 34);
  ctx.lineWidth = 2;
  ctx.strokeRect(44, 40, 44, 34);
  drawHatchLines(ctx, 74, 42, 74, 72, 9, 12, 0, ink, 0.5);
  ctx.strokeRect(50, 46, 22, 22);
  ctx.beginPath();
  ctx.arc(61, 57, 7, 0, Math.PI * 2);
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.arc(59, 55, 2, 0, Math.PI * 2);
  ctx.fill();

  // Matte box sun hood facing left with perspective rib lines
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.moveTo(44, 48);
  ctx.lineTo(15, 38);
  ctx.lineTo(15, 76);
  ctx.lineTo(44, 65);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  drawHatchLines(ctx, 17, 42, 17, 73, 10, 12, 2, ink, 0.55);

  // Side crank
  ctx.beginPath();
  ctx.moveTo(88, 55); ctx.lineTo(99, 55); ctx.lineTo(99, 66);
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tripod mount + split hatched legs + crossbar
  ctx.fillStyle = ink;
  ctx.fillRect(50, 74, 28, 7);
  [
    [54, 81, 25, 148, 30, 149, 58, 81],
    [62, 81, 61, 151, 66, 151, 66, 81],
    [70, 81, 98, 147, 93, 148, 66, 81],
  ].forEach(([ax, ay, bx, by, cx, cy, dx, dy]) => {
    ctx.fillStyle = paperTone;
    ctx.beginPath();
    ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.lineTo(dx, dy);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.stroke();
    drawHatchLines(ctx, ax + 1, ay + 6, bx + 1, by - 4, 13, 3, -1, ink, 0.65);
  });
  ctx.beginPath();
  ctx.moveTo(44, 114); ctx.lineTo(84, 114);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();
}

/**
 * Engraved Antique Rotary Cradle Telephone (viewBox 0 0 90 90)
 */
export function drawEtchedRotaryPhone(ctx, x, y, w, h, ink, paperTone) {
  const scale = Math.min(w / 90, h / 90);
  ctx.save();
  ctx.translate(x + (w - 90 * scale) / 2, y + (h - 90 * scale) / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Sculpted handset + earpiece & mouthpiece caps
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(13, 25);
  ctx.quadraticCurveTo(45, 7, 77, 25);
  ctx.lineTo(73, 36);
  ctx.quadraticCurveTo(63, 33, 60, 26);
  ctx.lineTo(30, 26);
  ctx.quadraticCurveTo(27, 33, 17, 36);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Plunger cradle forks
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(31, 26); ctx.lineTo(31, 37);
  ctx.moveTo(59, 26); ctx.lineTo(59, 37);
  ctx.stroke();

  // Coiled handset cord draping left side
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(15, 39 + i * 5.2, 3.2, Math.PI * 0.5, Math.PI * 1.85);
    ctx.stroke();
  }

  // Trapezoidal housing with vertical pen hatching + base plinth
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.moveTo(22, 37);
  ctx.lineTo(68, 37);
  ctx.lineTo(77, 74);
  ctx.lineTo(13, 74);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  drawHatchLines(ctx, 20, 42, 16, 72, 8, 9, 0, ink, 0.45);
  drawHatchLines(ctx, 64, 42, 68, 72, 8, 6, 0, ink, 0.45);

  ctx.fillStyle = ink;
  ctx.fillRect(11, 74, 68, 7);

  // 10-hole rotary finger dial
  ctx.fillStyle = paperTone;
  ctx.beginPath();
  ctx.arc(45, 56, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(45, 56, 5.2, 0, Math.PI * 2);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = ink;
  for (let i = 0; i < 8; i++) {
    const rad = ((i * 36 - 40) * Math.PI) / 180;
    ctx.beginPath();
    ctx.arc(45 + Math.cos(rad) * 10.2, 56 + Math.sin(rad) * 10.2, 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
