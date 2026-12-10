/**
 * Astronomical algorithms for the Vietnamese Lunar Calendar (UTC+7).
 * Based on Jean Meeus's Astronomical Algorithms & Ho Ngoc Duc's Vietnamese Lunar Calendar algorithm.
 */

export const VIETNAM_TIMEZONE = 7;

const PI = Math.PI;
const DR = PI / 180;

/**
 * Compute the Julian Day Number (JDN) from a Gregorian/Julian calendar date.
 */
export function jdFromDate(dd: number, mm: number, yy: number): number {
  const a = Math.floor((14 - mm) / 12);
  const y = yy + 4800 - a;
  const m = mm + 12 * a - 3;
  let jd =
    dd +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd =
      dd +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      32083;
  }
  return jd;
}

/**
 * Convert a Julian Day Number (JDN) back to a Gregorian/Julian calendar date.
 */
export function jdToDate(jd: number): { day: number; month: number; year: number } {
  let a: number;
  let b: number;
  let c: number;
  if (jd > 2299160) {
    a = jd + 32044;
    b = Math.floor((4 * a + 3) / 146097);
    c = a - Math.floor((b * 146097) / 4);
  } else {
    b = 0;
    c = jd + 32082;
  }
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = b * 100 + d - 4800 + Math.floor(m / 10);
  return { day, month, year };
}

/**
 * Compute the Julian Day Number of the k-th New Moon since 1900-01-01 in the given timezone.
 */
export function getNewMoonDay(k: number, timeZone = VIETNAM_TIMEZONE): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 = Jd1 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * DR);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;

  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * DR) +
    0.0021 * Math.sin(2 * DR * M);
  C1 = C1 - 0.4068 * Math.sin(Mpr * DR) + 0.0161 * Math.sin(DR * 2 * Mpr);
  C1 = C1 - 0.0004 * Math.sin(DR * 3 * Mpr);
  C1 = C1 + 0.0104 * Math.sin(DR * 2 * F) - 0.0051 * Math.sin(DR * (M + Mpr));
  C1 = C1 - 0.0074 * Math.sin(DR * (M - Mpr)) + 0.0004 * Math.sin(DR * (2 * F + M));
  C1 = C1 - 0.0004 * Math.sin(DR * (2 * F - M)) - 0.0006 * Math.sin(DR * (2 * F + Mpr));
  C1 = C1 + 0.0010 * Math.sin(DR * (2 * F - Mpr)) + 0.0005 * Math.sin(DR * (2 * Mpr + M));

  let deltat: number;
  if (T < -11) {
    deltat =
      0.001 +
      0.000839 * T +
      0.0002261 * T2 -
      0.00000845 * T3 -
      0.000000081 * T * T3;
  } else {
    deltat = -0.000278 + 0.000265 * T + 0.000262 * T2;
  }
  const JdNew = Jd1 + C1 - deltat;
  return Math.floor(JdNew + 0.5 + timeZone / 24);
}

/**
 * Compute Sun ecliptic longitude in radians [0, 2*PI) at 00:00 local time on Julian Day jdn.
 */
export function getSunLongitudeRadians(jdn: number, timeZone = VIETNAM_TIMEZONE): number {
  const T = (jdn - 2451545.5 - timeZone / 24) / 36525;
  const T2 = T * T;
  const M = 357.52910 + 35999.05030 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  let DL = (1.914600 - 0.004817 * T - 0.000014 * T2) * Math.sin(DR * M);
  DL =
    DL +
    (0.019993 - 0.000101 * T) * Math.sin(DR * 2 * M) +
    0.000290 * Math.sin(DR * 3 * M);
  let L = (L0 + DL) * DR;
  L = L - PI * 2 * Math.floor(L / (PI * 2));
  return L;
}

/**
 * Compute Sun ecliptic longitude in degrees [0, 360) at 00:00 local time on Julian Day jdn.
 */
export function getSunLongitudeDegrees(jdn: number, timeZone = VIETNAM_TIMEZONE): number {
  return (getSunLongitudeRadians(jdn, timeZone) * 180) / PI;
}

/**
 * Compute Sun longitude 30-degree sector (0..11) at 00:00 local time on Julian Day jdn.
 * Used for Lunar calendar leap month calculations.
 */
export function getSunLongitude(jdn: number, timeZone = VIETNAM_TIMEZONE): number {
  return Math.floor((getSunLongitudeRadians(jdn, timeZone) / PI) * 6);
}

/**
 * Compute Sun longitude 15-degree sector (0..23) at 00:00 local time on Julian Day jdn.
 * Used for the 24 Solar Terms (Tiết Khí).
 * 0 = Xuân Phân (0°), ..., 18 = Đông Chí (270°), ..., 21 = Lập Xuân (315°).
 */
export function getSolarTermSector(jdn: number, timeZone = VIETNAM_TIMEZONE): number {
  return Math.floor((getSunLongitudeRadians(jdn, timeZone) / PI) * 12) % 24;
}

/**
 * Find the JDN of the start of Lunar Month 11 (contains Winter Solstice) in the given Solar year.
 */
export function getLunarMonth11(yy: number, timeZone = VIETNAM_TIMEZONE): number {
  const off = jdFromDate(31, 12, yy) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, timeZone);
  const sunLong = getSunLongitude(nm, timeZone);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, timeZone);
  }
  return nm;
}

/**
 * Find the offset of the leap month starting from Lunar Month 11 (a11).
 */
export function getLeapMonthOffset(a11: number, timeZone = VIETNAM_TIMEZONE): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  do {
    last = arc;
    i++;
    arc = getSunLongitude(getNewMoonDay(k + i, timeZone), timeZone);
  } while (arc !== last && i < 14);
  return i - 1;
}
