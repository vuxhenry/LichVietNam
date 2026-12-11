import { describe, expect, it } from 'vitest';
import {
  buildReminderNotifications,
  formatReminderTime,
  parseReminderTime,
} from './notifications';
import type { CalendarEvent } from './events/types';

function makeEvent(overrides: Partial<CalendarEvent> = {}): CalendarEvent {
  return {
    id: 'ev-1',
    title: 'Giỗ Ông Nội',
    category: 'gio',
    calendarType: 'solar',
    day: 20,
    month: 12,
    recurrence: 'yearly',
    reminderDaysBefore: 3,
    reminderDailyUntilEvent: true,
    note: 'Chuẩn bị mâm cơm',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

describe('Mobile Push / Local Notification Scheduler', () => {
  it('parses and formats reminder time safely with fallback', () => {
    expect(parseReminderTime('07:30')).toEqual({ hour: 7, minute: 30 });
    expect(parseReminderTime('21:05')).toEqual({ hour: 21, minute: 5 });
    expect(parseReminderTime('invalid')).toEqual({ hour: 8, minute: 0 });
    expect(formatReminderTime('7:05')).toBe('07:05');
    expect(formatReminderTime(undefined, '09:15')).toBe('09:15');
  });

  it('schedules daily reminders at the event-specific time up to the event day', () => {
    const now = new Date(2026, 11, 10, 9, 0, 0); // 10 Dec 2026 09:00
    const event = makeEvent({
      day: 20,
      month: 12,
      reminderDaysBefore: 3,
      reminderTime: '07:45',
      reminderDailyUntilEvent: true,
    });

    const planned = buildReminderNotifications([event], now, {
      reminderTime: '08:00',
      horizonDays: 30,
    });

    // 17 Dec (-3), 18 Dec (-2), 19 Dec (-1), 20 Dec (0) = 4 notifications
    expect(planned).toHaveLength(4);
    expect(planned.map((p) => p.at.getDate())).toEqual([17, 18, 19, 20]);
    for (const item of planned) {
      expect(item.at.getHours()).toBe(7);
      expect(item.at.getMinutes()).toBe(45);
    }
    expect(planned[0].title).toContain('Còn 3 ngày');
    expect(planned[1].title).toContain('Còn 2 ngày');
    expect(planned[2].title).toContain('Ngày mai');
    expect(planned[3].title).toContain('Hôm nay');
  });

  it('schedules only advance day and event day when reminderDailyUntilEvent is false', () => {
    const now = new Date(2026, 11, 10, 9, 0, 0);
    const event = makeEvent({
      day: 20,
      month: 12,
      reminderDaysBefore: 5,
      reminderTime: '19:30',
      reminderDailyUntilEvent: false,
    });

    const planned = buildReminderNotifications([event], now, {
      reminderTime: '08:00',
      horizonDays: 30,
    });

    expect(planned).toHaveLength(2);
    expect(planned[0].at.getDate()).toBe(15);
    expect(planned[0].at.getHours()).toBe(19);
    expect(planned[0].at.getMinutes()).toBe(30);
    expect(planned[0].title).toContain('Còn 5 ngày');
    expect(planned[1].at.getDate()).toBe(20);
    expect(planned[1].title).toContain('Hôm nay');
  });

  it('schedules only once on the event day when reminderDaysBefore is 0', () => {
    const now = new Date(2026, 11, 10, 9, 0, 0);
    const event = makeEvent({
      day: 20,
      month: 12,
      reminderDaysBefore: 0,
      reminderTime: '06:15',
    });

    const planned = buildReminderNotifications([event], now, {
      reminderTime: '08:00',
      horizonDays: 30,
    });

    expect(planned).toHaveLength(1);
    expect(planned[0].at.getDate()).toBe(20);
    expect(planned[0].at.getHours()).toBe(6);
    expect(planned[0].at.getMinutes()).toBe(15);
    expect(planned[0].title).toContain('Hôm nay');
  });

  it('caps scheduled notifications cleanly below iOS 64-notification limit', () => {
    const now = new Date(2026, 0, 1, 6, 0, 0);
    const manyEvents: CalendarEvent[] = Array.from({ length: 40 }, (_, i) =>
      makeEvent({
        id: `ev-${i}`,
        title: `Sự kiện ${i + 1}`,
        day: (i % 28) + 1,
        month: (i % 6) + 1,
        reminderDaysBefore: 3,
        reminderDailyUntilEvent: true,
      })
    );

    const planned = buildReminderNotifications(manyEvents, now, {
      horizonDays: 180,
      maxCount: 60,
    });

    expect(planned.length).toBeLessThanOrEqual(60);
    for (let i = 1; i < planned.length; i++) {
      expect(planned[i].at.getTime()).toBeGreaterThanOrEqual(planned[i - 1].at.getTime());
    }
  });
});
