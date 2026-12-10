import React, { useCallback, useMemo } from 'react';
import { Bell } from 'lucide-react';
import { getDayInfo, getTodaySolar, shiftSolarDate } from '../core/lunar/calendar';
import { getEventsForDay, getUpcomingOccurrences } from '../core/events/engine';
import { getUpcomingHolidayCountdowns } from '../core/search/spotlight';
import { useApp } from '../context/AppContext';
import { DailyCalendarCard } from '../components/DailyCalendarCard';
import { WeekStrip } from '../components/WeekStrip';
import { DayDetailSheet } from '../components/DayDetailSheet';

export const TodayView: React.FC = () => {
  const {
    selectedDate,
    setSelectedDate,
    events,
    settings,
    openDailyShareCard,
    jumpToDate,
    triggerHaptic,
  } = useApp();

  const today = useMemo(() => getTodaySolar(), []);

  const dayInfo = useMemo(
    () => getDayInfo(selectedDate.day, selectedDate.month, selectedDate.year, today),
    [selectedDate, today]
  );

  const dayEvents = useMemo(() => getEventsForDay(events, dayInfo), [events, dayInfo]);

  const weekDays = useMemo(() => {
    const dow = dayInfo.dayOfWeek;
    const offsetToStart = settings.mondayFirst ? (dow === 0 ? -6 : 1 - dow) : -dow;
    return Array.from({ length: 7 }, (_, i) => {
      const s = shiftSolarDate(selectedDate, offsetToStart + i);
      return getDayInfo(s.day, s.month, s.year, today);
    });
  }, [dayInfo.dayOfWeek, selectedDate, settings.mondayFirst, today]);

  const nearestUrgent = useMemo(() => {
    const list = getUpcomingOccurrences(events, today, 14);
    return list.find((item) => item.daysUntil <= Math.max(item.event.reminderDaysBefore, 7)) ?? null;
  }, [events, today]);

  const nextTet = useMemo(
    () => getUpcomingHolidayCountdowns(today).find((c) => c.isTet) ?? null,
    [today]
  );

  const goPrev = useCallback(() => {
    triggerHaptic();
    setSelectedDate(shiftSolarDate(selectedDate, -1));
  }, [selectedDate, setSelectedDate, triggerHaptic]);

  const goNext = useCallback(() => {
    triggerHaptic();
    setSelectedDate(shiftSolarDate(selectedDate, 1));
  }, [selectedDate, setSelectedDate, triggerHaptic]);

  const goToday = useCallback(() => {
    triggerHaptic();
    setSelectedDate(getTodaySolar());
  }, [setSelectedDate, triggerHaptic]);

  return (
    <div className="animate-view mx-auto max-w-2xl space-y-4">
      {/* Top Minimal Status Row */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-[var(--ink-2)]">
          <span>Năm {dayInfo.yearCanChi.label}</span>
          {nextTet && (
            <>
              <span className="text-[var(--ink-3)]">·</span>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setSelectedDate(nextTet.solar);
                }}
                className="font-semibold text-[var(--accent)] transition hover:opacity-75"
              >
                {nextTet.title} ({nextTet.daysUntil === 0 ? 'Hôm nay' : `còn ${nextTet.daysUntil} ngày`})
              </button>
            </>
          )}
        </div>

        {!dayInfo.isToday && (
          <button
            type="button"
            onClick={goToday}
            className="shrink-0 rounded-full bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--accent)] transition hover:opacity-85 active:scale-95"
          >
            Về hôm nay
          </button>
        )}
      </div>

      {/* Slim Upcoming Reminder Banner */}
      {nearestUrgent && (
        <button
          type="button"
          onClick={() => jumpToDate(nearestUrgent.solar, 'today')}
          className="ios-card flex w-full items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left transition hover:opacity-90 active:scale-[0.99]"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Bell className="h-3.5 w-3.5 shrink-0 text-[var(--gold)]" />
            <span className="truncate text-xs font-semibold text-[var(--ink)]">
              {nearestUrgent.event.title}
            </span>
            <span className="hidden text-xs text-[var(--ink-2)] sm:inline">
              · {nearestUrgent.lunar.day}/{nearestUrgent.lunar.month} ÂL
            </span>
          </div>
          <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
            {nearestUrgent.daysUntil === 0
              ? 'Hôm nay'
              : nearestUrgent.daysUntil === 1
                ? 'Ngày mai'
                : `Còn ${nearestUrgent.daysUntil} ngày`}
          </span>
        </button>
      )}

      {/* Interactive 7-Day Week Strip */}
      <WeekStrip
        weekDays={weekDays}
        selectedDate={selectedDate}
        onSelectDate={(solar) => {
          triggerHaptic();
          setSelectedDate(solar);
        }}
      />

      {/* Redesigned Showpiece 3D Tear-Off Calendar Sheet */}
      <DailyCalendarCard
        dayInfo={dayInfo}
        dayEvents={dayEvents}
        onPrev={goPrev}
        onNext={goNext}
        onShare={() => openDailyShareCard(dayInfo)}
      />

      {/* Grouped Day Details */}
      <DayDetailSheet dayInfo={dayInfo} />
    </div>
  );
};
