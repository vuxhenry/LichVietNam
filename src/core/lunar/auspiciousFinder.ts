/**
 * Smart Auspicious Date Finder (Tìm Ngày Tốt Thông Minh Theo Việc & Tuổi Gia Chủ).
 * Evaluates Hoàng Đạo, 12 Trực, Tam Nương, Nguyệt Kỵ, Sát Chủ, Dương Công Kỵ Nhật,
 * Tam Hợp / Lục Hợp / Lục Xung, and Ngũ Hành Nạp Âm with transparent scoring (0–100).
 */

import {
  getDayInfo,
  getNapAm,
  getTodaySolar,
  jdFromDate,
  jdToDate,
  type AuspiciousHour,
  type DayInfo,
  type SolarDate,
} from './calendar';
import { DIA_CHI, THIEN_CAN } from './constants';

export type AuspiciousPurpose =
  | 'khai_truong'
  | 'cuoi_hoi'
  | 'nhap_trach'
  | 'dong_tho'
  | 'xuat_hanh'
  | 'ky_ket'
  | 'mua_xe';

export interface PurposeMeta {
  id: AuspiciousPurpose;
  label: string;
  shortLabel: string;
  description: string;
  bestTruc: string[];
  goodTruc: string[];
  avoidTruc: string[];
}

export const AUSPICIOUS_PURPOSES: ReadonlyArray<PurposeMeta> = [
  {
    id: 'khai_truong',
    label: 'Khai trương / Mở bán',
    shortLabel: 'Khai trương',
    description: 'Ưu tiên ngày Hoàng Đạo, Trực Khai, Trực Thành, Trực Mãn; tránh Nguyệt Kỵ, Tam Nương.',
    bestTruc: ['Trực Khai', 'Trực Thành', 'Trực Mãn'],
    goodTruc: ['Trực Định', 'Trực Kiến'],
    avoidTruc: ['Trực Phá', 'Trực Nguy', 'Trực Bế', 'Trực Thu'],
  },
  {
    id: 'cuoi_hoi',
    label: 'Cưới hỏi / Ăn hỏi',
    shortLabel: 'Cưới hỏi',
    description: 'Ưu tiên ngày Hoàng Đạo cát tường (Thanh Long, Kim Quỹ, Ngọc Đường), Trực Thành, Trực Định.',
    bestTruc: ['Trực Thành', 'Trực Định', 'Trực Mãn'],
    goodTruc: ['Trực Khai', 'Trực Kiến'],
    avoidTruc: ['Trực Phá', 'Trực Nguy', 'Trực Bế', 'Trực Trừ'],
  },
  {
    id: 'nhap_trach',
    label: 'Nhập trạch / Về nhà mới',
    shortLabel: 'Nhập trạch',
    description: 'Ưu tiên Trực Thành, Trực Khai, Trực Mãn, ngày Hoàng Đạo và hợp tuổi gia chủ.',
    bestTruc: ['Trực Thành', 'Trực Khai', 'Trực Định'],
    goodTruc: ['Trực Mãn', 'Trực Kiến'],
    avoidTruc: ['Trực Phá', 'Trực Nguy', 'Trực Bế', 'Trực Chấp'],
  },
  {
    id: 'dong_tho',
    label: 'Động thổ / Xây dựng',
    shortLabel: 'Động thổ',
    description: 'Ưu tiên Trực Khai, Trực Thành, Trực Chấp; tránh Trực Kiến, Trực Phá và ngày Sát Chủ.',
    bestTruc: ['Trực Khai', 'Trực Thành', 'Trực Chấp'],
    goodTruc: ['Trực Định', 'Trực Mãn'],
    avoidTruc: ['Trực Kiến', 'Trực Phá', 'Trực Nguy', 'Trực Bế'],
  },
  {
    id: 'xuat_hanh',
    label: 'Xuất hành / Đi xa',
    shortLabel: 'Xuất hành',
    description: 'Ưu tiên Trực Khai, Trực Thành, Trực Kiến, Trực Mãn; tránh Nguyệt Kỵ (5, 14, 23).',
    bestTruc: ['Trực Khai', 'Trực Thành', 'Trực Kiến'],
    goodTruc: ['Trực Mãn', 'Trực Trừ'],
    avoidTruc: ['Trực Phá', 'Trực Nguy', 'Trực Bế', 'Trực Thu'],
  },
  {
    id: 'ky_ket',
    label: 'Ký hợp đồng / Giao dịch',
    shortLabel: 'Ký kết',
    description: 'Ưu tiên Minh Đường, Kim Đường, Trực Định, Trực Thành, Trực Khai.',
    bestTruc: ['Trực Định', 'Trực Thành', 'Trực Khai'],
    goodTruc: ['Trực Chấp', 'Trực Mãn'],
    avoidTruc: ['Trực Phá', 'Trực Nguy', 'Trực Bế', 'Trực Trừ'],
  },
  {
    id: 'mua_xe',
    label: 'Mua xe / Tài sản lớn',
    shortLabel: 'Mua xe',
    description: 'Ưu tiên ngày Hoàng Đạo không xung tuổi, Trực Thành, Trực Khai, Trực Mãn.',
    bestTruc: ['Trực Thành', 'Trực Khai', 'Trực Mãn'],
    goodTruc: ['Trực Định', 'Trực Thu'],
    avoidTruc: ['Trực Phá', 'Trực Nguy', 'Trực Bế'],
  },
];

