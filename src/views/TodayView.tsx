import React, { useCallback, useMemo } from 'react';
import { getDayInfo, getTodaySolar, shiftSolarDate } from '../core/lunar/calendar';
import { getEventsForDay, getUpcomingOccurrences } from '../core/events/engine';
import { getUpcomingHolidayCountdowns } from '../core/search/spotlight';
import { useApp } from '../context/AppContext';
import { DailyCalendarCard } from '../components/DailyCalendarCard';
import { WeekStrip } from '../components/WeekStrip';
import { DayDetailSheet } from '../components/DayDetailSheet';
import { CountdownHeroCard } from '../components/CountdownHeroCard';

export const TodayView: React.FC = () => {
  const {
    selectedDate,
    setSelectedDate,
    events,
    settings,
    openDailyShareCard,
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

  const nearestUpcoming = useMemo(() => {
    const list = getUpcomingOccurrences(events, today, 30);
    return list[0] ?? null;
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
    <div className="animate-view mx-auto max-w-6xl">
      {/* Master–Detail 2-Column Editorial Layout on Tablet/Desktop, Single-Column on Phone */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        {/* Primary Column: Status Row + WeekStrip + Showpiece 3D Bloc Sheet */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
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
                    className="font-semibold text-[var(--festive)] transition hover:opacity-75"
                  >
                    {nextTet.title} (
                    {nextTet.daysUntil === 0 ? 'Hôm nay' : `còn ${nextTet.daysUntil} ngày`})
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

          {/* Interactive 7-Day Week Strip */}
          <WeekStrip
            weekDays={weekDays}
            selectedDate={selectedDate}
            onSelectDate={(solar) => {
              triggerHaptic();
              setSelectedDate(solar);
            }}
          />

          {/* Showpiece 3D Tear-Off Bloc Editorial Calendar Sheet */}
          <DailyCalendarCard
            dayInfo={dayInfo}
            dayEvents={dayEvents}
            onPrev={goPrev}
            onNext={goNext}
            onShare={() => openDailyShareCard(dayInfo)}
          />
        </div>

        {/* Secondary Column: Nearest Event Countdown Hero + Detailed Day Info */}
        <div className="min-w-0 space-y-4 lg:col-span-5">
          {nearestUpcoming && (
            <CountdownHeroCard occurrence={nearestUpcoming} today={today} compact />
          )}

          <DayDetailSheet dayInfo={dayInfo} />
        </div>
      </div>
    </div>
  );
};
