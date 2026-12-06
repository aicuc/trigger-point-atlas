/**
 * Exports a sleek `1200×1600` 2x Retina Biomechanical Self-Release Prescription Card PNG
 * combining the live 3D WebGL thermography snapshot with clinical palpation & safety instructions.
 */
import { localizePoint, UI_TEXT } from './data/index.js';

function wrapCanvasText(ctx, text, maxWidth) {
  const str = String(text || '');
  const isCjkHeavy = /[\u4e00-\u9fff]/.test(str);
  const units = isCjkHeavy ? [...str] : str.split(' ');
  const sep = isCjkHeavy ? '' : ' ';
  const lines = [];
  let line = '';

  for (const token of units) {
    const test = line ? line + sep + token : token;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = token;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl) return resolve(null);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export async function exportPrescriptionCardPng({ point, lang = 'zh', snapshotDataUrl }) {
  const W = 1200;
  const H = 1600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const lp = localizePoint(point, lang);
  const t = UI_TEXT[lang].cardExport;

  // 1. Carbon Lab Background + Millimeter Grid
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0b0e17');
  bg.addColorStop(0.5, '#111827');
  bg.addColorStop(1, '#090c14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Outer Frame Border
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 26);
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.38)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 2. Top Header Banner
  ctx.font = '700 21px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#00e5ff';
  ctx.fillText(t.headerTag, 64, 84);

  ctx.font = '800 44px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(`✕ ${lp.displayName}  (${point.code})`, 64, 146);

  ctx.font = '500 22px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`${lp.secondaryName}  ·  ${lp.displayRegion}  ·  ${t.spanLabel}: ≈ ${point.referralSpanCm} cm`, 64, 184);

  // 3. 3D Snapshot Stage Frame + Referred Zones Side Summary
  drawRoundedRect(ctx, 64, 214, 520, 520, 20);
  ctx.fillStyle = '#0c111d';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  const snapImg = await loadImage(snapshotDataUrl);
  if (snapImg) {
    ctx.save();
    drawRoundedRect(ctx, 68, 218, 512, 512, 16);
    ctx.clip();
    const scale = Math.max(512 / snapImg.width, 512 / snapImg.height);
    const dw = snapImg.width * scale;
    const dh = snapImg.height * scale;
    ctx.drawImage(snapImg, 68 + (512 - dw) / 2, 218 + (512 - dh) / 2, dw, dh);
    ctx.restore();
  }

  // Right-of-snapshot boxes: Referred Pain Zones + Habit Trigger
  drawRoundedRect(ctx, 610, 214, 526, 250, 18);
  ctx.fillStyle = 'rgba(255, 77, 79, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 77, 79, 0.48)';
  ctx.stroke();

  ctx.font = '700 23px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#ff7a45';
  ctx.fillText(t.referredLabel, 636, 256);

  ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#fecaca';
  let zy = 298;
  for (const z of lp.displayZones.slice(0, 3)) {
    const zLines = wrapCanvasText(ctx, `• ${z.displayLabel}`, 474);
    for (const ln of zLines.slice(0, 2)) {
      ctx.fillText(ln, 636, zy);
      zy += 32;
    }
  }

  drawRoundedRect(ctx, 610, 484, 526, 250, 18);
  ctx.fillStyle = '#141c2c';
  ctx.fill();
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.stroke();

  ctx.font = '700 23px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(t.habitLabel, 636, 526);

  ctx.font = '500 21px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#e2e8f0';
  let hy = 568;
  for (const ln of wrapCanvasText(ctx, lp.displayHabit, 474).slice(0, 4)) {
    ctx.fillText(ln, 636, hy);
    hy += 33;
  }

  // 4. Full-width 3D Bony Landmark Palpation Box
  drawRoundedRect(ctx, 64, 764, 1072, 220, 18);
  ctx.fillStyle = 'rgba(163, 230, 53, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(163, 230, 53, 0.48)';
  ctx.stroke();

  ctx.font = '700 24px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#a3e635';
  ctx.fillText(`${t.locatingLabel}  [ ${lp.displayRuler.displayBadge} ]`, 92, 808);

  ctx.font = '500 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#ecfccb';
  let ry = 852;
  for (const ln of wrapCanvasText(ctx, lp.displayRuler.displayTip, 1016).slice(0, 3)) {
    ctx.fillText(ln, 92, ry);
    ry += 35;
  }

  // 5. Safe Self-Release Prescription Box
  drawRoundedRect(ctx, 64, 1010, 1072, 235, 18);
  ctx.fillStyle = 'rgba(0, 229, 255, 0.09)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
  ctx.stroke();

  ctx.font = '700 24px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#00e5ff';
  ctx.fillText(t.releaseLabel, 92, 1054);

  ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#f0f9ff';
  let sy = 1098;
  for (const ln of wrapCanvasText(ctx, lp.displayRelease, 1016).slice(0, 4)) {
    ctx.fillText(ln, 92, sy);
    sy += 35;
  }

  // 6. Red-Flag & Neurovascular Safety Box
  drawRoundedRect(ctx, 64, 1270, 1072, 210, 18);
  ctx.fillStyle = 'rgba(245, 158, 11, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.stroke();

  ctx.font = '700 23px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(t.redFlagLabel, 92, 1312);

  ctx.font = '500 20.5px -apple-system, "PingFang SC", sans-serif';
  ctx.fillStyle = '#fde68a';
  let fy = 1352;
  for (const ln of wrapCanvasText(ctx, lp.displayRedFlag, 1016).slice(0, 3)) {
    ctx.fillText(ln, 92, fy);
    fy += 33;
  }

  // 7. Footer
  ctx.font = '600 19px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(t.footerNote, 64, 1534);

  const link = document.createElement('a');
  link.download = `GuanTong-${point.code}-${point.enName.replace(/[^a-zA-Z0-9]+/g, '-')}-Rx.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
}
