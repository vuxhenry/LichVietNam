/**
 * Cross-platform Local & Push Reminder Notifications Engine (Android, iOS, Web/PWA).
 * - Android 8–15: High-importance channel, exact alarm scheduling, monochrome status icon, boot persistence.
 * - iOS: Respects Apple's 64 pending local notifications limit (caps cleanly at 60).
 * - Web/PWA: Browser Notification API fallback with daily deduplication.
 */

import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import { getTodaySolar, shiftSolarDate, type SolarDate } from './lunar/calendar';
import { getUpcomingOccurrences } from './events/engine';
import { EVENT_CATEGORIES, type CalendarEvent } from './events/types';

export const NOTIFICATION_CHANNEL_ID = 'lich-viet-reminders';
export const MAX_SCHEDULED_NOTIFICATIONS = 60; // Safe margin below iOS's 64-notification cap

export type NotificationPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';

export interface NotificationSyncResult {
  scheduled: number;
  permission: NotificationPermissionState;
  platform: 'android' | 'ios' | 'web';
}

export interface PlannedNotification {
  id: number;
  title: string;
  body: string;
  at: Date;
  extra: {
    eventId: string;
    solarDay: number;
    solarMonth: number;
    solarYear: number;
  };
}

export function parseReminderTime(reminderTime: string): { hour: number; minute: number } {
  const match = reminderTime.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return { hour: 8, minute: 0 };
  const hour = Math.min(23, Math.max(0, Number(match[1])));
  const minute = Math.min(59, Math.max(0, Number(match[2])));
  return { hour, minute };
}

/**
 * Pure scheduler: builds upcoming notification payloads for the next `horizonDays`.
 * Schedules both the advance reminder (`reminderDaysBefore`) and an on-the-day morning reminder.
 */
export function buildReminderNotifications(
  events: CalendarEvent[],
  now: Date = new Date(),
  options?: { reminderTime?: string; horizonDays?: number; maxCount?: number }
): PlannedNotification[] {
  const { hour, minute } = parseReminderTime(options?.reminderTime ?? '08:00');
  const horizonDays = options?.horizonDays ?? 180;
  const maxCount = options?.maxCount ?? MAX_SCHEDULED_NOTIFICATIONS;

  const fromSolar: SolarDate = {
    day: now.getDate(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };

  const upcoming = getUpcomingOccurrences(events, fromSolar, horizonDays);
  const nowMs = now.getTime();
  const planned: PlannedNotification[] = [];
  let nextId = 1000;

  for (const item of upcoming) {
    const { event, solar, lunar, yearsElapsed } = item;
    const catLabel = EVENT_CATEGORIES[event.category].shortLabel;
    const dateLabel =
      event.calendarType === 'lunar'
        ? `${lunar.day}/${lunar.month}${lunar.leap ? 'N' : ''} ÂL (${solar.day}/${solar.month} DL)`
        : `${solar.day}/${solar.month} DL (${lunar.day}/${lunar.month} ÂL)`;

    const milestoneSuffix =
      yearsElapsed && yearsElapsed > 0
        ? event.category === 'gio'
          ? ` · Giỗ lần ${yearsElapsed}`
          : event.category === 'sinh_nhat'
            ? ` · ${yearsElapsed} tuổi`
            : ''
        : '';

    const extra = {
      eventId: event.id,
      solarDay: solar.day,
      solarMonth: solar.month,
      solarYear: solar.year,
    };

    // 1. Advance reminder (if reminderDaysBefore > 0)
    if (event.reminderDaysBefore > 0) {
      const leadSolar = shiftSolarDate(solar, -event.reminderDaysBefore);
      const leadAt = new Date(
        leadSolar.year,
        leadSolar.month - 1,
        leadSolar.day,
        hour,
        minute,
        0,
        0
      );
      if (leadAt.getTime() > nowMs) {
        planned.push({
          id: nextId++,
          title: `Sắp tới (${catLabel}): ${event.title}`,
          body: `Còn ${event.reminderDaysBefore} ngày nữa · ${dateLabel}${milestoneSuffix}${
            event.note ? ` — ${event.note}` : ''
          }`,
          at: leadAt,
          extra,
        });
      }
    }

    // 2. On-the-day morning reminder
    const dayAt = new Date(solar.year, solar.month - 1, solar.day, hour, minute, 0, 0);
    if (dayAt.getTime() > nowMs) {
      planned.push({
        id: nextId++,
        title: `Hôm nay (${catLabel}): ${event.title}`,
        body: `${dateLabel}${milestoneSuffix}${event.note ? ` — ${event.note}` : ''}`,
        at: dayAt,
        extra,
      });
    }
  }

  return planned
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, maxCount);
}

