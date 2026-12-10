import {
  getDayInfo,
  jdFromDate,
  jdToDate,
  lunarToSolar,
  solarToLunar,
  type DayInfo,
  type SolarDate,
} from '../lunar/calendar';
import type { CalendarEvent, ChecklistItem, EventMatch, UpcomingEventOccurrence } from './types';

function isSolarLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

function daysInSolarMonth(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

/**
 * Determine whether a CalendarEvent occurs on a given DayInfo.
 */
export function matchEventOnDay(event: CalendarEvent, dayInfo: DayInfo): EventMatch | null {
  const { solar, lunar } = dayInfo;

  if (event.calendarType === 'solar') {
    if (event.recurrence === 'none') {
      const targetYear = event.year ?? solar.year;
      if (solar.year === targetYear && solar.month === event.month && solar.day === event.day) {
        return { event };
      }
      return null;
    }

    if (event.recurrence === 'yearly') {
      const effectiveDay =
        event.month === 2 && event.day === 29 && !isSolarLeapYear(solar.year) ? 28 : event.day;
      if (solar.month === event.month && solar.day === effectiveDay) {
        const yearsElapsed =
          event.year && solar.year >= event.year ? solar.year - event.year : undefined;
        return { event, yearsElapsed };
      }
      return null;
    }

    const monthMax = daysInSolarMonth(solar.month, solar.year);
    const effectiveDay = Math.min(event.day, monthMax);
    if (solar.day === effectiveDay) {
      return { event };
    }
    return null;
  }

  // Lunar calendar event
  if (event.recurrence === 'none') {
    const targetYear = event.year ?? lunar.year;
    if (
      lunar.year === targetYear &&
      lunar.month === event.month &&
      Boolean(event.isLeapMonth) === lunar.leap
    ) {
      if (event.day === 30 && lunar.monthLength === 29 && lunar.day === 29) {
        return { event, adjustedFrom30: true };
      }
      if (lunar.day === event.day) {
        return { event };
      }
    }
    return null;
  }

  if (event.recurrence === 'yearly') {
    const leapMatches = event.isLeapMonth ? lunar.leap : !lunar.leap;
    if (!leapMatches || lunar.month !== event.month) {
      return null;
    }
    const yearsElapsed =
      event.year && lunar.year >= event.year ? lunar.year - event.year : undefined;
    if (event.day === 30 && lunar.monthLength === 29 && lunar.day === 29) {
      return { event, adjustedFrom30: true, yearsElapsed };
    }
    if (lunar.day === event.day) {
      return { event, yearsElapsed };
    }
    return null;
  }

  // Monthly lunar
  if (event.day === 30 && lunar.monthLength === 29 && lunar.day === 29) {
    return { event, adjustedFrom30: true };
  }
  if (lunar.day === event.day) {
    return { event };
  }
  return null;
}

export function getEventsForDay(events: CalendarEvent[], dayInfo: DayInfo): EventMatch[] {
  const matches: EventMatch[] = [];
  for (const ev of events) {
    const m = matchEventOnDay(ev, dayInfo);
    if (m) matches.push(m);
  }
  return matches;
}

export function getNextOccurrence(
  event: CalendarEvent,
  fromSolar: SolarDate,
  horizonDays = 400
): UpcomingEventOccurrence | null {
  const fromJd = jdFromDate(fromSolar.day, fromSolar.month, fromSolar.year);

  if (event.calendarType === 'solar' && event.recurrence === 'yearly') {
    for (let y = fromSolar.year; y <= fromSolar.year + 2; y++) {
      const effectiveDay =
        event.month === 2 && event.day === 29 && !isSolarLeapYear(y) ? 28 : event.day;
      const jd = jdFromDate(effectiveDay, event.month, y);
      if (jd >= fromJd && jd - fromJd <= horizonDays) {
        const solar = { day: effectiveDay, month: event.month, year: y };
        const lunar = solarToLunar(solar.day, solar.month, solar.year);
        const yearsElapsed = event.year && y >= event.year ? y - event.year : undefined;
        return { event, solar, lunar, daysUntil: jd - fromJd, yearsElapsed };
      }
    }
    return null;
  }

  if (event.calendarType === 'solar' && event.recurrence === 'none') {
    const y = event.year ?? fromSolar.year;
    const jd = jdFromDate(event.day, event.month, y);
    if (jd >= fromJd && jd - fromJd <= horizonDays) {
      const solar = { day: event.day, month: event.month, year: y };
      const lunar = solarToLunar(solar.day, solar.month, solar.year);
      return { event, solar, lunar, daysUntil: jd - fromJd };
    }
    return null;
  }

  if (event.calendarType === 'lunar' && event.recurrence === 'yearly') {
    const fromLunar = solarToLunar(fromSolar.day, fromSolar.month, fromSolar.year);
    for (let ly = fromLunar.year - 1; ly <= fromLunar.year + 2; ly++) {
      const converted = lunarToSolar(
        event.day,
        event.month,
        ly,
        Boolean(event.isLeapMonth),
        7,
        true
      );
      if (!converted) continue;
      if (converted.jd >= fromJd && converted.jd - fromJd <= horizonDays) {
        const solar = { day: converted.day, month: converted.month, year: converted.year };
        const lunar = solarToLunar(solar.day, solar.month, solar.year);
        const yearsElapsed = event.year && ly >= event.year ? ly - event.year : undefined;
        return {
          event,
          solar,
          lunar,
          daysUntil: converted.jd - fromJd,
          adjustedFrom30: converted.clampedFrom30,
          yearsElapsed,
        };
      }
    }
    return null;
  }

  if (event.calendarType === 'lunar' && event.recurrence === 'none') {
    const fromLunar = solarToLunar(fromSolar.day, fromSolar.month, fromSolar.year);
    const ly = event.year ?? fromLunar.year;
    const converted = lunarToSolar(
      event.day,
      event.month,
      ly,
      Boolean(event.isLeapMonth),
      7,
      true
    );
    if (!converted) return null;
    if (converted.jd >= fromJd && converted.jd - fromJd <= horizonDays) {
      const solar = { day: converted.day, month: converted.month, year: converted.year };
      const lunar = solarToLunar(solar.day, solar.month, solar.year);
      return {
        event,
        solar,
        lunar,
        daysUntil: converted.jd - fromJd,
        adjustedFrom30: converted.clampedFrom30,
      };
    }
    return null;
  }

  const scanLimit = Math.min(horizonDays, 40);
  for (let offset = 0; offset <= scanLimit; offset++) {
    const s = jdToDate(fromJd + offset);
    const info = getDayInfo(s.day, s.month, s.year, fromSolar);
    const match = matchEventOnDay(event, info);
    if (match) {
      return {
        event,
        solar: info.solar,
        lunar: info.lunar,
        daysUntil: offset,
        adjustedFrom30: match.adjustedFrom30,
        yearsElapsed: match.yearsElapsed,
      };
    }
  }
  return null;
}

export function getUpcomingOccurrences(
  events: CalendarEvent[],
  fromSolar: SolarDate,
  horizonDays = 400
): UpcomingEventOccurrence[] {
  const list: UpcomingEventOccurrence[] = [];
  for (const ev of events) {
    const next = getNextOccurrence(ev, fromSolar, horizonDays);
    if (next) list.push(next);
  }
  return list.sort((a, b) => a.daysUntil - b.daysUntil);
}

export function exportEventsToJson(events: CalendarEvent[]): string {
  return JSON.stringify(
    {
      app: 'LichVietNam',
      version: 2,
      exportedAt: new Date().toISOString(),
      events,
    },
    null,
    2
  );
}

const VALID_CATEGORIES = new Set(['gio', 'sinh_nhat', 'ky_niem', 'cong_viec', 'ghi_chu']);
const VALID_CALENDARS = new Set(['lunar', 'solar']);
const VALID_RECURRENCE = new Set(['yearly', 'monthly', 'none']);

function normalizeChecklist(raw: unknown): ChecklistItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items: ChecklistItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (typeof entry === 'string' && entry.trim()) {
      items.push({ id: `chk-${i}-${Date.now()}`, text: entry.trim(), done: false });
    } else if (typeof entry === 'object' && entry !== null) {
      const r = entry as Record<string, unknown>;
      const text = typeof r.text === 'string' ? r.text.trim() : '';
      if (text) {
        items.push({
          id: typeof r.id === 'string' && r.id ? r.id : `chk-${i}-${Date.now()}`,
          text,
          done: Boolean(r.done),
        });
      }
    }
  }
  return items.length > 0 ? items : undefined;
}

