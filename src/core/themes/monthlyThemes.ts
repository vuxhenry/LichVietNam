/**
 * 12 Monthly Vietnamese Cultural & Botanical Visual Themes.
 * Each month pairs a bespoke minimalist watercolor illustration with a poetic Vietnamese name.
 */

export interface MonthlyTheme {
  month: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  tintLight: string;
  tintDark: string;
}

export const MONTHLY_THEMES: ReadonlyArray<MonthlyTheme> = [
  {
    month: 1,
    title: 'Sắc Đào Đầu Xuân',
    subtitle: 'Hoa đào phai đón khí xuân mới',
    imageUrl: '/months/month-01.jpg',
    tintLight: 'rgba(244, 114, 152, 0.08)',
    tintDark: 'rgba(244, 114, 152, 0.14)',
  },
  {
    month: 2,
    title: 'Hoa Mai & Cánh Én',
    subtitle: 'Nắng xuân ấm áp phương Nam',
    imageUrl: '/months/month-02.jpg',
    tintLight: 'rgba(234, 179, 8, 0.09)',
    tintDark: 'rgba(234, 179, 8, 0.14)',
  },
  {
    month: 3,
    title: 'Hoa Ban Tây Bắc',
    subtitle: 'Cánh hoa ban trắng giữa sương núi',
    imageUrl: '/months/month-03.jpg',
    tintLight: 'rgba(168, 85, 247, 0.07)',
    tintDark: 'rgba(192, 132, 252, 0.12)',
  },
  {
    month: 4,
    title: 'Loa Kèn Tháng Tư',
    subtitle: 'Tinh khôi giao mùa xuân sang hạ',
    imageUrl: '/months/month-04.svg',
    tintLight: 'rgba(34, 197, 94, 0.07)',
    tintDark: 'rgba(52, 211, 153, 0.12)',
  },
  {
    month: 5,
    title: 'Phượng Vĩ Chớm Hè',
    subtitle: 'Rực rỡ sắc đỏ đầu hạ',
    imageUrl: '/months/month-05.svg',
    tintLight: 'rgba(239, 68, 68, 0.08)',
    tintDark: 'rgba(248, 113, 113, 0.14)',
  },
  {
    month: 6,
    title: 'Sen Hồng Đầm Hạ',
    subtitle: 'Hương sen thanh khiết mùa hạ',
    imageUrl: '/months/month-06.svg',
    tintLight: 'rgba(236, 72, 153, 0.07)',
    tintDark: 'rgba(244, 114, 182, 0.13)',
  },
  {
    month: 7,
    title: 'Mưa Ngâu & Bằng Lăng',
    subtitle: 'Sắc tím dịu dàng giữa mưa tháng Bảy',
    imageUrl: '/months/month-07.jpg',
    tintLight: 'rgba(139, 92, 246, 0.08)',
    tintDark: 'rgba(167, 139, 250, 0.14)',
  },
  {
    month: 8,
    title: 'Trăng Thu & Cúc Vàng',
    subtitle: 'Thu sang dịu mát, trăng rằm đoàn viên',
    imageUrl: '/months/month-08.jpg',
    tintLight: 'rgba(217, 119, 6, 0.09)',
    tintDark: 'rgba(245, 158, 11, 0.14)',
  },
  {
    month: 9,
    title: 'Hương Thu & Lá Vàng',
    subtitle: 'Gió heo may và sắc thu lãng mạn',
    imageUrl: '/months/month-09.svg',
    tintLight: 'rgba(194, 120, 24, 0.09)',
    tintDark: 'rgba(217, 154, 62, 0.14)',
  },
  {
    month: 10,
    title: 'Mùa Vàng & Dã Quỳ',
    subtitle: 'Nắng mật cao nguyên và đồng lúa chín',
    imageUrl: '/months/month-10.jpg',
    tintLight: 'rgba(202, 138, 4, 0.09)',
    tintDark: 'rgba(234, 179, 8, 0.14)',
  },
  {
    month: 11,
    title: 'Cúc Họa Mi Chớm Đông',
    subtitle: 'Nét tinh khôi gọi gió đông về',
    imageUrl: '/months/month-11.jpg',
    tintLight: 'rgba(148, 163, 184, 0.1)',
    tintDark: 'rgba(148, 163, 184, 0.14)',
  },
  {
    month: 12,
    title: 'Sương Đông & Tùng Bách',
    subtitle: 'Tĩnh lặng cuối năm chờ xuân sang',
    imageUrl: '/months/month-12.jpg',
    tintLight: 'rgba(56, 132, 196, 0.09)',
    tintDark: 'rgba(96, 165, 250, 0.14)',
  },
];

export function getMonthlyTheme(month: number): MonthlyTheme {
  const idx = Math.max(0, Math.min(11, month - 1));
  return MONTHLY_THEMES[idx];
}
