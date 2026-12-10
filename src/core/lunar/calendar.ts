/**
 * Vietnamese Lunar Calendar Engine:
 * Exact Solar <-> Lunar conversion (UTC+7), Can Chi, Hoàng Đạo, Giờ Hoàng Đạo,
 * 12 Trực, 24 Tiết Khí, Hướng Xuất Hành, Tuổi Xung Khắc, and Holidays.
 */

import {
  VIETNAM_TIMEZONE,
  getLeapMonthOffset,
  getLunarMonth11,
  getNewMoonDay,
  getSolarTermSector,
  getSunLongitude,
  jdFromDate,
  jdToDate,
} from './astronomy';
import {
  CA_DAO_VIET_NAM,
  CON_GIAP_EMOJI,
  DIA_CHI,
  GIO_HOANG_DAO_MAP,
  GIO_RANGES,
  HUONG_XUAT_HANH,
  LUNAR_HOLIDAYS,
  NGU_HANH_NAP_AM,
  SOLAR_HOLIDAYS,
  THANG_AM_TEN,
  THAN_SAT_12,
  THIEN_CAN,
  THU_TRONG_TUAN,
  TIET_KHI_24,
  TRUC_12,
  type HolidayItem,
  type SolarTermInfo,
  type ThanSatInfo,
  type TrucInfo,
} from './constants';

export interface SolarDate {
  day: number;
  month: number;
  year: number;
}

export interface LunarDate {
  day: number;
  month: number;
  year: number;
  leap: boolean;
  jd: number;
  monthLength: 29 | 30;
}

export interface CanChi {
  canIndex: number;
  chiIndex: number;
  can: string;
  chi: string;
  label: string;
}

export interface AuspiciousHour {
  chiIndex: number;
  name: string;
  canChi: string;
  range: string;
  isHoangDao: boolean;
}

export interface DayInfo {
  solar: SolarDate;
  lunar: LunarDate;
  jd: number;
  dayOfWeek: number; // 0 = Sunday .. 6 = Saturday
  dayOfWeekLabel: string;
  yearCanChi: CanChi;
  yearNapAm: { name: string; element: string };
  yearEmoji: string;
  monthCanChi: CanChi;
  dayCanChi: CanChi;
  dayNapAm: { name: string; element: string };
  hourCanChiStart: CanChi; // Giờ Tý đầu ngày
  lunarMonthName: string;
  thanSat: ThanSatInfo;
  isHoangDao: boolean;
  gioHoangDao: AuspiciousHour[];
  allHours: AuspiciousHour[];
  truc: TrucInfo;
  solarTerm: SolarTermInfo;
  isSolarTermTransition: boolean;
  huongXuatHanh: { hyThan: string; taiThan: string };
  tuoiXung: string[];
  holidays: HolidayItem[];
  proverb: { text: string; source: string };
  isToday: boolean;
}

export interface YearSolarTermEntry {
  term: SolarTermInfo;
  solar: SolarDate;
  lunar: LunarDate;
  jd: number;
}

/**
 * Compute Can Chi pair from indices.
 */
function makeCanChi(canIndex: number, chiIndex: number): CanChi {
  const c = ((canIndex % 10) + 10) % 10;
  const z = ((chiIndex % 12) + 12) % 12;
  return {
    canIndex: c,
    chiIndex: z,
    can: THIEN_CAN[c],
    chi: DIA_CHI[z],
    label: `${THIEN_CAN[c]} ${DIA_CHI[z]}`,
  };
}

/**
 * Compute sexagenary cycle index (0..59) from Can (0..9) and Chi (0..11).
 * Note: (canIndex - chiIndex) is always even for valid Can-Chi pairs.
 */
export function getSexagenaryIndex(canIndex: number, chiIndex: number): number {
  const diff = ((canIndex - chiIndex) % 10 + 10) % 10;
  // Find x in 0..59 such that x % 10 === canIndex and x % 12 === chiIndex
  // Using CRT: x = (canIndex + 10 * ((5 * (chiIndex - canIndex)) % 6)) % 60 -> let's compute directly
  void diff;
  for (let i = 0; i < 60; i++) {
    if (i % 10 === canIndex && i % 12 === chiIndex) {
      return i;
    }
  }
  return 0;
}

export function getNapAm(canIndex: number, chiIndex: number) {
  const idx = getSexagenaryIndex(canIndex, chiIndex);
  return NGU_HANH_NAP_AM[Math.floor(idx / 2)];
}

/**
 * Convert a Solar (Gregorian) date to a Vietnamese Lunar date (UTC+7).
 */