export function parseImportedEvents(jsonString: string): CalendarEvent[] {
  const parsed = JSON.parse(jsonString) as unknown;
  const rawList = Array.isArray(parsed)
    ? parsed
    : typeof parsed === 'object' && parsed !== null && Array.isArray((parsed as { events?: unknown }).events)
      ? (parsed as { events: unknown[] }).events
      : null;

  if (!rawList) {
    throw new Error('File JSON không đúng định dạng sao lưu của Lịch Việt Nam.');
  }

  const now = new Date().toISOString();
  const validated: CalendarEvent[] = [];

  for (const item of rawList) {
    if (typeof item !== 'object' || item === null) continue;
    const rec = item as Record<string, unknown>;
    const title = typeof rec.title === 'string' ? rec.title.trim() : '';
    const day = Number(rec.day);
    const month = Number(rec.month);
    if (!title || !Number.isInteger(day) || day < 1 || day > 31 || !Number.isInteger(month) || month < 1 || month > 12) {
      continue;
    }
    const category = VALID_CATEGORIES.has(String(rec.category))
      ? (String(rec.category) as CalendarEvent['category'])
      : 'ghi_chu';
    const calendarType = VALID_CALENDARS.has(String(rec.calendarType))
      ? (String(rec.calendarType) as CalendarEvent['calendarType'])
      : 'solar';
    const recurrence = VALID_RECURRENCE.has(String(rec.recurrence))
      ? (String(rec.recurrence) as CalendarEvent['recurrence'])
      : 'yearly';
    const yearVal = rec.year !== undefined && rec.year !== null && rec.year !== '' ? Number(rec.year) : undefined;

    validated.push({
      id: typeof rec.id === 'string' && rec.id.trim() ? rec.id : `ev-${Date.now()}-${validated.length}`,
      title,
      category,
      calendarType,
      day: calendarType === 'lunar' ? Math.min(day, 30) : day,
      month,
      year: yearVal && Number.isInteger(yearVal) ? yearVal : undefined,
      isLeapMonth: Boolean(rec.isLeapMonth),
      recurrence,
      reminderDaysBefore: Number.isFinite(Number(rec.reminderDaysBefore)) ? Number(rec.reminderDaysBefore) : 1,
      note: typeof rec.note === 'string' ? rec.note : '',
      honoreeName: typeof rec.honoreeName === 'string' && rec.honoreeName.trim() ? rec.honoreeName.trim() : undefined,
      honoreeRelation: typeof rec.honoreeRelation === 'string' && rec.honoreeRelation.trim() ? rec.honoreeRelation.trim() : undefined,
      location: typeof rec.location === 'string' && rec.location.trim() ? rec.location.trim() : undefined,
      checklist: normalizeChecklist(rec.checklist),
      createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : now,
      updatedAt: typeof rec.updatedAt === 'string' ? rec.updatedAt : now,
    });
  }

  if (validated.length === 0 && rawList.length > 0) {
    throw new Error('Không tìm thấy sự kiện hợp lệ trong file sao lưu.');
  }
  return validated;
}

