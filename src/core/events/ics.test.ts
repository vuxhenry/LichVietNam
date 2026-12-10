import { describe, expect, it } from 'vitest';
import { expandEventForIcs, generateIcsCalendar } from './ics';
import { decodeFamilyShareCode, encodeFamilyShareCode } from './engine';
import type { CalendarEvent } from './types';

describe('10-Year .ics Exporter & Family QR Share Code (v2.0)', () => {
  const sampleGio: CalendarEvent = {
    id: 'gio-test-10y',
    title: 'Giỗ Ông Nội',
    category: 'gio',
    calendarType: 'lunar',
    day: 14,
    month: 11,
    year: 2018,
    recurrence: 'yearly',
    reminderDaysBefore: 3,
    honoreeRelation: 'Ông Nội',
    honoreeName: 'Nguyễn Văn An',
    location: 'Nhà thờ họ',
    note: 'Cúng lúc 10h sáng',
    checklist: [{ id: '1', text: 'Hoa cúc vàng', done: false }],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('expands a yearly lunar event across 10 consecutive years accurately', () => {
    const occs = expandEventForIcs(sampleGio, { day: 1, month: 1, year: 2026 }, 10);
    expect(occs).toHaveLength(10);
    // 1/1/2026 is 13/11/2025 ÂL, so 10 consecutive lunar years span 2025..2034 ÂL
    expect(occs[0].lunarLabel).toContain('14/11/2025');
    expect(occs[9].lunarLabel).toContain('14/11/2034');
    expect(occs[9].solar.year).toBeGreaterThanOrEqual(2034);
  });

  it('generates valid RFC 5545 VCALENDAR with VEVENT and VALARM blocks', () => {
    const ics = generateIcsCalendar([sampleGio], {
      fromSolar: { day: 1, month: 1, year: 2026 },
      yearsAhead: 5,
    });
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('END:VCALENDAR');
    expect(ics.match(/BEGIN:VEVENT/g)?.length).toBe(5);
    expect(ics).toContain('TRIGGER:-P3D');
    expect(ics).toContain('LOCATION:Nhà thờ họ');
    expect(ics).toContain('Giỗ Ông Nội');
  });

  it('encodes and decodes compact Family QR share code preserving Vietnamese diacritics', () => {
    const code = encodeFamilyShareCode([sampleGio]);
    expect(code.startsWith('LV2:')).toBe(true);
    const decoded = decodeFamilyShareCode(`https://lichviet.app/#share=${encodeURIComponent(code)}`);
    expect(decoded).toHaveLength(1);
    expect(decoded[0].title).toBe('Giỗ Ông Nội');
    expect(decoded[0].honoreeName).toBe('Nguyễn Văn An');
    expect(decoded[0].calendarType).toBe('lunar');
    expect(decoded[0].day).toBe(14);
    expect(decoded[0].month).toBe(11);
  });
});
