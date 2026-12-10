import { describe, expect, it } from 'vitest';
import { getUpcomingHolidayCountdowns, spotlightSearch } from './spotlight';
import { createSampleEvents } from '../events/engine';

describe('Spotlight Search & Tết Countdown Engine (v3.0)', () => {
  const fromRef = { day: 9, month: 12, year: 2026 };
  const sampleEvents = createSampleEvents();

  it('computes accurate Tết Đinh Mùi 2027 countdown from Dec 9, 2026', () => {
    const countdowns = getUpcomingHolidayCountdowns(fromRef);
    const tet = countdowns.find((c) => c.isTet);
    expect(tet).toBeDefined();
    expect(tet!.title).toContain('Đinh Mùi');
    expect(tet!.solar).toMatchObject({ day: 6, month: 2, year: 2027 });
    expect(tet!.daysUntil).toBe(59);
  });

  it('resolves diacritic-insensitive holiday, solar term, lunar phrase, and personal event queries', () => {
    const tetResults = spotlightSearch('tet 2027', sampleEvents, fromRef);
    expect(tetResults.some((r) => r.solar?.day === 6 && r.solar?.month === 2 && r.solar?.year === 2027)).toBe(true);

    const tkResults = spotlightSearch('thanh minh', sampleEvents, fromRef);
    expect(tkResults.some((r) => r.kind === 'solar_term' && r.title.includes('Thanh Minh'))).toBe(true);

    const ramResults = spotlightSearch('ram thang 7', sampleEvents, fromRef);
    expect(ramResults.some((r) => r.title.includes('Rằm'))).toBe(true);

    const evResults = spotlightSearch('gio ong', sampleEvents, fromRef);
    expect(evResults.some((r) => r.kind === 'event' && r.title.includes('Ông Nội'))).toBe(true);

    const directLunar = spotlightSearch('15/8 al', sampleEvents, fromRef);
    expect(directLunar.some((r) => r.kind === 'date' && r.badge === 'Âm lịch')).toBe(true);
  });
});
