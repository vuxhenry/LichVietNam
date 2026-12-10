import { describe, expect, it } from 'vitest';
import { getDayInfo, lunarToSolar } from './calendar';
import {
  evaluateDayForPurpose,
  findBestAuspiciousDays,
  getUserBirthProfile,
} from './auspiciousFinder';

describe('Smart Auspicious Date Finder (v2.0)', () => {
  it('computes accurate user birth Can Chi and Ngũ Hành Nạp Âm', () => {
    const p1990 = getUserBirthProfile(1990);
    expect(p1990.canChi).toBe('Canh Ngọ');
    expect(p1990.napAm.name).toBe('Lộ Bàng Thổ');
    expect(p1990.napAm.element).toBe('Thổ');
  });

  it('flags Tam Nương and Nguyệt Kỵ taboo days properly', () => {
    // 5th of Lunar Month 4, 2026 -> Nguyệt Kỵ
    const nkSolar = lunarToSolar(5, 4, 2026, false)!;
    const nkInfo = getDayInfo(nkSolar.day, nkSolar.month, nkSolar.year);
    const nkEval = evaluateDayForPurpose(nkInfo, 'khai_truong');
    expect(nkEval.hasMajorTaboo).toBe(true);
    expect(nkEval.cautions.some((c) => c.includes('Nguyệt Kỵ'))).toBe(true);

    // 7th of Lunar Month 4, 2026 -> Tam Nương
    const tnSolar = lunarToSolar(7, 4, 2026, false)!;
    const tnInfo = getDayInfo(tnSolar.day, tnSolar.month, tnSolar.year);
    const tnEval = evaluateDayForPurpose(tnInfo, 'cuoi_hoi');
    expect(tnEval.hasMajorTaboo).toBe(true);
    expect(tnEval.cautions.some((c) => c.includes('Tam Nương'))).toBe(true);
  });

  it('finds and ranks best auspicious days excluding taboo days and respecting weekend filter', () => {
    const best = findBestAuspiciousDays({
      purpose: 'khai_truong',
      fromSolar: { day: 1, month: 12, year: 2026 },
      daysCount: 60,
      birthYear: 1990,
      excludeTabooDays: true,
      limit: 8,
    });
    expect(best.length).toBeGreaterThan(0);
    expect(best[0].score).toBeGreaterThanOrEqual(best[best.length - 1].score);
    expect(best.every((b) => !b.hasMajorTaboo)).toBe(true);

    const weekends = findBestAuspiciousDays({
      purpose: 'cuoi_hoi',
      fromSolar: { day: 1, month: 12, year: 2026 },
      daysCount: 60,
      weekendsOnly: true,
      limit: 5,
    });
    expect(weekends.length).toBeGreaterThan(0);
    expect(weekends.every((r) => r.dayInfo.dayOfWeek === 0 || r.dayInfo.dayOfWeek === 6)).toBe(true);
  });
});