async function ensureAndroidChannel(): Promise<void> {
  if (Capacitor.getPlatform() !== 'android') return;
  try {
    await LocalNotifications.createChannel({
      id: NOTIFICATION_CHANNEL_ID,
      name: 'Nhắc nhở Ngày Giỗ & Sự Kiện',
      description: 'Thông báo nhắc trước khi đến ngày giỗ, sinh nhật và ghi chú quan trọng',
      importance: 4, // HIGH — heads-up notification with sound & vibration
      visibility: 1, // PUBLIC
      vibration: true,
      lights: true,
      lightColor: '#BE2626',
    });
  } catch {
    // Ignore channel creation errors on older Android versions
  }
}

export async function getNotificationPermissionStatus(): Promise<NotificationPermissionState> {
  if (Capacitor.isNativePlatform()) {
    try {
      const res = await LocalNotifications.checkPermissions();
      if (res.display === 'granted') return 'granted';
      if (res.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'unsupported';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied') return 'denied';
  return 'prompt';
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (Capacitor.isNativePlatform()) {
    try {
      await ensureAndroidChannel();
      const res = await LocalNotifications.requestPermissions();
      if (res.display === 'granted') return 'granted';
      if (res.display === 'denied') return 'denied';
      return 'prompt';
    } catch {
      return 'unsupported';
    }
  }

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const perm = await Notification.requestPermission();
    return perm === 'granted' ? 'granted' : perm === 'denied' ? 'denied' : 'prompt';
  } catch {
    return 'unsupported';
  }
}

const WEB_NOTIFIED_KEY = 'lich_viet_web_notified_date_v3';

function notifyWebIfDue(events: CalendarEvent[]): number {
  if (typeof window === 'undefined' || !('Notification' in window)) return 0;
  if (Notification.permission !== 'granted') return 0;

  const today = getTodaySolar();
  const todayKey = `${today.year}-${today.month}-${today.day}`;
  const upcoming = getUpcomingOccurrences(events, today, 14);
  const due = upcoming.filter(
    (u) => u.daysUntil === 0 || u.daysUntil === u.event.reminderDaysBefore
  );

  try {
    if (localStorage.getItem(WEB_NOTIFIED_KEY) !== todayKey && due.length > 0) {
      for (const item of due.slice(0, 3)) {
        const lead =
          item.daysUntil === 0
            ? 'Diễn ra hôm nay'
            : item.daysUntil === 1
              ? 'Ngày mai'
              : `Còn ${item.daysUntil} ngày nữa`;
        new Notification(`Lịch Việt: ${item.event.title}`, {
          body: `${lead} (${item.lunar.day}/${item.lunar.month} ÂL · ${item.solar.day}/${item.solar.month} DL)`,
          icon: '/icons/icon.svg',
        });
      }
      localStorage.setItem(WEB_NOTIFIED_KEY, todayKey);
    }
  } catch {
    // Ignore storage/notification errors
  }
  return due.length;
}

/**
 * Sync and schedule local push notifications for all upcoming events.
 */
export async function syncEventNotifications(
  events: CalendarEvent[],
  options?: { enabled?: boolean; reminderTime?: string; askPermission?: boolean }
): Promise<NotificationSyncResult> {
  const platform = Capacitor.getPlatform() as 'android' | 'ios' | 'web';
  const enabled = options?.enabled ?? true;
  const reminderTime = options?.reminderTime ?? '08:00';

  if (!Capacitor.isNativePlatform()) {
    const perm = options?.askPermission
      ? await requestNotificationPermission()
      : await getNotificationPermissionStatus();
    if (!enabled || perm !== 'granted') {
      return { scheduled: 0, permission: perm, platform: 'web' };
    }
    const dueCount = notifyWebIfDue(events);
    return { scheduled: dueCount, permission: perm, platform: 'web' };
  }

  try {
    await ensureAndroidChannel();

    // Always cancel previously scheduled reminders first
    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    if (!enabled) {
      const perm = await getNotificationPermissionStatus();
      return { scheduled: 0, permission: perm, platform };
    }

    let perm = await getNotificationPermissionStatus();
    if (perm !== 'granted' && options?.askPermission) {
      perm = await requestNotificationPermission();
    }
    if (perm !== 'granted') {
      return { scheduled: 0, permission: perm, platform };
    }

    const planned = buildReminderNotifications(events, new Date(), {
      reminderTime,
      horizonDays: 180,
      maxCount: MAX_SCHEDULED_NOTIFICATIONS,
    });

    if (planned.length > 0) {
      const schemas: LocalNotificationSchema[] = planned.map((p) => ({
        id: p.id,
        title: p.title,
        body: p.body,
        channelId: NOTIFICATION_CHANNEL_ID,
        smallIcon: 'ic_stat_calendar',
        iconColor: '#BE2626',
        schedule: {
          at: p.at,
          allowWhileIdle: true,
        },
        extra: p.extra,
      }));

      await LocalNotifications.schedule({ notifications: schemas });
    }

    return { scheduled: planned.length, permission: 'granted', platform };
  } catch {
    return { scheduled: 0, permission: 'unsupported', platform };
  }
}

/**
 * Send an immediate test notification (fires in 3 seconds on Android/iOS, instantly on Web)
 * so the user can confirm push reminders work properly on their device.
 */
export async function sendTestNotification(): Promise<{ ok: boolean; message: string }> {
  const perm = await requestNotificationPermission();
  if (perm !== 'granted') {
    return {
      ok: false,
      message:
        perm === 'denied'
          ? 'Bạn đã từ chối quyền thông báo. Vui lòng bật lại trong Cài đặt thiết bị.'
          : 'Thiết bị chưa hỗ trợ hoặc chưa cấp quyền thông báo.',
    };
  }

  if (Capacitor.isNativePlatform()) {
    try {
      await ensureAndroidChannel();
      const fireAt = new Date(Date.now() + 3000);
      await LocalNotifications.schedule({
        notifications: [
          {
            id: 99999,
            title: 'Lịch Việt Nam — Nhắc nhở hoạt động tốt!',
            body: 'Bạn sẽ tự động nhận thông báo khi gần đến Ngày Giỗ, Sinh Nhật và Sự kiện.',
            channelId: NOTIFICATION_CHANNEL_ID,
            smallIcon: 'ic_stat_calendar',
            iconColor: '#BE2626',
            schedule: { at: fireAt, allowWhileIdle: true },
          },
        ],
      });
      return {
        ok: true,
        message: 'Đã gửi thông báo thử — sẽ hiển thị sau 3 giây!',
      };
    } catch {
      return {
        ok: false,
        message: 'Không thể gửi thông báo thử trên thiết bị này.',
      };
    }
  }

  try {
    new Notification('Lịch Việt Nam — Nhắc nhở hoạt động tốt!', {
      body: 'Bạn sẽ nhận được lời nhắc khi gần đến Ngày Giỗ, Sinh Nhật và Sự kiện.',
      icon: '/icons/icon.svg',
    });
    return { ok: true, message: 'Đã gửi thông báo thử lên trình duyệt!' };
  } catch {
    return { ok: false, message: 'Trình duyệt không hỗ trợ hiển thị thông báo.' };
  }
}

/**
 * Register a listener so tapping a notification on Android/iOS jumps straight to that event's date.
 */
export function registerNotificationTapListener(
  onOpenDate: (solar: SolarDate) => void
): () => void {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let cleanup: (() => void) | null = null;
  void LocalNotifications.addListener('localNotificationActionPerformed', (action) => {
    const extra = action.notification?.extra as
      | { solarDay?: number; solarMonth?: number; solarYear?: number }
      | undefined;
    if (extra?.solarDay && extra?.solarMonth && extra?.solarYear) {
      onOpenDate({
        day: Number(extra.solarDay),
        month: Number(extra.solarMonth),
        year: Number(extra.solarYear),
      });
    }
  }).then((handle) => {
    cleanup = () => {
      void handle.remove();
    };
  });

  return () => {
    if (cleanup) cleanup();
  };
}
