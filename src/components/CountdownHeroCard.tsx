import React from 'react';
import { Bell, BookOpen, Calendar, ChevronRight } from 'lucide-react';
import { getDayInfo, type SolarDate } from '../core/lunar/calendar';
import { EVENT_CATEGORIES, type UpcomingEventOccurrence } from '../core/events/types';
import { formatReminderTime } from '../core/notifications';
import { useApp } from '../context/AppContext';

interface CountdownHeroCardProps {
  occurrence: UpcomingEventOccurrence;
  today: SolarDate;
  compact?: boolean;
}

export const CountdownHeroCard: React.FC<CountdownHeroCardProps> = ({
  occurrence,
  today,
  compact = false,
}) => {
  const { settings, jumpToDate, openPrayerModal, triggerHaptic } = useApp();
  const { event, solar, lunar, daysUntil, yearsElapsed } = occurrence;
  const cat = EVENT_CATEGORIES[event.category];

  // Visual progress ring (fills fuller as event gets closer within a 30-day horizon)
  const ringRadius = 24;
  const circumference = 2 * Math.PI * ringRadius;
  const clampedDays = Math.min(30, Math.max(0, daysUntil));
  const progress = daysUntil === 0 ? 1 : Math.max(0.1, (30 - clampedDays) / 30);
  const dashOffset = circumference * (1 - progress);

  const reminderTime = formatReminderTime(event.reminderTime, settings.reminderTime);
  const reminderDesc =
    event.reminderDaysBefore === 0
      ? `Nhắc lúc ${reminderTime} đúng ngày`
      : (event.reminderDailyUntilEvent ?? true)
        ? `Nhắc hằng ngày lúc ${reminderTime}`
        : `Nhắc lúc ${reminderTime} (trước ${event.reminderDaysBefore} ngày)`;

  const isUrgent = daysUntil <= 3;

  return (
    <div
      className={`ios-card relative overflow-hidden rounded-[26px] transition ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      {/* Subtle warm radial corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: isUrgent ? 'var(--festive)' : cat.dotColor }}
      />

      <div className="relative flex items-center gap-4">
        {/* SVG Countdown Progress Ring */}
        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
          <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
            <circle
              cx="30"
              cy="30"
              r={ringRadius}
              fill="none"
              stroke="var(--surface-muted)"
              strokeWidth="4.5"
            />
            <circle
              cx="30"
              cy="30"
              r={ringRadius}
              fill="none"
              stroke={isUrgent ? 'var(--festive)' : 'var(--gold)'}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
            {daysUntil === 0 ? (
              <span className="text-[10px] font-bold uppercase text-[var(--festive)]">Hôm nay</span>
            ) : (
              <>
                <span
                  className={`text-base font-bold tabular-nums ${
                    isUrgent ? 'text-[var(--festive)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {daysUntil}
                </span>
                <span className="mt-0.5 text-[9px] font-semibold uppercase text-[var(--ink-3)]">
                  ngày
                </span>
              </>
            )}
          </div>
        </div>

        {/* Event Info */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: isUrgent ? 'var(--festive-soft)' : 'var(--gold-soft)',
                color: isUrgent ? 'var(--festive)' : 'var(--gold)',
              }}
            >
              {daysUntil === 0
                ? 'Diễn ra hôm nay'
                : daysUntil === 1
                  ? 'Ngày mai'
                  : `Sắp diễn ra · ${cat.shortLabel}`}
            </span>
            {yearsElapsed !== undefined && yearsElapsed > 0 && (
              <span className="text-[11px] font-semibold text-[var(--ink-3)]">
                ·{' '}
                {event.category === 'gio'
                  ? `Giỗ lần ${yearsElapsed}`
                  : event.category === 'sinh_nhat'
                    ? `${yearsElapsed} tuổi`
                    : `${yearsElapsed} năm`}
              </span>
            )}
          </div>

          <h3 className="mt-1 truncate text-sm font-bold tracking-tight text-[var(--ink)] sm:text-[15px]">
            {event.title}
          </h3>

          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-[var(--ink-2)]">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[var(--ink-3)]" />
              {lunar.day}/{lunar.month}
              {lunar.leap ? 'N' : ''} ÂL · {solar.day}/{solar.month}/{solar.year}
            </span>
            <span className="inline-flex items-center gap-1 text-[var(--ink-3)]">
              <Bell className="h-3 w-3 text-[var(--gold)]" />
              {reminderDesc}
            </span>
          </div>

          {/* Quick Actions */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                triggerHaptic();
                jumpToDate(solar, 'today');
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink)] transition hover:opacity-80 active:scale-95"
            >
              Xem tờ lịch
              <ChevronRight className="h-3 w-3" />
            </button>

            {event.category === 'gio' && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  openPrayerModal({
                    templateId: 'ngay_gio',
                    dayInfo: getDayInfo(solar.day, solar.month, solar.year, today),
                    event,
                    yearsElapsed,
                  });
                }}
                className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--gold)] transition hover:opacity-80 active:scale-95"
              >
                <BookOpen className="h-3 w-3" />
                Mở Văn khấn
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
