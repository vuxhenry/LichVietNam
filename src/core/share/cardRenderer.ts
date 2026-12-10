/**
 * Pure Client-Side High-DPI PNG Card Renderer (1080x1350) for Zalo / Facebook Sharing.
 * 1. Tờ Lịch Hôm Nay (Editorial Daily Calendar Card)
 * 2. Thiệp Báo Ngày Giỗ Gia Đình (Dignified Family Memorial Notice Card)
 */

import type { DayInfo } from '../lunar/calendar';
import type { CalendarEvent } from '../events/types';
import { getMonthlyTheme } from '../themes/monthlyThemes';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawMoonCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  lunarDay: number,
  monthLength: 29 | 30
) {
  const p = ((lunarDay - 1) / monthLength) % 1;
  ctx.save();
  // Base shadow disc
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(20,20,19,0.08)';
  ctx.fill();

  // Lit area
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const grad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  grad.addColorStop(0, '#FDE68A');
  grad.addColorStop(0.55, '#E5A93C');
  grad.addColorStop(1, '#B87818');
  ctx.fillStyle = grad;

  if (Math.abs(p - 0.5) < 0.05) {
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  } else if (p >= 0.04 && p <= 0.96) {
    const cosP = Math.cos(p * Math.PI * 2);
    const offset = cosP * r * 1.15;
    ctx.beginPath();
    if (p < 0.5) {
      ctx.arc(cx + offset, cy, r, 0, Math.PI * 2);
    } else {
      ctx.arc(cx - offset, cy, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.restore();
}

const SEASON_GLOW_COLOR: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', string> = {
  Xuân: 'rgba(236, 72, 121, 0.14)',
  Hạ: 'rgba(245, 158, 11, 0.14)',
  Thu: 'rgba(194, 120, 24, 0.14)',
  Đông: 'rgba(56, 132, 196, 0.13)',
};

/**
 * Render an editorial 1080x1350 PNG image of Today's Vietnamese Calendar page,
 * softly incorporating the current month's Vietnamese watercolor artwork.
 */
export async function renderDailyCardDataUrl(dayInfo: DayInfo): Promise<string> {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const monthlyTheme = getMonthlyTheme(dayInfo.solar.month);
  const bgImg = await loadImage(monthlyTheme.imageUrl);

  // 1. Warm porcelain paper background
  ctx.fillStyle = '#F7F5F0';
  ctx.fillRect(0, 0, W, H);

  // Draw monthly watercolor backdrop full-bleed
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = 0.65;
    const scale = Math.max(W / bgImg.width, H / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();
  }

  // 2. Seasonal soft ambient glow at top
  const glow = ctx.createRadialGradient(W / 2, 180, 40, W / 2, 240, 620);
  glow.addColorStop(0, SEASON_GLOW_COLOR[dayInfo.solarTerm.season]);
  glow.addColorStop(1, 'rgba(247, 245, 240, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 3. Elevated translucent ivory sheet
  ctx.save();
  ctx.shadowColor = 'rgba(20, 20, 19, 0.08)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 18;
  drawRoundedRect(ctx, 76, 76, W - 152, H - 152, 48);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();
  ctx.restore();

  // Subtle corner bleed of monthly watercolor inside the sheet
  if (bgImg) {
    ctx.save();
    drawRoundedRect(ctx, 76, 76, W - 152, H - 152, 48);
    ctx.clip();
    ctx.globalAlpha = 0.22;
    const scale = Math.max((W - 152) / bgImg.width, (H - 152) / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();
  }

  // Hairline inner frame
  drawRoundedRect(ctx, 108, 108, W - 216, H - 216, 32);
  ctx.strokeStyle = 'rgba(166, 110, 27, 0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 4. Top Header: Month & Year
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B6A66';
  ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `THÁNG ${dayInfo.solar.month}  ·  NĂM ${dayInfo.solar.year}`,
    W / 2,
    200
  );

  // Weekday & Tiết Khí
  ctx.fillStyle = dayInfo.dayOfWeek === 0 ? '#C53030' : '#141413';
  ctx.font = '600 36px "Be Vietnam Pro", sans-serif';
  ctx.fillText(dayInfo.dayOfWeekLabel, W / 2, 260);

  // Hoàng Đạo & Tiết Khí pill
  const statusLabel = `${dayInfo.isHoangDao ? '● Hoàng Đạo' : '● Hắc Đạo'} (${dayInfo.thanSat.name})  ·  Tiết ${dayInfo.solarTerm.name}`;
  ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
  const pillW = Math.min(ctx.measureText(statusLabel).width + 64, W - 260);
  drawRoundedRect(ctx, (W - pillW) / 2, 294, pillW, 54, 27);
  ctx.fillStyle = dayInfo.isHoangDao ? 'rgba(27, 122, 84, 0.1)' : 'rgba(20, 20, 19, 0.06)';
  ctx.fill();
  ctx.fillStyle = dayInfo.isHoangDao ? '#1B7A54' : '#57534E';
  ctx.fillText(statusLabel, W / 2, 330);

  // 5. Huge Solar Day Numeral with subtle 3D raised shadow
  ctx.save();
  ctx.shadowColor =
    dayInfo.dayOfWeek === 0 ? 'rgba(190, 38, 38, 0.24)' : 'rgba(20, 20, 19, 0.18)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = dayInfo.dayOfWeek === 0 ? '#BE2626' : '#141413';
  ctx.font = '700 280px "Playfair Display", "Noto Serif", Georgia, serif';
  ctx.fillText(String(dayInfo.solar.day), W / 2, 620);
  ctx.restore();

  // Ornamental gold hairline
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, 690);
  ctx.lineTo(W / 2 + 140, 690);
  ctx.strokeStyle = 'rgba(166, 110, 27, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 6. Lunar Block with Moon Phase
  drawMoonCircle(ctx, W / 2, 765, 34, dayInfo.lunar.day, dayInfo.lunar.monthLength);

  const lunarDayLabel =
    dayInfo.lunar.day <= 10 ? `Mùng ${dayInfo.lunar.day}` : `Ngày ${dayInfo.lunar.day}`;
  ctx.fillStyle = dayInfo.lunar.day === 1 || dayInfo.lunar.day === 15 ? '#C53030' : '#141413';
  ctx.font = '600 44px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`${lunarDayLabel} ${dayInfo.lunarMonthName}`, W / 2, 860);

  ctx.fillStyle = '#6B6A66';
  ctx.font = '500 26px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `Ngày ${dayInfo.dayCanChi.label}  ·  Tháng ${dayInfo.monthCanChi.label}  ·  Năm ${dayInfo.yearCanChi.label}`,
    W / 2,
    914
  );

  // 7. Proverb Quote Box
  ctx.fillStyle = '#3F3D39';
  ctx.font = 'italic 32px "Noto Serif", Georgia, serif';
  const quoteLines = wrapCanvasText(ctx, `“${dayInfo.proverb.text}”`, W - 300);
  let qy = 1020;
  for (const line of quoteLines.slice(0, 3)) {
    ctx.fillText(line, W / 2, qy);
    qy += 48;
  }

  ctx.fillStyle = '#9C9A94';
  ctx.font = '500 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`— ${dayInfo.proverb.source} —`, W / 2, qy + 12);

  // 8. Discreet Footer Branding + Monthly Theme
  ctx.fillStyle = '#A66E1B';
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`LỊCH VIỆT NAM  ·  ${monthlyTheme.title.toUpperCase()}`, W / 2, H - 148);

  return canvas.toDataURL('image/png');
}