export const TAM_NUONG_DAYS = new Set([3, 7, 13, 18, 22, 27]);
export const NGUYET_KY_DAYS = new Set([5, 14, 23]);

// Sát Chủ Chi index (0..11) indexed by lunarMonth (1..12)
const SAT_CHU_CHI_BY_MONTH: Record<number, number> = {
  1: 5,  // Tỵ
  2: 0,  // Tý
  3: 7,  // Mùi
  4: 3,  // Mão
  5: 8,  // Thân
  6: 10, // Tuất
  7: 1,  // Sửu
  8: 11, // Hợi
  9: 6,  // Ngọ
  10: 9, // Dậu
  11: 2, // Dần
  12: 4, // Thìn
};

const DUONG_CONG_KY_NHAT = new Set([
  '1-13', '2-11', '3-9', '4-7', '5-5', '6-3',
  '7-1', '7-29', '8-27', '9-25', '10-23', '11-21', '12-19',
]);

// Ngũ Hành generating (Sinh) & overcoming (Khắc) relationships
const NGU_HANH_SINH: Record<string, string> = {
  Kim: 'Thủy',
  Thủy: 'Mộc',
  Mộc: 'Hỏa',
  Hỏa: 'Thổ',
  Thổ: 'Kim',
};

const NGU_HANH_KHAC: Record<string, string> = {
  Kim: 'Mộc',
  Mộc: 'Thổ',
  Thổ: 'Thủy',
  Thủy: 'Hỏa',
  Hỏa: 'Kim',
};

export interface UserBirthProfile {
  birthYear: number;
  canIndex: number;
  chiIndex: number;
  canChi: string;
  napAm: { name: string; element: string };
}

export function getUserBirthProfile(birthYear: number): UserBirthProfile {
  const canIndex = ((birthYear + 6) % 10 + 10) % 10;
  const chiIndex = ((birthYear + 8) % 12 + 12) % 12;
  const napAm = getNapAm(canIndex, chiIndex);
  return {
    birthYear,
    canIndex,
    chiIndex,
    canChi: `${THIEN_CAN[canIndex]} ${DIA_CHI[chiIndex]}`,
    napAm,
  };
}

export interface ScoredDayResult {
  dayInfo: DayInfo;
  score: number; // 0..100
  rating: 'Rất tốt' | 'Tốt' | 'Khá' | 'Cân nhắc';
  positives: string[];
  cautions: string[];
  recommendedHours: AuspiciousHour[];
  hasMajorTaboo: boolean;
}

/**
 * Evaluate a single day for a given purpose and optional user birth year.
 */