export function solarToLunar(
  dd: number,
  mm: number,
  yy: number,
  timeZone = VIETNAM_TIMEZONE
): LunarDate {
  const dayNumber = jdFromDate(dd, mm, yy);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, timeZone);
  let nextMonthStart: number;
  if (monthStart > dayNumber) {
    nextMonthStart = monthStart;
    monthStart = getNewMoonDay(k, timeZone);
  } else {
    nextMonthStart = getNewMoonDay(k + 2, timeZone);
  }
  const monthLength: 29 | 30 = nextMonthStart - monthStart === 30 ? 30 : 29;

  let a11 = getLunarMonth11(yy, timeZone);
  let b11 = a11;
  let lunarYear: number;
  if (a11 >= monthStart) {
    lunarYear = yy;
    a11 = getLunarMonth11(yy - 1, timeZone);
  } else {
    lunarYear = yy + 1;
    b11 = getLunarMonth11(yy + 1, timeZone);
  }

  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;

  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, timeZone);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }

  if (lunarMonth > 12) {
    lunarMonth = lunarMonth - 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }

  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    leap: lunarLeap,
    jd: dayNumber,
    monthLength,
  };
}

/**
 * Convert a Vietnamese Lunar date to a Solar (Gregorian) date (UTC+7).
 * If clampDay is true and lunarDay is 30 in a 29-day month, returns the 29th day instead of overflowing to next month.
 */
export function lunarToSolar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  lunarLeap = false,
  timeZone = VIETNAM_TIMEZONE,
  clampDay = false
): (SolarDate & { jd: number; clampedFrom30?: boolean }) | null {
  let a11: number;
  let b11: number;
  if (lunarMonth < 11) {
    a11 = getLunarMonth11(lunarYear - 1, timeZone);
    b11 = getLunarMonth11(lunarYear, timeZone);
  } else {
    a11 = getLunarMonth11(lunarYear, timeZone);
    b11 = getLunarMonth11(lunarYear + 1, timeZone);
  }

  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }

  let leapOff = 0;
  let leapMonth = 0;
  if (b11 - a11 > 365) {
    leapOff = getLeapMonthOffset(a11, timeZone);
    leapMonth = leapOff - 2;
    if (leapMonth < 0) {
      leapMonth += 12;
    }
    if (lunarLeap && lunarMonth !== leapMonth) {
      return null;
    } else if (lunarLeap || off >= leapOff) {
      off += 1;
    }
  } else if (lunarLeap) {
    return null;
  }

  const monthStart = getNewMoonDay(k + off, timeZone);
  const nextMonthStart = getNewMoonDay(k + off + 1, timeZone);
  const monthLength = nextMonthStart - monthStart;

  let actualDay = lunarDay;
  let clampedFrom30 = false;
  if (actualDay > monthLength) {
    if (clampDay) {
      actualDay = monthLength;
      clampedFrom30 = true;
    } else {
      return null;
    }
  }

  const jd = monthStart + actualDay - 1;
  const solar = jdToDate(jd);
  return { ...solar, jd, clampedFrom30 };
}

/**
 * Find the leap month (1..12) of a given Lunar year, or null if not a leap year.
 */
export function getLeapMonthOfLunarYear(
  lunarYear: number,
  timeZone = VIETNAM_TIMEZONE
): number | null {
  const a11 = getLunarMonth11(lunarYear - 1, timeZone);
  const b11 = getLunarMonth11(lunarYear, timeZone);
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (leapMonth === 0) leapMonth = 12;
    // Check if leap month belongs to lunarYear (months 1..10)
    if (leapMonth <= 10) {
      return leapMonth;
    }
  }
  const a11Next = b11;
  const b11Next = getLunarMonth11(lunarYear + 1, timeZone);
  if (b11Next - a11Next > 365) {
    const leapOff = getLeapMonthOffset(a11Next, timeZone);
    let leapMonth = leapOff - 2;
    if (leapMonth < 0) leapMonth += 12;
    if (leapMonth === 0) leapMonth = 12;
    if (leapMonth >= 11) {
      return leapMonth;
    }
  }
  return null;
}

/**
 * Get the number of days (29 or 30) in a specific Lunar month.
 */
export function getLunarMonthLength(
  lunarMonth: number,
  lunarYear: number,
  lunarLeap = false,
  timeZone = VIETNAM_TIMEZONE
): 29 | 30 {
  const res = lunarToSolar(1, lunarMonth, lunarYear, lunarLeap, timeZone);
  if (!res) return 29;
  const lunar = solarToLunar(res.day, res.month, res.year, timeZone);
  return lunar.monthLength;
}

/**
 * Format solar date as YYYY-MM-DD key.
 */