/**
 * Compact UTF-8 safe base64 encoding for QR Family Calendar Sharing (no account needed).
 */
interface CompactShareEvent {
  t: string;        // title
  c: string;        // category
  l: 0 | 1;         // 1 = lunar, 0 = solar
  d: number;        // day
  m: number;        // month
  y?: number;       // year
  lp?: 1;           // leap month
  r: 'y' | 'm' | 'n'; // recurrence
  b: number;        // reminderDaysBefore
  n?: string;       // note
  hn?: string;      // honoreeName
  hr?: string;      // honoreeRelation
  loc?: string;     // location
}

function utf8ToBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToUtf8(b64: string): string {
  const padded = b64.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeFamilyShareCode(events: CalendarEvent[]): string {
  const compact: CompactShareEvent[] = events.slice(0, 25).map((e) => {
    const out: CompactShareEvent = {
      t: e.title,
      c: e.category,
      l: e.calendarType === 'lunar' ? 1 : 0,
      d: e.day,
      m: e.month,
      r: e.recurrence === 'yearly' ? 'y' : e.recurrence === 'monthly' ? 'm' : 'n',
      b: e.reminderDaysBefore,
    };
    if (e.year) out.y = e.year;
    if (e.isLeapMonth) out.lp = 1;
    if (e.note) out.n = e.note.slice(0, 120);
    if (e.honoreeName) out.hn = e.honoreeName;
    if (e.honoreeRelation) out.hr = e.honoreeRelation;
    if (e.location) out.loc = e.location;
    return out;
  });
  return `LV2:${utf8ToBase64Url(JSON.stringify(compact))}`;
}

export function decodeFamilyShareCode(input: string): CalendarEvent[] {
  const trimmed = input.trim();
  let code = trimmed;
  // Also accept full URL containing #share=LV2:...
  const hashIdx = trimmed.indexOf('share=');
  if (hashIdx >= 0) {
    code = decodeURIComponent(trimmed.slice(hashIdx + 6).split('&')[0]);
  }
  if (!code.startsWith('LV2:')) {
    // Fallback: maybe user pasted raw JSON
    return parseImportedEvents(code);
  }
  const raw = JSON.parse(base64UrlToUtf8(code.slice(4))) as CompactShareEvent[];
  if (!Array.isArray(raw)) {
    throw new Error('Mã chia sẻ gia đình không hợp lệ.');
  }
  const now = new Date().toISOString();
  return raw.map((item, idx) => ({
    id: `shared-${Date.now()}-${idx}`,
    title: String(item.t || 'Sự kiện gia đình').trim(),
    category: VALID_CATEGORIES.has(item.c) ? (item.c as CalendarEvent['category']) : 'gio',
    calendarType: item.l === 1 ? 'lunar' : 'solar',
    day: Math.min(Math.max(1, Number(item.d) || 1), item.l === 1 ? 30 : 31),
    month: Math.min(Math.max(1, Number(item.m) || 1), 12),
    year: item.y ? Number(item.y) : undefined,
    isLeapMonth: item.lp === 1,
    recurrence: item.r === 'm' ? 'monthly' : item.r === 'n' ? 'none' : 'yearly',
    reminderDaysBefore: Number.isFinite(Number(item.b)) ? Number(item.b) : 3,
    note: item.n ?? '',
    honoreeName: item.hn,
    honoreeRelation: item.hr,
    location: item.loc,
    createdAt: now,
    updatedAt: now,
  }));
}

export function createSampleEvents(): CalendarEvent[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-gio-ong',
      title: 'Giỗ Ông Nội (Mẫu)',
      category: 'gio',
      calendarType: 'lunar',
      day: 14,
      month: 11,
      year: 2018,
      isLeapMonth: false,
      recurrence: 'yearly',
      reminderDaysBefore: 3,
      honoreeRelation: 'Ông Nội',
      honoreeName: 'Nguyễn Văn An',
      location: 'Nhà thờ họ / Từ đường gia đình',
      note: 'Con cháu tề tựu lúc 10h00 sáng.',
      checklist: [
        { id: 'c1', text: 'Dọn dẹp, lau chùi bàn thờ gia tiên', done: false },
        { id: 'c2', text: 'Hoa cúc vàng, hương nhang & trầu cau', done: false },
        { id: 'c3', text: 'Mâm cơm cúng giỗ & trái cây ngũ quả', done: false },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-sinhnhat-me',
      title: 'Sinh nhật Mẹ (Mẫu)',
      category: 'sinh_nhat',
      calendarType: 'solar',
      day: 20,
      month: 12,
      year: 1968,
      recurrence: 'yearly',
      reminderDaysBefore: 3,
      honoreeRelation: 'Mẹ',
      honoreeName: 'Trần Thị Hoa',
      note: 'Đặt bánh kem và đặt bàn ăn tối cùng gia đình.',
      checklist: [
        { id: 's1', text: 'Đặt bánh kem ít ngọt', done: false },
        { id: 's2', text: 'Mua hoa tươi & quà tặng', done: false },
      ],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-ram-hang-thang',
      title: 'Cúng Rằm hàng tháng (Mẫu)',
      category: 'ky_niem',
      calendarType: 'lunar',
      day: 15,
      month: 1,
      recurrence: 'monthly',
      reminderDaysBefore: 1,
      note: 'Mua hoa tươi, trái cây thắp hương ngày Rằm.',
      createdAt: now,
      updatedAt: now,
    },
  ];
}