export interface MemorialCardParams {
  event: CalendarEvent;
  dayInfo: DayInfo;
  yearsElapsed?: number;
  hostName?: string;
}

/**
 * Render a dignified 1080x1350 PNG "Thiệp Báo Ngày Giỗ Gia Đình" for Zalo group sharing.
 */
export function renderMemorialCardDataUrl({
  event,
  dayInfo,
  yearsElapsed,
  hostName,
}: MemorialCardParams): string {
  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Warm dignified ivory parchment background
  ctx.fillStyle = '#F6F2E8';
  ctx.fillRect(0, 0, W, H);

  // Soft golden aura
  const glow = ctx.createRadialGradient(W / 2, 220, 40, W / 2, 260, 620);
  glow.addColorStop(0, 'rgba(180, 126, 36, 0.14)');
  glow.addColorStop(1, 'rgba(246, 242, 232, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Elevated Card
  ctx.save();
  ctx.shadowColor = 'rgba(40, 30, 15, 0.1)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  drawRoundedRect(ctx, 72, 72, W - 144, H - 144, 42);
  ctx.fillStyle = '#FFFDF9';
  ctx.fill();
  ctx.restore();

  // Double gold traditional frame
  drawRoundedRect(ctx, 104, 104, W - 208, H - 208, 28);
  ctx.strokeStyle = 'rgba(166, 110, 27, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawRoundedRect(ctx, 118, 118, W - 236, H - 236, 20);
  ctx.strokeStyle = 'rgba(166, 110, 27, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = 'center';

  // 3. Minimalist Lotus Emblem (vector petals)
  ctx.save();
  ctx.translate(W / 2, 204);
  ctx.fillStyle = 'rgba(166, 110, 27, 0.22)';
  for (const angle of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(0, -18, 10, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 4. Formal Header
  ctx.fillStyle = '#A66E1B';
  ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText('TRÂN TRỌNG KÍNH BÁO', W / 2, 276);

  const isMemorial = event.category === 'gio';
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 50px "Noto Serif", Georgia, serif';
  ctx.fillText(
    isMemorial ? 'NGÀY GIỖ GIA TIÊN' : event.title.toUpperCase(),
    W / 2,
    348
  );

  // Honoree Name & Relation
  const honoreeLine = event.honoreeName
    ? `${event.honoreeRelation ? `${event.honoreeRelation}: ` : ''}${event.honoreeName}`
    : event.title;
  ctx.fillStyle = '#8F2424';
  ctx.font = '600 42px "Noto Serif", Georgia, serif';
  const nameLines = wrapCanvasText(ctx, honoreeLine, W - 280);
  let y = 434;
  for (const l of nameLines.slice(0, 2)) {
    ctx.fillText(l, W / 2, y);
    y += 56;
  }

  if (yearsElapsed && yearsElapsed > 0) {
    ctx.fillStyle = '#A66E1B';
    ctx.font = '600 26px "Be Vietnam Pro", sans-serif';
    ctx.fillText(
      isMemorial ? `Nhân dịp giỗ lần thứ ${yearsElapsed}` : `Kỷ niệm ${yearsElapsed} năm`,
      W / 2,
      y + 6
    );
    y += 46;
  }

  // Divider
  ctx.beginPath();
  ctx.moveTo(W / 2 - 150, y + 18);
  ctx.lineTo(W / 2 + 150, y + 18);
  ctx.strokeStyle = 'rgba(166, 110, 27, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 5. Prominent Dual Date Card Box
  const boxY = y + 54;
  drawRoundedRect(ctx, 160, boxY, W - 320, 250, 28);
  ctx.fillStyle = '#F6F1E6';
  ctx.fill();
  ctx.strokeStyle = 'rgba(166, 110, 27, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Solar date
  ctx.fillStyle = '#6B6A66';
  ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('THỜI GIAN TỔ CHỨC', W / 2, boxY + 52);

  ctx.fillStyle = '#141413';
  ctx.font = '700 40px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `${dayInfo.dayOfWeekLabel}, ${dayInfo.solar.day}/${dayInfo.solar.month}/${dayInfo.solar.year}`,
    W / 2,
    boxY + 114
  );

  // Lunar date
  const lunarDayStr =
    dayInfo.lunar.day <= 10 ? `Mùng ${dayInfo.lunar.day}` : `Ngày ${dayInfo.lunar.day}`;
  ctx.fillStyle = '#8F2424';
  ctx.font = '600 30px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `(Tức ${lunarDayStr} ${dayInfo.lunarMonthName} năm ${dayInfo.yearCanChi.label} ÂL)`,
    W / 2,
    boxY + 170
  );

  ctx.fillStyle = '#6B6A66';
  ctx.font = '500 23px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    `Ngày ${dayInfo.dayCanChi.label} · ${dayInfo.isHoangDao ? 'Hoàng Đạo' : dayInfo.thanSat.name}`,
    W / 2,
    boxY + 216
  );

  // 6. Location & Note
  let infoY = boxY + 310;
  if (event.location) {
    ctx.fillStyle = '#141413';
    ctx.font = '600 28px "Be Vietnam Pro", sans-serif';
    const locLines = wrapCanvasText(ctx, `Địa điểm: ${event.location}`, W - 280);
    for (const l of locLines.slice(0, 2)) {
      ctx.fillText(l, W / 2, infoY);
      infoY += 40;
    }
    infoY += 10;
  }

  if (event.note) {
    ctx.fillStyle = '#57534E';
    ctx.font = '400 26px "Be Vietnam Pro", sans-serif';
    const noteLines = wrapCanvasText(ctx, event.note, W - 280);
    for (const l of noteLines.slice(0, 3)) {
      ctx.fillText(l, W / 2, infoY);
      infoY += 38;
    }
  }

  // 7. Closing message
  ctx.fillStyle = '#44403C';
  ctx.font = 'italic 27px "Noto Serif", Georgia, serif';
  const closing = isMemorial
    ? 'Kính mời toàn thể gia quyến, con cháu về sum họp dâng nén tâm hương tưởng nhớ.'
    : 'Trân trọng kính mời gia đình và người thân cùng đến chung vui!';
  const closingLines = wrapCanvasText(ctx, closing, W - 280);
  let cy = H - 255;
  for (const l of closingLines) {
    ctx.fillText(l, W / 2, cy);
    cy += 40;
  }

  if (hostName?.trim()) {
    ctx.fillStyle = '#1C1917';
    ctx.font = '600 24px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Gia đình ${hostName.trim()} kính báo`, W / 2, H - 165);
  } else {
    ctx.fillStyle = '#A66E1B';
    ctx.font = '600 21px "Be Vietnam Pro", sans-serif';
    ctx.fillText('TẠO TỪ ỨNG DỤNG LỊCH VIỆT NAM', W / 2, H - 155);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Share PNG via native Web Share API (for Zalo / Messenger on mobile) or trigger PNG download.
 */
export async function shareOrDownloadPng(
  dataUrl: string,
  fileName: string,
  shareTitle: string
): Promise<'shared' | 'downloaded'> {
  if (typeof navigator !== 'undefined' && 'canShare' in navigator) {
    try {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          files: [file],
        });
        return 'shared';
      }
    } catch {
      // Fallback to download
    }
  }

  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  return 'downloaded';
}
