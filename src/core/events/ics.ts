/**
 * RFC 5545 .ics Calendar Exporter with 10-Year Vietnamese Lunar-to-Solar Expansion.
 * Allows exporting Lunar Ngày Giỗ & Sinh Nhật directly into Google Calendar / Apple Calendar / Zalo.
 */

import {
  getDayInfo,
  getTodaySolar,
  jdFromDate,
  lunarToSolar,
  solarToLunar,
  type SolarDate,
} from '../lunar/calendar';
import { EVENT_CATEGORIES, type CalendarEvent } from './types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatIcsDate(solar: SolarDate): string {
  return `${solar.year}${pad2(solar.month)}${pad2(solar.day)}`;
}

function formatIcsUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T` +
    `${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function nextSolarDay(solar: SolarDate): SolarDate {
  const d = new Date(solar.year, solar.month - 1, solar.day + 1);
  return { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() };
}

function isSolarLeap(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export interface ExpandedIcsOccurrence {
  solar: SolarDate;
  lunarLabel: string;
  canChiYear: string;
  yearsElapsed?: number;
  adjustedFrom30?: boolean;
}

/**
 * Expand a single CalendarEvent into concrete Solar occurrences for the next `yearsAhead` years.
 */
export function expandEventForIcs(
  event: CalendarEvent,
  fromSolar: SolarDate = getTodaySolar(),
  yearsAhead = 10
): ExpandedIcsOccurrence[] {
  const results: ExpandedIcsOccurrence[] = [];
  const fromJd = jdFromDate(fromSolar.day, fromSolar.month, fromSolar.year);

  if (event.calendarType === 'lunar') {
    const startLunarYear = solarToLunar(fromSolar.day, fromSolar.month, fromSolar.year).year;

    if (event.recurrence === 'yearly') {
      for (let offset = 0; offset <= yearsAhead + 2; offset++) {
        const ly = startLunarYear + offset;
        const converted = lunarToSolar(
          event.day,
          event.month,
          ly,
          Boolean(event.isLeapMonth),
          7,
          true
        );
        if (!converted || converted.jd < fromJd) continue;
        const info = getDayInfo(converted.day, converted.month, converted.year, fromSolar);
        const yearsElapsed = event.year && ly >= event.year ? ly - event.year : undefined;
        results.push({
          solar: info.solar,
          lunarLabel: `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' (Nhuận)' : ''}/${info.lunar.year} ÂL`,
          canChiYear: info.yearCanChi.label,
          yearsElapsed,
          adjustedFrom30: converted.clampedFrom30,
        });
        if (results.length >= yearsAhead) break;
      }
      return results;
    }

    if (event.recurrence === 'monthly') {
      // Export 12 upcoming lunar months
      let ly = startLunarYear;
      let lm = solarToLunar(fromSolar.day, fromSolar.month, fromSolar.year).month;
      for (let i = 0; i < 15 && results.length < 12; i++) {
        const converted = lunarToSolar(event.day, lm, ly, false, 7, true);
        if (converted && converted.jd >= fromJd) {
          const info = getDayInfo(converted.day, converted.month, converted.year, fromSolar);
          results.push({
            solar: info.solar,
            lunarLabel: `${info.lunar.day}/${info.lunar.month}/${info.lunar.year} ÂL`,
            canChiYear: info.yearCanChi.label,
            adjustedFrom30: converted.clampedFrom30,
          });
        }
        lm++;
        if (lm > 12) {
          lm = 1;
          ly++;
        }
      }
      return results;
    }

    // One-time lunar
    const ly = event.year ?? startLunarYear;
    const converted = lunarToSolar(event.day, event.month, ly, Boolean(event.isLeapMonth), 7, true);
    if (converted) {
      const info = getDayInfo(converted.day, converted.month, converted.year, fromSolar);
      results.push({
        solar: info.solar,
        lunarLabel: `${info.lunar.day}/${info.lunar.month}${info.lunar.leap ? ' (Nhuận)' : ''}/${info.lunar.year} ÂL`,
        canChiYear: info.yearCanChi.label,
        adjustedFrom30: converted.clampedFrom30,
      });
    }
    return results;
  }

  // Solar events
  if (event.recurrence === 'yearly') {
    for (let offset = 0; offset <= yearsAhead; offset++) {
      const sy = fromSolar.year + offset;
      const d = event.month === 2 && event.day === 29 && !isSolarLeap(sy) ? 28 : event.day;
      const jd = jdFromDate(d, event.month, sy);
      if (jd < fromJd) continue;
      const info = getDayInfo(d, event.month, sy, fromSolar);
      const yearsElapsed = event.year && sy >= event.year ? sy - event.year : undefined;
      results.push({
        solar: info.solar,
        lunarLabel: `${info.lunar.day}/${info.lunar.month}/${info.lunar.year} ÂL`,
        canChiYear: info.yearCanChi.label,
        yearsElapsed,
      });
      if (results.length >= yearsAhead) break;
    }
    return results;
  }

  if (event.recurrence === 'monthly') {
    let sy = fromSolar.year;
    let sm = fromSolar.month;
    for (let i = 0; i < 14 && results.length < 12; i++) {
      const maxD = new Date(sy, sm, 0).getDate();
      const d = Math.min(event.day, maxD);
      const jd = jdFromDate(d, sm, sy);
      if (jd >= fromJd) {
        const info = getDayInfo(d, sm, sy, fromSolar);
        results.push({
          solar: info.solar,
          lunarLabel: `${info.lunar.day}/${info.lunar.month}/${info.lunar.year} ÂL`,
          canChiYear: info.yearCanChi.label,
        });
      }
      sm++;
      if (sm > 12) {
        sm = 1;
        sy++;
      }
    }
    return results;
  }

  // One-time solar
  const sy = event.year ?? fromSolar.year;
  const maxD = new Date(sy, event.month, 0).getDate();
  const d = Math.min(event.day, maxD);
  const info = getDayInfo(d, event.month, sy, fromSolar);
  results.push({
    solar: info.solar,
    lunarLabel: `${info.lunar.day}/${info.lunar.month}/${info.lunar.year} ÂL`,
    canChiYear: info.yearCanChi.label,
  });
  return results;
}

/**
 * Generate a complete RFC 5545 .ics string for one or more CalendarEvents.
 */
export function generateIcsCalendar(
  events: CalendarEvent[],
  options?: { yearsAhead?: number; fromSolar?: SolarDate; calendarName?: string }
): string {
  const yearsAhead = options?.yearsAhead ?? 10;
  const fromSolar = options?.fromSolar ?? getTodaySolar();
  const calName = options?.calendarName ?? 'Lịch Việt Nam — Ngày Giỗ & Sự Kiện';
  const dtStamp = formatIcsUtcStamp(new Date());

  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//LichVietNam//v2.0//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcsText(calName)}`,
    'X-WR-TIMEZONE:Asia/Ho_Chi_Minh',
  ];

  for (const ev of events) {
    const occurrences = expandEventForIcs(ev, fromSolar, yearsAhead);
    const catLabel = EVENT_CATEGORIES[ev.category].label;

    for (const occ of occurrences) {
      const startStr = formatIcsDate(occ.solar);
      const endStr = formatIcsDate(nextSolarDay(occ.solar));
      const uid = `${ev.id}-${startStr}@lichviet.vn`;

      let summary = ev.title;
      if (occ.yearsElapsed !== undefined && occ.yearsElapsed > 0) {
        if (ev.category === 'gio') summary += ` (Giỗ lần ${occ.yearsElapsed})`;
        else if (ev.category === 'sinh_nhat') summary += ` (${occ.yearsElapsed} tuổi)`;
      }

      const descParts: string[] = [
        `Loại: ${catLabel}`,
        `Âm lịch: ${occ.lunarLabel} (Năm ${occ.canChiYear})`,
      ];
      if (occ.adjustedFrom30) {
        descParts.push('Lưu ý: Tháng âm lịch thiếu 29 ngày, chuyển sang ngày 29.');
      }
      if (ev.honoreeName) {
        descParts.push(
          `${ev.honoreeRelation ? `${ev.honoreeRelation}: ` : ''}${ev.honoreeName}`
        );
      }
      if (ev.note) {
        descParts.push(`Ghi chú: ${ev.note}`);
      }
      if (ev.checklist && ev.checklist.length > 0) {
        descParts.push(
          `Chuẩn bị:\n${ev.checklist.map((c) => `- ${c.text}`).join('\n')}`
        );
      }

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${uid}`);
      lines.push(`DTSTAMP:${dtStamp}`);
      lines.push(`DTSTART;VALUE=DATE:${startStr}`);
      lines.push(`DTEND;VALUE=DATE:${endStr}`);
      lines.push(`SUMMARY:${escapeIcsText(summary)}`);
      lines.push(`DESCRIPTION:${escapeIcsText(descParts.join('\n'))}`);
      if (ev.location) {
        lines.push(`LOCATION:${escapeIcsText(ev.location)}`);
      }
      lines.push(`CATEGORIES:${escapeIcsText(catLabel)}`);

      if (ev.reminderDaysBefore >= 0) {
        const trigger =
          ev.reminderDaysBefore === 0
            ? '-PT0M'
            : `-P${ev.reminderDaysBefore}D`;
        lines.push('BEGIN:VALARM');
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${escapeIcsText(`Nhắc lịch: ${summary}`)}`);
        lines.push(`TRIGGER:${trigger}`);
        lines.push('END:VALARM');
      }

      lines.push('END:VEVENT');
    }
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

/**
 * Trigger download (or native Web Share if supported) of a generated .ics file.
 */
export async function exportIcsFile(
  events: CalendarEvent[],
  fileName = 'lich-viet-10-nam.ics',
  yearsAhead = 10
): Promise<void> {
  const content = generateIcsCalendar(events, { yearsAhead });
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });

  // Try native file share on mobile browsers if available
  if (typeof navigator !== 'undefined' && 'canShare' in navigator) {
    try {
      const file = new File([blob], fileName, { type: 'text/calendar' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'Lịch Việt Nam (.ics)',
          text: 'File lịch Âm–Dương 10 năm tới từ ứng dụng Lịch Việt Nam (mở bằng Google Calendar hoặc Apple Calendar).',
          files: [file],
        });
        return;
      }
    } catch {
      // User cancelled or unsupported — fall through to direct download
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
