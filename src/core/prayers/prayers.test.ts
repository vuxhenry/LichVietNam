import { describe, expect, it } from 'vitest';
import { getDayInfo } from '../lunar/calendar';
import { PRAYER_TEMPLATES } from './prayers';
import type { CalendarEvent } from '../events/types';

describe('Sổ Văn Khấn Cổ Truyền (v2.0)', () => {
  it('auto-fills Lunar date, Can Chi, ancestor name, and anniversary count for Ngày Giỗ', () => {
    const dayInfo = getDayInfo(17, 2, 2026); // Mùng 1 Tết Bính Ngọ
    const gioTemplate = PRAYER_TEMPLATES.find((p) => p.id === 'ngay_gio')!;
    const gioEvent: CalendarEvent = {
      id: 'g1',
      title: 'Giỗ Ông Nội',
      category: 'gio',
      calendarType: 'lunar',
      day: 1,
      month: 1,
      year: 2016,
      recurrence: 'yearly',
      reminderDaysBefore: 3,
      honoreeRelation: 'Ông Nội',
      honoreeName: 'Nguyễn Văn An',
      location: 'Từ đường họ Nguyễn',
      note: '',
      createdAt: '',
      updatedAt: '',
    };

    const text = gioTemplate.render({
      dayInfo,
      host: { hostName: 'Nguyễn Minh Quân', address: 'Hà Nội' },
      event: gioEvent,
      yearsElapsed: 10,
    });

    expect(text).toContain('Bính Ngọ');
    expect(text).toContain('Nguyễn Minh Quân');
    expect(text).toContain('Ông Nội');
    expect(text).toContain('Nguyễn Văn An');
    expect(text).toContain('giỗ lần thứ 10');
  });

  it('renders all 8 traditional prayer templates cleanly', () => {
    const dayInfo = getDayInfo(9, 12, 2026);
    expect(PRAYER_TEMPLATES).toHaveLength(8);
    for (const tpl of PRAYER_TEMPLATES) {
      const rendered = tpl.render({
        dayInfo,
        host: { hostName: 'Trần Văn Nam', address: 'TP. Hồ Chí Minh' },
      });
      expect(rendered.length).toBeGreaterThan(150);
      expect(rendered).toContain('Trần Văn Nam');
    }
  });
});
