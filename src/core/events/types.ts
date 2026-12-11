import type { LunarDate, SolarDate } from '../lunar/calendar';

export type EventCategory = 'gio' | 'sinh_nhat' | 'ky_niem' | 'cong_viec' | 'ghi_chu';
export type CalendarType = 'lunar' | 'solar';
export type EventRecurrence = 'yearly' | 'monthly' | 'none';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  category: EventCategory;
  calendarType: CalendarType;
  day: number;
  month: number;
  year?: number; // Optional origin year (birth year, passing year, or specific event year)
  isLeapMonth?: boolean;
  recurrence: EventRecurrence;
  reminderDaysBefore: number;
  reminderTime?: string; // Exact reminder time "HH:mm" (defaults to app settings.reminderTime)
  reminderDailyUntilEvent?: boolean; // Remind daily from reminderDaysBefore days prior until event day
  note: string;
  // v2.0 Family & Ngày Giỗ enhancements
  honoreeName?: string;     // Họ tên người quá cố / người được mừng
  honoreeRelation?: string; // Vai vế: Ông Nội, Bà Ngoại, Cụ Ông...
  location?: string;        // Địa điểm / Nhà thờ họ
  checklist?: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
}

export interface EventMatch {
  event: CalendarEvent;
  adjustedFrom30?: boolean;
  yearsElapsed?: number;
}

export interface UpcomingEventOccurrence {
  event: CalendarEvent;
  solar: SolarDate;
  lunar: LunarDate;
  daysUntil: number;
  adjustedFrom30?: boolean;
  yearsElapsed?: number;
}

export interface CategoryMeta {
  id: EventCategory;
  label: string;
  shortLabel: string;
  colorClass: string;
  dotColor: string;
  bgSoftClass: string;
  defaultCalendar: CalendarType;
  defaultRecurrence: EventRecurrence;
}

export const EVENT_CATEGORIES: Record<EventCategory, CategoryMeta> = {
  gio: {
    id: 'gio',
    label: 'Ngày Giỗ',
    shortLabel: 'Giỗ',
    colorClass: 'text-amber-800 dark:text-amber-300',
    dotColor: '#A66E1B',
    bgSoftClass: 'bg-amber-100/90 dark:bg-amber-950/60 border-amber-300/70 dark:border-amber-800/60',
    defaultCalendar: 'lunar',
    defaultRecurrence: 'yearly',
  },
  sinh_nhat: {
    id: 'sinh_nhat',
    label: 'Sinh Nhật',
    shortLabel: 'Sinh nhật',
    colorClass: 'text-rose-800 dark:text-rose-300',
    dotColor: '#C53030',
    bgSoftClass: 'bg-rose-100/90 dark:bg-rose-950/60 border-rose-300/70 dark:border-rose-800/60',
    defaultCalendar: 'solar',
    defaultRecurrence: 'yearly',
  },
  ky_niem: {
    id: 'ky_niem',
    label: 'Lễ & Kỷ Niệm',
    shortLabel: 'Kỷ niệm',
    colorClass: 'text-purple-800 dark:text-purple-300',
    dotColor: '#7E22CE',
    bgSoftClass: 'bg-purple-100/80 dark:bg-purple-950/60 border-purple-300/70 dark:border-purple-800/60',
    defaultCalendar: 'solar',
    defaultRecurrence: 'yearly',
  },
  cong_viec: {
    id: 'cong_viec',
    label: 'Công Việc',
    shortLabel: 'Công việc',
    colorClass: 'text-emerald-800 dark:text-emerald-300',
    dotColor: '#1B7A54',
    bgSoftClass: 'bg-emerald-100/80 dark:bg-emerald-950/60 border-emerald-300/70 dark:border-emerald-800/60',
    defaultCalendar: 'solar',
    defaultRecurrence: 'none',
  },
  ghi_chu: {
    id: 'ghi_chu',
    label: 'Ghi Chú',
    shortLabel: 'Ghi chú',
    colorClass: 'text-stone-700 dark:text-stone-300',
    dotColor: '#6B6A66',
    bgSoftClass: 'bg-stone-200/70 dark:bg-stone-800/70 border-stone-300/70 dark:border-stone-700/60',
    defaultCalendar: 'solar',
    defaultRecurrence: 'none',
  },
};

export const REMINDER_OPTIONS = [
  { value: 0, label: 'Đúng ngày diễn ra' },
  { value: 1, label: 'Trước 1 ngày' },
  { value: 3, label: 'Trước 3 ngày' },
  { value: 7, label: 'Trước 7 ngày' },
  { value: 14, label: 'Trước 14 ngày' },
] as const;

export const CHECKLIST_PRESETS: Record<'gio' | 'sinh_nhat' | 'ky_niem', string[]> = {
  gio: [
    'Dọn dẹp, lau chùi bàn thờ gia tiên',
    'Hoa tươi (cúc vàng / huệ) & hương nhang',
    'Mâm ngũ quả, trầu cau, rượu trắng, trà',
    'Chuẩn bị mâm cơm cúng giỗ',
    'Thông báo giờ tụ họp cho con cháu',
  ],
  sinh_nhat: [
    'Đặt bánh kem & nến',
    'Chuẩn bị quà tặng & thiệp chúc',
    'Đặt bàn / lên thực đơn bữa tiệc',
    'Mời người thân & bạn bè',
  ],
  ky_niem: [
    'Hoa tươi & trái cây thắp hương',
    'Chuẩn bị đồ lễ / thực đơn',
    'Xác nhận lịch với gia đình',
  ],
};
