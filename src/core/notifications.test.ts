import { describe, expect, it } from 'vitest';
import {
  buildReminderNotifications,
  MAX_SCHEDULED_NOTIFICATIONS,
  parseReminderTime,
} from './notifications';
import type { CalendarEvent } from './events/types';

describe('Mobile Reminder Notification Scheduler', () => {
  const sampleGio: CalendarEvent = {
    id: 'gio-notif-1',
    title: 'Giỗ Ông Nội',
    category: 'gio',
    calendarType: 'lunar',
    day: 14,
    month: 11,
    year: 2018,
    recurrence: 'yearly',
    reminderDaysBefore: 3,
    note: 'Chuẩn bị hương hoa',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  const sampleBirthday: CalendarEvent = {
    id: 'sn-notif-1',
    title: 'Sinh nhật Mẹ',
    category: 'sinh_nhat',
    calendarType: 'solar',
    day: 20,
    month: 12,
    year: 1968,
    recurrence: 'yearly',
    reminderDaysBefore: 0,
    note: '',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };

  it('parses valid HH:mm reminder times safely', () => {
    expect(parseReminderTime('07:30')).toEqual({ hour: 7, minute: 30 });
    expect(parseReminderTime('20:00')).toEqual({ hour: 20, minute: 0 });
    expect(parseReminderTime('invalid')).toEqual({ hour: 8, minute: 0 });
  });

  it('schedules both advance reminder and on-the-day reminder sorted chronologically', () => {
    // Dec 10, 2026 06:00 AM
    const now = new Date(2026, 11, 10, 6, 0, 0);
    const list = buildReminderNotifications([sampleGio, sampleBirthday], now, {
      reminderTime: '08:30',
      horizonDays: 60,
    });

    // Giỗ Ông Nội (14/11/2026 ÂL = 22/12/2026 DL): advance on 19/12 + on-day on 22/12
    // Sinh nhật Mẹ (20/12/2026 DL, lead 0): on-day on 20/12
    expect(list).toHaveLength(3);
    expect(list[0].title).toContain('Sắp tới');
    expect(list[0].at.getDate()).toBe(19);
    expect(list[0].at.getHours()).toBe(8);
    expect(list[0].at.getMinutes()).toBe(30);

    expect(list[1].title).toContain('Sinh nhật Mẹ');
    expect(list[1].at.getDate()).toBe(20);

    expect(list[2].title).toContain('Hôm nay');
    expect(list[2].title).toContain('Giỗ Ông Nội');
    expect(list[2].at.getDate()).toBe(22);
    expect(list[2].extra.solarDay).toBe(22);
    expect(list[2].extra.solarMonth).toBe(12);
  });

  it('never exceeds the iOS-safe maximum notification limit', () => {
    const manyEvents: CalendarEvent[] = Array.from({ length: 50 }, (_, i) => ({
      ...sampleBirthday,
      id: `ev-${i}`,
      title: `Sự kiện ${i}`,
      day: (i % 28) + 1,
      month: ((i % 4) + 1),
      reminderDaysBefore: 3,
    }));

    const list = buildReminderNotifications(manyEvents, new Date(2026, 0, 1, 0, 0, 0), {
      horizonDays: 180,
    });
    expect(list.length).toBeLessThanOrEqual(MAX_SCHEDULED_NOTIFICATIONS);
  });
});
