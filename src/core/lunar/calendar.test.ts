import { describe, expect, it } from 'vitest';
import {
  getAuspiciousDaysInMonth,
  getDayInfo,
  getLeapMonthOfLunarYear,
  getYearSolarTerms,
  jdFromDate,
  jdToDate,
  lunarToSolar,
  solarToLunar,
} from './calendar';

describe('Vietnamese Lunar Calendar Engine (UTC+7)', () => {
  it('accurately computes Tết Nguyên Đán dates across multiple years', () => {
    // 2024 Giáp Thìn: 10/02/2024
    const tet2024 = solarToLunar(10, 2, 2024);
    expect(tet2024).toMatchObject({ day: 1, month: 1, year: 2024, leap: false });

    // 2025 Ất Tỵ: 29/01/2025
    const tet2025 = solarToLunar(29, 1, 2025);
    expect(tet2025).toMatchObject({ day: 1, month: 1, year: 2025, leap: false });

    // 2026 Bính Ngọ: 17/02/2026
    const tet2026 = solarToLunar(17, 2, 2026);
    expect(tet2026).toMatchObject({ day: 1, month: 1, year: 2026, leap: false });

    // 2027 Đinh Mùi: 06/02/2027
    const tet2027 = solarToLunar(6, 2, 2027);
    expect(tet2027).toMatchObject({ day: 1, month: 1, year: 2027, leap: false });
  });

  it('accurately identifies Can Chi and Ngũ Hành Nạp Âm for Tết 2026', () => {
    const info = getDayInfo(17, 2, 2026);
    expect(info.yearCanChi.label).toBe('Bính Ngọ');
    expect(info.yearNapAm.name).toBe('Thiên Hà Thủy');
    expect(info.lunar.day).toBe(1);
    expect(info.lunar.month).toBe(1);
    expect(info.holidays.some((h) => h.name.includes('Tết Nguyên Đán'))).toBe(true);
  });

  it('accurately detects leap months (tháng nhuận)', () => {
    expect(getLeapMonthOfLunarYear(2023)).toBe(2);
    expect(getLeapMonthOfLunarYear(2024)).toBeNull();
    expect(getLeapMonthOfLunarYear(2025)).toBe(6);
    expect(getLeapMonthOfLunarYear(2026)).toBeNull();
  });

  it('performs exact round-trip Solar -> Lunar -> Solar for every day from 2024 to 2026', () => {
    const startJd = jdFromDate(1, 1, 2024);
    const endJd = jdFromDate(31, 12, 2026);
    for (let jd = startJd; jd <= endJd; jd++) {
      const s = jdToDate(jd);
      const l = solarToLunar(s.day, s.month, s.year);
      const back = lunarToSolar(l.day, l.month, l.year, l.leap);
      expect(back).not.toBeNull();
      expect(back!.day).toBe(s.day);
      expect(back!.month).toBe(s.month);
      expect(back!.year).toBe(s.year);
    }
  });

  it('computes all 24 Tiết Khí in chronological order for 2026', () => {
    const terms = getYearSolarTerms(2026);
    expect(terms).toHaveLength(24);
    expect(terms[0].term.name).toBe('Tiểu Hàn');
    const lapXuan = terms.find((t) => t.term.name === 'Lập Xuân');
    expect(lapXuan).toBeDefined();
    expect(lapXuan!.solar).toMatchObject({ day: 4, month: 2, year: 2026 });

    const dongChi = terms.find((t) => t.term.name === 'Đông Chí');
    expect(dongChi).toBeDefined();
    expect(dongChi!.solar.month).toBe(12);
    expect(dongChi!.solar.day).toBeGreaterThanOrEqual(21);
    expect(dongChi!.solar.day).toBeLessThanOrEqual(22);
  });

  it('computes Ngày Hoàng Đạo and exactly 6 Giờ Hoàng Đạo per day', () => {
    const info = getDayInfo(9, 12, 2026);
    expect(info.gioHoangDao).toHaveLength(6);
    expect(info.allHours).toHaveLength(12);
    expect(typeof info.isHoangDao).toBe('boolean');

    const hdDays = getAuspiciousDaysInMonth(12, 2026);
    expect(hdDays.length).toBeGreaterThanOrEqual(12);
    expect(hdDays.length).toBeLessThanOrEqual(18);
  });

  it('formats Vietnamese lunar month names clearly for months 1, 11, and 12', () => {
    const tet = getDayInfo(17, 2, 2026);
    expect(tet.lunar.month).toBe(1);
    expect(tet.lunarMonthName).toBe('Tháng 1 (Giêng)');

    const month11 = getDayInfo(11, 12, 2026);
    expect(month11.lunar).toMatchObject({ day: 3, month: 11, year: 2026 });
    expect(month11.lunarMonthName).toBe('Tháng 11');

    const month12 = getDayInfo(8, 1, 2027);
    expect(month12.lunar).toMatchObject({ day: 1, month: 12, year: 2026 });
    expect(month12.lunarMonthName).toBe('Tháng 12 (Chạp)');
  });
});