export function evaluateDayForPurpose(
  dayInfo: DayInfo,
  purposeId: AuspiciousPurpose,
  birthYear?: number
): ScoredDayResult {
  const purpose = AUSPICIOUS_PURPOSES.find((p) => p.id === purposeId) ?? AUSPICIOUS_PURPOSES[0];
  let score = 55;
  const positives: string[] = [];
  const cautions: string[] = [];
  let hasMajorTaboo = false;

  // 1. Hoàng Đạo vs Hắc Đạo
  if (dayInfo.isHoangDao) {
    score += 22;
    positives.push(`Ngày Hoàng Đạo (${dayInfo.thanSat.name})`);
  } else {
    score -= 12;
    cautions.push(`Ngày Hắc Đạo (${dayInfo.thanSat.name})`);
  }

  // 2. 12 Trực alignment with chosen purpose
  if (purpose.bestTruc.includes(dayInfo.truc.name)) {
    score += 15;
    positives.push(`${dayInfo.truc.name} rất hợp việc ${purpose.shortLabel.toLowerCase()}`);
  } else if (purpose.goodTruc.includes(dayInfo.truc.name)) {
    score += 7;
    positives.push(`${dayInfo.truc.name} thuận lợi`);
  } else if (purpose.avoidTruc.includes(dayInfo.truc.name)) {
    score -= 16;
    cautions.push(`${dayInfo.truc.name} không thuận cho ${purpose.shortLabel.toLowerCase()}`);
  }

  // 3. Traditional Vietnamese Taboo Days
  if (TAM_NUONG_DAYS.has(dayInfo.lunar.day)) {
    score -= 24;
    hasMajorTaboo = true;
    cautions.push(`Phạm ngày Tam Nương (ngày ${dayInfo.lunar.day} ÂL)`);
  }
  if (NGUYET_KY_DAYS.has(dayInfo.lunar.day)) {
    score -= 22;
    hasMajorTaboo = true;
    cautions.push(`Phạm ngày Nguyệt Kỵ (mùng ${dayInfo.lunar.day} ÂL)`);
  }
  if (SAT_CHU_CHI_BY_MONTH[dayInfo.lunar.month] === dayInfo.dayCanChi.chiIndex) {
    score -= 22;
    hasMajorTaboo = true;
    cautions.push(`Phạm ngày Sát Chủ tháng ${dayInfo.lunar.month} ÂL`);
  }
  if (DUONG_CONG_KY_NHAT.has(`${dayInfo.lunar.month}-${dayInfo.lunar.day}`)) {
    score -= 15;
    cautions.push('Trùng ngày Dương Công Kỵ Nhật');
  }

  if (!hasMajorTaboo) {
    positives.push('Không phạm Tam Nương, Nguyệt Kỵ, Sát Chủ');
  }

  // 4. User Birth Year Compatibility (Can Chi + Ngũ Hành)
  let userChi: number | undefined;
  if (birthYear && birthYear >= 1920 && birthYear <= 2030) {
    const profile = getUserBirthProfile(birthYear);
    userChi = profile.chiIndex;
    const dayChi = dayInfo.dayCanChi.chiIndex;
    const diff = (dayChi - userChi + 12) % 12;

    if (diff === 6) {
      score -= 26;
      hasMajorTaboo = true;
      cautions.push(`Ngày ${dayInfo.dayCanChi.chi} lục xung tuổi ${profile.canChi}`);
    } else if (diff === 4 || diff === 8) {
      score += 11;
      positives.push(`Tam Hợp với tuổi ${profile.canChi}`);
    } else if ((dayChi + userChi) % 12 === 1) {
      score += 9;
      positives.push(`Lục Hợp với tuổi ${profile.canChi}`);
    }

    // Ngũ Hành Nạp Âm comparison
    const dayEl = dayInfo.dayNapAm.element;
    const userEl = profile.napAm.element;
    if (NGU_HANH_SINH[dayEl] === userEl) {
      score += 6;
      positives.push(`Ngũ hành ngày (${dayEl}) tương sinh mệnh ${userEl}`);
    } else if (dayEl === userEl) {
      score += 4;
      positives.push(`Ngũ hành ngày bình hòa mệnh ${userEl}`);
    } else if (NGU_HANH_KHAC[dayEl] === userEl) {
      score -= 8;
      cautions.push(`Ngũ hành ngày (${dayEl}) khắc mệnh ${userEl}`);
    }
  }

  // Clamp 0..100
  const finalScore = Math.max(0, Math.min(100, Math.round(score)));
  const rating: ScoredDayResult['rating'] =
    finalScore >= 82
      ? 'Rất tốt'
      : finalScore >= 68
        ? 'Tốt'
        : finalScore >= 54
          ? 'Khá'
          : 'Cân nhắc';

  // Recommended daytime Hoàng Đạo hours (prefer 05:00–19:00 and non-clashing Chi)
  const daytimeGood = dayInfo.gioHoangDao.filter((h) => {
    const isDaytime = h.chiIndex >= 3 && h.chiIndex <= 9; // Mão (5-7) .. Dậu (17-19)
    const clashesUser = userChi !== undefined && (h.chiIndex - userChi + 12) % 12 === 6;
    return isDaytime && !clashesUser;
  });
  const recommendedHours =
    daytimeGood.length > 0
      ? daytimeGood
      : dayInfo.gioHoangDao.filter(
          (h) => userChi === undefined || (h.chiIndex - userChi + 12) % 12 !== 6
        );

  return {
    dayInfo,
    score: finalScore,
    rating,
    positives,
    cautions,
    recommendedHours,
    hasMajorTaboo,
  };
}

export interface FindAuspiciousOptions {
  purpose: AuspiciousPurpose;
  fromSolar: SolarDate;
  daysCount: number;
  birthYear?: number;
  weekendsOnly?: boolean;
  excludeTabooDays?: boolean;
  limit?: number;
}

/**
 * Scan a date range and return ranked top auspicious dates for the given purpose & birth year.
 */
export function findBestAuspiciousDays(options: FindAuspiciousOptions): ScoredDayResult[] {
  const {
    purpose,
    fromSolar,
    daysCount,
    birthYear,
    weekendsOnly = false,
    excludeTabooDays = true,
    limit = 12,
  } = options;

  const today = getTodaySolar();
  const startJd = jdFromDate(fromSolar.day, fromSolar.month, fromSolar.year);
  const results: ScoredDayResult[] = [];

  for (let i = 0; i < daysCount; i++) {
    const s = jdToDate(startJd + i);
    const info = getDayInfo(s.day, s.month, s.year, today);
    if (weekendsOnly && info.dayOfWeek !== 0 && info.dayOfWeek !== 6) {
      continue;
    }
    const evaluated = evaluateDayForPurpose(info, purpose, birthYear);
    if (excludeTabooDays && evaluated.hasMajorTaboo) {
      continue;
    }
    results.push(evaluated);
  }

  return results
    .sort((a, b) => b.score - a.score || a.dayInfo.jd - b.dayInfo.jd)
    .slice(0, limit);
}