export function formatDateKey(solar: SolarDate): string {
  const y = String(solar.year).padStart(4, '0');
  const m = String(solar.month).padStart(2, '0');
  const d = String(solar.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodaySolar(): SolarDate {
  const now = new Date();
  return {
    day: now.getDate(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export function shiftSolarDate(solar: SolarDate, deltaDays: number): SolarDate {
  const jd = jdFromDate(solar.day, solar.month, solar.year) + deltaDays;
  return jdToDate(jd);
}

/**
 * Compute full Vietnamese Calendar & Astrology information for a given Solar date.
 */
export function getDayInfo(
  day: number,
  month: number,
  year: number,
  todayRef?: SolarDate
): DayInfo {
  const lunar = solarToLunar(day, month, year, VIETNAM_TIMEZONE);
  const jd = lunar.jd;

  // Day of week: JDN 0 was Monday; (jd + 1) % 7 gives 0 = Sunday .. 6 = Saturday
  const dayOfWeek = (jd + 1) % 7;
  const dayOfWeekLabel = THU_TRONG_TUAN[dayOfWeek];

  // Can Chi
  const yearCanChi = makeCanChi(lunar.year + 6, lunar.year + 8);
  const yearNapAm = getNapAm(yearCanChi.canIndex, yearCanChi.chiIndex);
  const yearEmoji = CON_GIAP_EMOJI[yearCanChi.chiIndex];

  const monthCanChi = makeCanChi(lunar.year * 12 + lunar.month + 3, lunar.month + 1);
  const dayCanChi = makeCanChi(jd + 9, jd + 1);
  const dayNapAm = getNapAm(dayCanChi.canIndex, dayCanChi.chiIndex);

  // Giờ Tý đầu ngày: Can = (dayCan % 5) * 2
  const hourTyCan = (dayCanChi.canIndex % 5) * 2;
  const hourCanChiStart = makeCanChi(hourTyCan, 0);

  // Ngày Hoàng Đạo / Hắc Đạo (12 Thần Sát)
  const startChi = ((lunar.month - 1) % 6) * 2;
  const thanSatIdx = (dayCanChi.chiIndex - startChi + 12) % 12;
  const thanSat = THAN_SAT_12[thanSatIdx];

  // Giờ Hoàng Đạo
  const hdHours = new Set(GIO_HOANG_DAO_MAP[dayCanChi.chiIndex % 6]);
  const allHours: AuspiciousHour[] = Array.from({ length: 12 }, (_, chiIdx) => {
    const canChi = makeCanChi(hourTyCan + chiIdx, chiIdx);
    return {
      chiIndex: chiIdx,
      name: `Giờ ${DIA_CHI[chiIdx]}`,
      canChi: canChi.label,
      range: GIO_RANGES[chiIdx],
      isHoangDao: hdHours.has(chiIdx),
    };
  });
  const gioHoangDao = allHours.filter((h) => h.isHoangDao);

  // 12 Trực
  // Traditional alignment: Lunar Month 1 = Dần (chi 2), so Kiến is when dayChi == (lunarMonth + 1) % 12
  const monthChi = (lunar.month + 1) % 12;
  const trucIdx = (dayCanChi.chiIndex - monthChi + 12) % 12;
  const truc = TRUC_12[trucIdx];

  // 24 Tiết Khí
  const sectorStart = getSolarTermSector(jd, VIETNAM_TIMEZONE);
  const sectorEnd = getSolarTermSector(jd + 1, VIETNAM_TIMEZONE);
  const isSolarTermTransition = sectorStart !== sectorEnd;
  const solarTerm = TIET_KHI_24[sectorEnd];

  // Hướng xuất hành
  const huongXuatHanh = HUONG_XUAT_HANH[dayCanChi.canIndex];

  // Tuổi xung (Lục Xung + 2 Can-Chi xung chính)
  const xungChi = (dayCanChi.chiIndex + 6) % 12;
  const xungCan1 = (dayCanChi.canIndex + 4) % 10;
  const xungCan2 = (dayCanChi.canIndex + 6) % 10;
  const tuoiXung = [
    `${THIEN_CAN[xungCan1]} ${DIA_CHI[xungChi]}`,
    `${THIEN_CAN[xungCan2]} ${DIA_CHI[xungChi]}`,
  ];

  // Holidays (Solar + Lunar + Giao Thừa dynamic check)
  const holidays: HolidayItem[] = [];
  for (const h of SOLAR_HOLIDAYS) {
    if (h.day === day && h.month === month) {
      holidays.push(h);
    }
  }
  if (!lunar.leap) {
    for (const h of LUNAR_HOLIDAYS) {
      if (h.day === lunar.day && h.month === lunar.month) {
        holidays.push(h);
      }
    }
    // Dynamic Giao Thừa (last day of lunar month 12: 29th or 30th)
    if (lunar.month === 12 && lunar.day === lunar.monthLength) {
      holidays.push({
        name: 'Tất Niên — Đêm Giao Thừa',
        calendar: 'lunar',
        day: lunar.day,
        month: 12,
        isMajor: true,
        description: 'Sum vầy bên gia đình đón thời khắc chuyển giao năm mới',
      });
    }
  }

  // Daily proverb (deterministic by jd)
  const proverb = CA_DAO_VIET_NAM[((jd % CA_DAO_VIET_NAM.length) + CA_DAO_VIET_NAM.length) % CA_DAO_VIET_NAM.length];

  const lunarMonthName = `${THANG_AM_TEN[lunar.month]}${lunar.leap ? ' (Nhuận)' : ''}`;

  const today = todayRef ?? getTodaySolar();
  const isToday = day === today.day && month === today.month && year === today.year;

  return {
    solar: { day, month, year },
    lunar,
    jd,
    dayOfWeek,
    dayOfWeekLabel,
    yearCanChi,
    yearNapAm,
    yearEmoji,
    monthCanChi,
    dayCanChi,
    dayNapAm,
    hourCanChiStart,
    lunarMonthName,
    thanSat,
    isHoangDao: thanSat.isHoangDao,
    gioHoangDao,
    allHours,
    truc,
    solarTerm,
    isSolarTermTransition,
    huongXuatHanh,
    tuoiXung,
    holidays,
    proverb,
    isToday,
  };
}

/**
 * Get the grid cells for a Solar month (Monday-first week layout, 35 or 42 cells).
 */
export interface CalendarGridCell {
  info: DayInfo;
  isCurrentMonth: boolean;
}

export function getMonthGrid(
  month: number,
  year: number,
  mondayFirst = true
): CalendarGridCell[] {
  const today = getTodaySolar();
  const firstJd = jdFromDate(1, month, year);
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = (firstJd + 1) % 7; // 0 = Sun .. 6 = Sat

  const leadingDays = mondayFirst
    ? (firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1)
    : firstDayOfWeek;

  const totalCells = leadingDays + daysInMonth <= 35 ? 35 : 42;
  const startJd = firstJd - leadingDays;

  const cells: CalendarGridCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const s = jdToDate(startJd + i);
    const info = getDayInfo(s.day, s.month, s.year, today);
    cells.push({
      info,
      isCurrentMonth: s.month === month && s.year === year,
    });
  }
  return cells;
}

/**
 * Compute all 24 Solar Terms (Tiết Khí) transition dates in a given Solar year, sorted chronologically.
 */
export function getYearSolarTerms(year: number): YearSolarTermEntry[] {
  const startJd = jdFromDate(1, 1, year);
  const endJd = jdFromDate(31, 12, year);
  const entries: YearSolarTermEntry[] = [];

  let prevSector = getSolarTermSector(startJd, VIETNAM_TIMEZONE);
  for (let jd = startJd; jd <= endJd; jd++) {
    const nextSector = getSolarTermSector(jd + 1, VIETNAM_TIMEZONE);
    if (nextSector !== prevSector) {
      const solar = jdToDate(jd);
      const lunar = solarToLunar(solar.day, solar.month, solar.year, VIETNAM_TIMEZONE);
      entries.push({
        term: TIET_KHI_24[nextSector],
        solar,
        lunar,
        jd,
      });
    }
    prevSector = nextSector;
  }
  return entries;
}

/**
 * Return all DayInfo objects in a Solar month that are Ngày Hoàng Đạo.
 */
export function getAuspiciousDaysInMonth(month: number, year: number): DayInfo[] {
  const today = getTodaySolar();
  const daysInMonth = new Date(year, month, 0).getDate();
  const results: DayInfo[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const info = getDayInfo(d, month, year, today);
    if (info.isHoangDao) {
      results.push(info);
    }
  }
  return results;
}

/**
 * Format short lunar date label for calendar cells (e.g., "1/4", "15", "29").
 */
export function formatShortLunarCell(lunar: LunarDate): string {
  if (lunar.day === 1) {
    return `${lunar.day}/${lunar.month}${lunar.leap ? 'N' : ''}`;
  }
  return String(lunar.day);
}

/**
 * Helper: format full Vietnamese Lunar date string.
 */
export function formatFullLunarDate(lunar: LunarDate): string {
  const dayStr = lunar.day <= 10 ? `Mùng ${lunar.day}` : `Ngày ${lunar.day}`;
  const monthStr = `${THANG_AM_TEN[lunar.month]}${lunar.leap ? ' (Nhuận)' : ''}`;
  const yearCanChi = makeCanChi(lunar.year + 6, lunar.year + 8).label;
  return `${dayStr} ${monthStr} năm ${yearCanChi}`;
}

// Re-export helpers that consumers need
export { jdFromDate, jdToDate, getSunLongitude };
