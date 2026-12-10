/**
 * Spotlight Search & Major Holiday / Tết Countdown Engine (v3.0).
 * Supports diacritic-insensitive Vietnamese queries for holidays, 24 Tiết Khí,
 * personal events, and direct Solar/Lunar dates (e.g., "Tết 2027", "Rằm tháng 7", "15/8 ÂL").
 */

import {
  getDayInfo,
  getTodaySolar,
  getYearSolarTerms,
  jdFromDate,
  lunarToSolar,
  solarToLunar,
  type LunarDate,
  type SolarDate,
} from '../lunar/calendar';
import {
  CON_GIAP_EMOJI,
  DIA_CHI,
  LUNAR_HOLIDAYS,
  SOLAR_HOLIDAYS,
  THIEN_CAN,
} from '../lunar/constants';
import { getNextOccurrence } from '../events/engine';
import type { CalendarEvent } from '../events/types';

export interface HolidayCountdown {
  id: string;
  title: string;
  subtitle: string;
  solar: SolarDate;
  lunar: LunarDate;
  daysUntil: number;
  isTet: boolean;
  emoji?: string;
}

export interface SpotlightResult {
  id: string;
  kind: 'date' | 'event' | 'holiday' | 'solar_term' | 'action';
  title: string;
  subtitle: string;
  badge: string;
  solar?: SolarDate;
  actionId?: 'finder' | 'prayers' | 'converter' | 'qr';
}

/**
 * Strip Vietnamese diacritics for forgiving search matching.
 */
export function normalizeVi(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();
}

function getYearCanChiLabel(lunarYear: number): { label: string; emoji: string } {
  const can = THIEN_CAN[((lunarYear + 6) % 10 + 10) % 10];
  const chiIdx = ((lunarYear + 8) % 12 + 12) % 12;
  return { label: `${can} ${DIA_CHI[chiIdx]}`, emoji: CON_GIAP_EMOJI[chiIdx] };
}

/**
 * Compute upcoming countdowns for Tết Nguyên Đán & key Vietnamese holidays.
 */
export function getUpcomingHolidayCountdowns(
  fromSolar: SolarDate = getTodaySolar()
): HolidayCountdown[] {
  const fromJd = jdFromDate(fromSolar.day, fromSolar.month, fromSolar.year);
  const fromLunar = solarToLunar(fromSolar.day, fromSolar.month, fromSolar.year);
  const items: HolidayCountdown[] = [];

  // 1. Next Tết Nguyên Đán (Mùng 1 tháng 1 ÂL)
  for (let ly = fromLunar.year; ly <= fromLunar.year + 2; ly++) {
    const tet = lunarToSolar(1, 1, ly, false);
    if (tet && tet.jd >= fromJd) {
      const cc = getYearCanChiLabel(ly);
      items.push({
        id: `tet-${ly}`,
        title: `Tết ${cc.label} ${ly}`,
        subtitle: `Mùng 1 Tết · ${tet.day}/${tet.month}/${tet.year}`,
        solar: { day: tet.day, month: tet.month, year: tet.year },
        lunar: { day: 1, month: 1, year: ly, leap: false, jd: tet.jd, monthLength: 30 },
        daysUntil: tet.jd - fromJd,
        isTet: true,
        emoji: cc.emoji,
      });
      break;
    }
  }

  // 2. Key Lunar Milestones
  const keyLunar: Array<{ day: number; month: number; title: string }> = [
    { day: 15, month: 1, title: 'Rằm Tháng Giêng' },
    { day: 10, month: 3, title: 'Giỗ Tổ Hùng Vương' },
    { day: 5, month: 5, title: 'Tết Đoan Ngọ' },
    { day: 15, month: 7, title: 'Lễ Vu Lan (Rằm T7)' },
    { day: 15, month: 8, title: 'Tết Trung Thu' },
    { day: 23, month: 12, title: 'Ông Công Ông Táo' },
  ];

  for (const kl of keyLunar) {
    for (let ly = fromLunar.year; ly <= fromLunar.year + 2; ly++) {
      const s = lunarToSolar(kl.day, kl.month, ly, false);
      if (s && s.jd >= fromJd) {
        const lunar = solarToLunar(s.day, s.month, s.year);
        items.push({
          id: `lunar-${kl.month}-${kl.day}-${ly}`,
          title: kl.title,
          subtitle: `${s.day}/${s.month}/${s.year} DL · ${kl.day}/${kl.month} ÂL`,
          solar: { day: s.day, month: s.month, year: s.year },
          lunar,
          daysUntil: s.jd - fromJd,
          isTet: false,
        });
        break;
      }
    }
  }

  // 3. Key Solar Holidays
  const keySolar: Array<{ day: number; month: number; title: string }> = [
    { day: 1, month: 1, title: 'Tết Dương Lịch' },
    { day: 30, month: 4, title: 'Lễ 30/4 – 1/5' },
    { day: 2, month: 9, title: 'Quốc Khánh 2/9' },
  ];

  for (const ks of keySolar) {
    for (let sy = fromSolar.year; sy <= fromSolar.year + 1; sy++) {
      const jd = jdFromDate(ks.day, ks.month, sy);
      if (jd >= fromJd) {
        const lunar = solarToLunar(ks.day, ks.month, sy);
        items.push({
          id: `solar-${ks.month}-${ks.day}-${sy}`,
          title: ks.title,
          subtitle: `${ks.day}/${ks.month}/${sy} DL`,
          solar: { day: ks.day, month: ks.month, year: sy },
          lunar,
          daysUntil: jd - fromJd,
          isTet: false,
        });
        break;
      }
    }
  }

  return items.sort((a, b) => a.daysUntil - b.daysUntil);
}

