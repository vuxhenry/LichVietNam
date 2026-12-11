/**
 * Cross-platform Local & Push Reminder Notifications Engine (Android, iOS, Web/PWA).
 * - Per-event exact clock time (`event.reminderTime`, fallback to app default `reminderTime`).
 * - Supports custom lead days (`reminderDaysBefore`) + daily reminders up to event day (`reminderDailyUntilEvent`).
 * - Android 8–15: High-importance heads-up channel, USE_EXACT_ALARM / SCHEDULE_EXACT_ALARM exact timing,
 *   monochrome status icon, BigTextStyle expansion, and immediate test delivery.
 * - iOS: Respects Apple's 64 pending local notifications limit (caps cleanly at 60).
 * - Serialized sync queue prevents concurrent sync calls from cancelling each other.
 */

import { Capacitor } from '@capacitor/core';
import {
  LocalNotifications,
  type LocalNotificationSchema,
} from '@capacitor/local-notifications';
import { getTodaySolar, shiftSolarDate, type SolarDate } from './lunar/calendar';
import { getUpcomingOccurrences } from './events/engine';
import { EVENT_CATEGORIES, type CalendarEvent } from './events/types';

export const NOTIFICATION_CHANNEL_ID = 'lich-viet-reminders-v2';
export const MAX_SCHEDULED_IOS = 60; // Safe margin below iOS's 64-notification cap
export const MAX_SCHEDULED_ANDROID = 120;
export const TEST_NOTIFICATION_ID = 99999;

export type NotificationPermissionState = 'granted' | 'denied' | 'prompt' | 'unsupported';
export type ExactAlarmState = 'granted' | 'denied' | 'unsupported';

