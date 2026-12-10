import { describe, expect, it } from 'vitest';
import { getDayInfo, lunarToSolar } from '../lunar/calendar';
import {
  exportEventsToJson,
  getEventsForDay,
  getNextOccurrence,
  parseImportedEvents,
} from './engine';
import type { CalendarEvent } from './types';

describe('Events, Lunar Ngày Giỗ & Backup Engine', () => {
  const sampleGio: CalendarEvent = {
    id: 'gio-1',
    title: 'Giỗ Cụ Nội',
    category: 'gio',
    calendarType: 'lunar',
    day: 10,
    month: 3,
    year: 2016,
    recurrence: 'yearly',
    reminderDaysBefore: 3,
    note: 'Cúng tại nhà thờ họ',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('matches yearly lunar events on the exact converted solar date', () => {
    const solarDate = lunarToSolar(10, 3, 2026, false);
    expect(solarDate).not.toBeNull();

    const dayInfo = getDayInfo(solarDate!.day, solarDate!.month, solarDate!.year);
    const matches = getEventsForDay([sampleGio], dayInfo);
    expect(matches).toHaveLength(1);
    expect(matches[0].event.id).toBe('gio-1');
    expect(matches[0].yearsElapsed).toBe(10);
  });

  it('clamps lunar day 30 yearly event to day 29 in a 29-day lunar month', () => {
    const gio30: CalendarEvent = {
      ...sampleGio,
      id: 'gio-30',
      title: 'Giỗ ngày 30 tháng Chạp',
      day: 30,
      month: 12,
    };

    // Find a 29-day lunar month 12 (e.g., check 2024 or 2025)
    let found29MonthYear = 2024;
    for (let y = 2024; y <= 2028; y++) {
      const s = lunarToSolar(1, 12, y, false);
      if (s) {
        const info = getDayInfo(s.day, s.month, s.year);
        if (info.lunar.monthLength === 29) {
          found29MonthYear = y;
          break;
        }
      }
    }

    const day29Solar = lunarToSolar(29, 12, found29MonthYear, false);
    expect(day29Solar).not.toBeNull();
    const dayInfo = getDayInfo(day29Solar!.day, day29Solar!.month, day29Solar!.year);
    expect(dayInfo.lunar.monthLength).toBe(29);

    const matches = getEventsForDay([gio30], dayInfo);
    expect(matches).toHaveLength(1);
    expect(matches[0].adjustedFrom30).toBe(true);
  });

  it('finds next upcoming occurrence accurately for both Lunar and Solar events', () => {
    const nextGio = getNextOccurrence(sampleGio, { day: 1, month: 1, year: 2026 });
    expect(nextGio).not.toBeNull();
    expect(nextGio!.lunar.day).toBe(10);
    expect(nextGio!.lunar.month).toBe(3);
    expect(nextGio!.lunar.year).toBe(2026);
    expect(nextGio!.daysUntil).toBeGreaterThan(0);
  });

  it('exports and imports JSON backups cleanly', () => {
    const json = exportEventsToJson([sampleGio]);
    const restored = parseImportedEvents(json);
    expect(restored).toHaveLength(1);
    expect(restored[0].title).toBe(sampleGio.title);
    expect(restored[0].calendarType).toBe('lunar');
    expect(restored[0].day).toBe(10);
    expect(restored[0].month).toBe(3);
  });
});