/**
 * Search across direct dates, personal events, holidays, 24 Tiết Khí, and quick tools.
 */
export function spotlightSearch(
  rawQuery: string,
  events: CalendarEvent[],
  fromSolar: SolarDate = getTodaySolar()
): SpotlightResult[] {
  const q = normalizeVi(rawQuery);
  const results: SpotlightResult[] = [];
  const fromJd = jdFromDate(fromSolar.day, fromSolar.month, fromSolar.year);
  const fromLunar = solarToLunar(fromSolar.day, fromSolar.month, fromSolar.year);

  // Extract explicit year if present (e.g. "tet 2027", "thanh minh 2028")
  const yearMatch = q.match(/\b(19\d{2}|20\d{2}|2100)\b/);
  const explicitYear = yearMatch ? Number(yearMatch[1]) : undefined;

  // Empty query -> show helpful instant suggestions
  if (!q) {
    const countdowns = getUpcomingHolidayCountdowns(fromSolar).slice(0, 4);
    for (const c of countdowns) {
      results.push({
        id: `suggest-${c.id}`,
        kind: 'holiday',
        title: c.title,
        subtitle: c.subtitle,
        badge: c.daysUntil === 0 ? 'Hôm nay' : `Còn ${c.daysUntil} ngày`,
        solar: c.solar,
      });
    }
    results.push(
      {
        id: 'act-finder',
        kind: 'action',
        title: 'Tìm Ngày Tốt theo Việc & Tuổi',
        subtitle: 'Chấm điểm ngày đẹp khai trương, cưới hỏi, nhập trạch...',
        badge: 'Công cụ',
        actionId: 'finder',
      },
      {
        id: 'act-prayers',
        kind: 'action',
        title: 'Mở Sổ Văn Khấn Cổ Truyền',
        subtitle: 'Tự động điền ngày Âm lịch, Can Chi & tên tín chủ',
        badge: 'Văn khấn',
        actionId: 'prayers',
      }
    );
    return results;
  }

  // 1. Direct Date Parsing: "15/8", "15/8/2026", "15/8 al", "15/8 am", "ram thang 7", "mung 1 thang 3"
  const slashMatch = q.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}))?(?:\s*(al|am|am lich|dl|duong|duong lich))?$/);
  if (slashMatch) {
    const d = Number(slashMatch[1]);
    const m = Number(slashMatch[2]);
    const y = slashMatch[3] ? Number(slashMatch[3]) : fromSolar.year;
    const tag = slashMatch[4] ?? '';
    const isExplicitLunar = tag.startsWith('a');
    const isExplicitSolar = tag.startsWith('d');

    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      if (!isExplicitLunar) {
        const maxD = new Date(y, m, 0).getDate();
        if (d <= maxD) {
          const info = getDayInfo(d, m, y, fromSolar);
          results.push({
            id: `direct-solar-${y}-${m}-${d}`,
            kind: 'date',
            title: `Ngày ${d}/${m}/${y} Dương lịch`,
            subtitle: `${info.dayOfWeekLabel} · ÂL: ${info.lunar.day}/${info.lunar.month}/${info.lunar.year} (${info.dayCanChi.label})`,
            badge: 'Dương lịch',
            solar: info.solar,
          });
        }
      }
      if (!isExplicitSolar && d <= 30) {
        const ly = slashMatch[3] ? Number(slashMatch[3]) : fromLunar.year;
        const conv = lunarToSolar(d, m, ly, false, 7, true);
        if (conv) {
          const info = getDayInfo(conv.day, conv.month, conv.year, fromSolar);
          results.push({
            id: `direct-lunar-${ly}-${m}-${d}`,
            kind: 'date',
            title: `Ngày ${d}/${m}/${ly} Âm lịch`,
            subtitle: `Dương lịch: ${info.dayOfWeekLabel}, ${conv.day}/${conv.month}/${conv.year} · ${info.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}`,
            badge: 'Âm lịch',
            solar: info.solar,
          });
        }
      }
    }
  }

  // Natural Vietnamese lunar phrases: "ram thang 7", "mung 1 thang 10"
  const ramMatch = q.match(/ram thang (\d{1,2}|gieng|chap|mot)/);
  const mungMatch = q.match(/mung (\d{1,2}) thang (\d{1,2}|gieng|chap|mot)/);
  const parseViMonth = (token: string): number | null => {
    if (token === 'gieng') return 1;
    if (token === 'chap') return 12;
    if (token === 'mot') return 11;
    const n = Number(token);
    return n >= 1 && n <= 12 ? n : null;
  };
  if (ramMatch || mungMatch) {
    const day = ramMatch ? 15 : Number(mungMatch![1]);
    const month = parseViMonth(ramMatch ? ramMatch[1] : mungMatch![2]);
    if (month && day >= 1 && day <= 30) {
      const targetLunarYear = explicitYear ?? fromLunar.year;
      let conv = lunarToSolar(day, month, targetLunarYear, false, 7, true);
      if (!explicitYear && conv && conv.jd < fromJd) {
        conv = lunarToSolar(day, month, targetLunarYear + 1, false, 7, true);
      }
      if (conv) {
        const info = getDayInfo(conv.day, conv.month, conv.year, fromSolar);
        results.push({
          id: `phrase-lunar-${info.jd}`,
          kind: 'date',
          title: `${day === 15 ? 'Rằm' : `Mùng ${day}`} ${info.lunarMonthName} ${info.lunar.year}`,
          subtitle: `Dương lịch: ${info.dayOfWeekLabel}, ${conv.day}/${conv.month}/${conv.year}`,
          badge: 'Âm lịch',
          solar: info.solar,
        });
      }
    }
  }

  // 2. Search Personal Events
  for (const ev of events) {
    const hay = normalizeVi(`${ev.title} ${ev.honoreeName ?? ''} ${ev.honoreeRelation ?? ''} ${ev.note}`);
    if (hay.includes(q)) {
      const next = getNextOccurrence(ev, fromSolar, 400);
      results.push({
        id: `ev-${ev.id}`,
        kind: 'event',
        title: ev.title,
        subtitle: next
          ? `${next.solar.day}/${next.solar.month}/${next.solar.year} DL · ${next.lunar.day}/${next.lunar.month} ÂL`
          : `${ev.day}/${ev.month} ${ev.calendarType === 'lunar' ? 'ÂL' : 'DL'}`,
        badge: next
          ? next.daysUntil === 0
            ? 'Hôm nay'
            : `Còn ${next.daysUntil} ngày`
          : 'Sự kiện',
        solar: next?.solar,
      });
    }
  }

  // 3. Search Holidays (strip year from query text so "tet 2027" matches "Tet Nguyen Dan")
  const textWithoutYear = q.replace(/\b(19\d{2}|20\d{2}|2100)\b/g, '').trim();
  if (textWithoutYear.length >= 2) {
    for (const h of LUNAR_HOLIDAYS) {
      if (normalizeVi(h.name).includes(textWithoutYear)) {
        const ly = explicitYear ?? fromLunar.year;
        let conv = lunarToSolar(h.day, h.month, ly, false);
        if (!explicitYear && conv && conv.jd < fromJd) {
          conv = lunarToSolar(h.day, h.month, ly + 1, false);
        }
        if (conv) {
          const finalLunar = solarToLunar(conv.day, conv.month, conv.year);
          const cc = getYearCanChiLabel(finalLunar.year);
          results.push({
            id: `hl-l-${h.month}-${h.day}-${finalLunar.year}`,
            kind: 'holiday',
            title: `${h.name} (${cc.label} ${finalLunar.year})`,
            subtitle: `Dương lịch: ${conv.day}/${conv.month}/${conv.year} · ÂL: ${h.day}/${h.month}`,
            badge: 'Lễ Âm lịch',
            solar: { day: conv.day, month: conv.month, year: conv.year },
          });
        }
      }
    }

    for (const h of SOLAR_HOLIDAYS) {
      if (normalizeVi(h.name).includes(textWithoutYear)) {
        let sy = explicitYear ?? fromSolar.year;
        let jd = jdFromDate(h.day, h.month, sy);
        if (!explicitYear && jd < fromJd) {
          sy += 1;
          jd = jdFromDate(h.day, h.month, sy);
        }
        const lunar = solarToLunar(h.day, h.month, sy);
        results.push({
          id: `hl-s-${h.month}-${h.day}-${sy}`,
          kind: 'holiday',
          title: `${h.name} ${sy}`,
          subtitle: `${h.day}/${h.month}/${sy} DL · ÂL: ${lunar.day}/${lunar.month}/${lunar.year}`,
          badge: 'Lễ Dương lịch',
          solar: { day: h.day, month: h.month, year: sy },
        });
      }
    }

    // 4. Search 24 Tiết Khí
    const targetTkYear = explicitYear ?? fromSolar.year;
    const terms = getYearSolarTerms(targetTkYear);
    for (const entry of terms) {
      if (normalizeVi(entry.term.name).includes(textWithoutYear)) {
        results.push({
          id: `tk-${entry.term.index}-${targetTkYear}`,
          kind: 'solar_term',
          title: `Tiết ${entry.term.name} ${targetTkYear}`,
          subtitle: `${entry.solar.day}/${entry.solar.month}/${entry.solar.year} DL · ÂL: ${entry.lunar.day}/${entry.lunar.month} — ${entry.term.shortDesc}`,
          badge: `Mùa ${entry.term.season}`,
          solar: entry.solar,
        });
      }
    }
  }

  // 5. Quick tool keywords
  if (q.includes('van khan') || q.includes('cung') || q.includes('khan')) {
    results.push({
      id: 'act-prayers-q',
      kind: 'action',
      title: 'Mở Sổ Văn Khấn Cổ Truyền',
      subtitle: '8 bài văn khấn tự điền ngày Can Chi & tên người thân',
      badge: 'Văn khấn',
      actionId: 'prayers',
    });
  }
  if (q.includes('ngay tot') || q.includes('khai truong') || q.includes('cuoi') || q.includes('nhap trach')) {
    results.push({
      id: 'act-finder-q',
      kind: 'action',
      title: 'Tìm Ngày Tốt theo Việc & Tuổi Gia Chủ',
      subtitle: 'Chấm điểm & lọc Tam Nương, Nguyệt Kỵ, Sát Chủ',
      badge: 'Tra cứu',
      actionId: 'finder',
    });
  }

  return results.slice(0, 12);
}