export interface NotificationSyncResult {
  scheduled: number;
  permission: NotificationPermissionState;
  exactAlarm: ExactAlarmState;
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

export function formatReminderTime(reminderTime?: string, fallback = '08:00'): string {
  const { hour, minute } = parseReminderTime(reminderTime || fallback);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

/**
 * Pure scheduler: builds upcoming notification payloads for the next `horizonDays`.
 * - Uses each event's own `reminderTime` (falling back to `options.reminderTime`).
 * - When `reminderDaysBefore > 0` and `reminderDailyUntilEvent !== false`, schedules
 *   a daily reminder at the specified clock time from `reminderDaysBefore` days before
 *   right up until the event day (inclusive).
 * - When `reminderDailyUntilEvent === false`, schedules only on the advance lead day
 *   and on the event day.
 */
export function buildReminderNotifications(
  events: CalendarEvent[],
  now: Date = new Date(),
  options?: { reminderTime?: string; horizonDays?: number; maxCount?: number }
): PlannedNotification[] {
  const defaultTime = options?.reminderTime ?? '08:00';
  const horizonDays = options?.horizonDays ?? 180;
  const maxCount = options?.maxCount ?? MAX_SCHEDULED_IOS;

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
    const { hour, minute } = parseReminderTime(event.reminderTime || defaultTime);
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

    const noteSuffix = event.note ? ` — ${event.note}` : '';
    const extra = {
      eventId: event.id,
      solarDay: solar.day,
      solarMonth: solar.month,
      solarYear: solar.year,
    };

    const leadDays = Math.max(0, Math.min(30, Math.floor(event.reminderDaysBefore || 0)));
    const dailyUntilEvent = event.reminderDailyUntilEvent ?? true;

    const offsets: number[] = [];
    if (leadDays === 0) {
      offsets.push(0);
    } else if (dailyUntilEvent) {
      for (let d = leadDays; d >= 0; d--) {
        offsets.push(d);
      }
    } else {
      offsets.push(leadDays, 0);
    }

    for (const daysBefore of offsets) {
      const targetSolar = daysBefore === 0 ? solar : shiftSolarDate(solar, -daysBefore);
      const fireAt = new Date(
        targetSolar.year,
        targetSolar.month - 1,
        targetSolar.day,
        hour,
        minute,
        0,
        0
      );

      if (fireAt.getTime() <= nowMs) continue;

      let title: string;
      let leadPrefix: string;
      if (daysBefore === 0) {
        title = `Hôm nay (${catLabel}): ${event.title}`;
        leadPrefix = 'Diễn ra hôm nay · ';
      } else if (daysBefore === 1) {
        title = `Ngày mai (${catLabel}): ${event.title}`;
        leadPrefix = 'Còn 1 ngày nữa · ';
      } else {
        title = `Còn ${daysBefore} ngày (${catLabel}): ${event.title}`;
        leadPrefix = `Còn ${daysBefore} ngày nữa · `;
      }

      planned.push({
        id: nextId++,
        title,
        body: `${leadPrefix}${dateLabel}${milestoneSuffix}${noteSuffix}`,
        at: fireAt,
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
      description: 'Thông báo nhắc hằng ngày và đúng giờ cho Ngày Giỗ, Sinh Nhật và Sự Kiện',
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

export async function getExactAlarmStatus(): Promise<ExactAlarmState> {
  if (Capacitor.getPlatform() !== 'android') return 'unsupported';
  try {
    const res = await LocalNotifications.checkExactNotificationSetting();
    return res.exact_alarm === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

export async function requestExactAlarmPermission(): Promise<ExactAlarmState> {
  if (Capacitor.getPlatform() !== 'android') return 'unsupported';
  try {
    const res = await LocalNotifications.changeExactNotificationSetting();
    return res.exact_alarm === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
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

const WEB_NOTIFIED_KEY = 'lich_viet_web_notified_date_v4';

function notifyWebIfDue(events: CalendarEvent[], defaultReminderTime: string): number {
  if (typeof window === 'undefined' || !('Notification' in window)) return 0;
  if (Notification.permission !== 'granted') return 0;

  const now = new Date();
  const today = getTodaySolar();
  const todayKey = `${today.year}-${today.month}-${today.day}`;
  const upcoming = getUpcomingOccurrences(events, today, 30);

  const due = upcoming.filter((u) => {
    const leadDays = Math.max(0, Math.min(30, Math.floor(u.event.reminderDaysBefore || 0)));
    const daily = u.event.reminderDailyUntilEvent ?? true;
    const isDueDay =
      u.daysUntil === 0 || (daily ? u.daysUntil <= leadDays : u.daysUntil === leadDays);
    if (!isDueDay) return false;

    const { hour, minute } = parseReminderTime(u.event.reminderTime || defaultReminderTime);
    const fireAt = new Date(today.year, today.month - 1, today.day, hour, minute, 0, 0);
    return now.getTime() >= fireAt.getTime();
  });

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

// Serialized promise queue so overlapping sync calls never cancel each other's notifications
let syncQueue: Promise<NotificationSyncResult> = Promise.resolve({
  scheduled: 0,
  permission: 'prompt',
  exactAlarm: 'unsupported',
  platform: 'web',
});

async function runSyncEventNotifications(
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
      return { scheduled: 0, permission: perm, exactAlarm: 'unsupported', platform: 'web' };
    }
    const dueCount = notifyWebIfDue(events, reminderTime);
    return { scheduled: dueCount, permission: perm, exactAlarm: 'unsupported', platform: 'web' };
  }

  try {
    await ensureAndroidChannel();
    const exactAlarm = await getExactAlarmStatus();

    // Cancel previously scheduled reminder notifications ONLY (never cancel test notification)
    const pending = await LocalNotifications.getPending();
    const toCancel = pending.notifications.filter((n) => n.id !== TEST_NOTIFICATION_ID);
    if (toCancel.length > 0) {
      await LocalNotifications.cancel({ notifications: toCancel });
    }

    if (!enabled) {
      const perm = await getNotificationPermissionStatus();
      return { scheduled: 0, permission: perm, exactAlarm, platform };
    }

    let perm = await getNotificationPermissionStatus();
    if (perm !== 'granted' && options?.askPermission) {
      perm = await requestNotificationPermission();
    }
    if (perm !== 'granted') {
      return { scheduled: 0, permission: perm, exactAlarm, platform };
    }

    const maxCount = platform === 'android' ? MAX_SCHEDULED_ANDROID : MAX_SCHEDULED_IOS;
    const planned = buildReminderNotifications(events, new Date(), {
      reminderTime,
      horizonDays: 180,
      maxCount,
    });

    if (planned.length > 0) {
      const schemas: LocalNotificationSchema[] = planned.map((p) => ({
        id: p.id,
        title: p.title,
        body: p.body,
        largeBody: p.body,
        channelId: NOTIFICATION_CHANNEL_ID,
        smallIcon: 'ic_stat_calendar',
        iconColor: '#BE2626',
        autoCancel: true,
        schedule: {
          at: p.at,
          allowWhileIdle: true,
        },
        extra: p.extra,
      }));

      await LocalNotifications.schedule({ notifications: schemas });
    }

    return { scheduled: planned.length, permission: 'granted', exactAlarm, platform };
  } catch {
    return { scheduled: 0, permission: 'unsupported', exactAlarm: 'unsupported', platform };
  }
}

/**
 * Sync and schedule local push notifications for all upcoming events (serialized).
 */
export function syncEventNotifications(
  events: CalendarEvent[],
  options?: { enabled?: boolean; reminderTime?: string; askPermission?: boolean }
): Promise<NotificationSyncResult> {
  syncQueue = syncQueue
    .catch(() => ({
      scheduled: 0,
      permission: 'unsupported' as const,
      exactAlarm: 'unsupported' as const,
      platform: Capacitor.getPlatform() as 'android' | 'ios' | 'web',
    }))
    .then(() => runSyncEventNotifications(events, options));
  return syncQueue;
}

/**
 * Send a test notification directly to the device's system notification tray.
 * - Android: delivered immediately (no AlarmManager delay) so the user sees it right away.
 * - iOS: scheduled 1.5s ahead (required by UNUserNotificationCenter) and protected from sync cancellation.
 * - Web: delivered immediately via Browser Notification API.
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

  const platform = Capacitor.getPlatform();
  if (Capacitor.isNativePlatform()) {
    try {
      await ensureAndroidChannel();
      const body =
        'Bạn sẽ nhận được thông báo đúng giờ đã đặt và nhắc hằng ngày cho đến ngày diễn ra sự kiện.';
      const notification: LocalNotificationSchema = {
        id: TEST_NOTIFICATION_ID,
        title: 'Lịch Việt Nam — Thông báo hoạt động tốt!',
        body,
        largeBody: body,
        channelId: NOTIFICATION_CHANNEL_ID,
        smallIcon: 'ic_stat_calendar',
        iconColor: '#BE2626',
        autoCancel: true,
        // On Android, omitting `schedule` invokes notificationManager.notify() immediately.
        // On iOS, UNCalendar/TimeInterval trigger requires a short future timestamp.
        ...(platform === 'ios'
          ? { schedule: { at: new Date(Date.now() + 1500), allowWhileIdle: true } }
          : {}),
      };

      await LocalNotifications.schedule({ notifications: [notification] });

      return {
        ok: true,
        message:
          platform === 'ios'
            ? 'Đã gửi thông báo thử — sẽ hiển thị sau 2 giây!'
            : 'Đã gửi thông báo thử lên thanh thông báo thiết bị!',
      };
    } catch {
      return {
        ok: false,
        message: 'Không thể gửi thông báo thử trên thiết bị này.',
      };
    }
  }

  try {
    new Notification('Lịch Việt Nam — Thông báo hoạt động tốt!', {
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
