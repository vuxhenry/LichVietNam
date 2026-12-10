import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getTodaySolar, shiftSolarDate } from './lunar/calendar';
import { getUpcomingOccurrences } from './events/engine';
import type { CalendarEvent } from './events/types';

/**
 * Schedule local notifications on Android/iOS via Capacitor LocalNotifications.
 * On Web, safely skips native scheduling (browser shows in-app reminders).
 */
export async function syncEventNotifications(events: CalendarEvent[]): Promise<{
  scheduled: number;
  platform: 'native' | 'web';
}> {
  if (!Capacitor.isNativePlatform()) {
    return { scheduled: 0, platform: 'web' };
  }

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') {
      const req = await LocalNotifications.requestPermissions();
      if (req.display !== 'granted') {
        return { scheduled: 0, platform: 'native' };
      }
    }

    const pending = await LocalNotifications.getPending();
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({ notifications: pending.notifications });
    }

    const today = getTodaySolar();
    const upcoming = getUpcomingOccurrences(events, today, 90);
    const nowMs = Date.now();
    const toSchedule = [];

    for (let i = 0; i < upcoming.length; i++) {
      const item = upcoming[i];
      const notifySolar = shiftSolarDate(item.solar, -item.event.reminderDaysBefore);
      const notifyDate = new Date(notifySolar.year, notifySolar.month - 1, notifySolar.day, 8, 0, 0);
      if (notifyDate.getTime() <= nowMs) continue;

      const leadText =
        item.event.reminderDaysBefore === 0
          ? 'Hôm nay'
          : `Còn ${item.event.reminderDaysBefore} ngày nữa`;
      const calLabel =
        item.event.calendarType === 'lunar'
          ? `${item.lunar.day}/${item.lunar.month} ÂL`
          : `${item.solar.day}/${item.solar.month} DL`;

      toSchedule.push({
        id: i + 100,
        title: `Lịch Việt: ${item.event.title}`,
        body: `${leadText} (${calLabel})${item.event.note ? ` — ${item.event.note}` : ''}`,
        schedule: { at: notifyDate },
      });
    }

    if (toSchedule.length > 0) {
      await LocalNotifications.schedule({ notifications: toSchedule });
    }
    return { scheduled: toSchedule.length, platform: 'native' };
  } catch {
    return { scheduled: 0, platform: 'native' };
  }
}
