import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  formatShortLunarCell,
  getDayInfo,
  getMonthGrid,
  getTodaySolar,
} from '../core/lunar/calendar';
import { getEventsForDay } from '../core/events/engine';
import { EVENT_CATEGORIES } from '../core/events/types';
import { useApp } from '../context/AppContext';
import { useFlipDirection } from '../hooks/useFlipDirection';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import { DayDetailSheet } from '../components/DayDetailSheet';

const WEEKDAYS_MON = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const WEEKDAYS_SUN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const MonthView: React.FC = () => {
  const {
    selectedDate,
    setSelectedDate,
    setDisplayMonth,
    setActiveTab,
    events,
    settings,
    triggerHaptic,
  } = useApp();
  const [viewMonth, setViewMonth] = useState(selectedDate.month);
  const [viewYear, setViewYear] = useState(selectedDate.year);

  const monthFlipDir = useFlipDirection(viewYear * 12 + viewMonth);

  useEffect(() => {
    setViewMonth(selectedDate.month);
    setViewYear(selectedDate.year);
  }, [selectedDate.month, selectedDate.year]);

  // Sync full-app monthly watercolor backdrop whenever user browses a different month
  useEffect(() => {
    setDisplayMonth(viewMonth);
  }, [viewMonth, setDisplayMonth]);

  const today = useMemo(() => getTodaySolar(), []);

  const gridCells = useMemo(
    () => getMonthGrid(viewMonth, viewYear, settings.mondayFirst),
    [viewMonth, viewYear, settings.mondayFirst]
  );

  const selectedDayInfo = useMemo(
    () => getDayInfo(selectedDate.day, selectedDate.month, selectedDate.year, today),
    [selectedDate, today]
  );

  const handlePrevMonth = useCallback(() => {
    triggerHaptic();
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  }, [triggerHaptic, viewMonth]);

  const handleNextMonth = useCallback(() => {
    triggerHaptic();
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  }, [triggerHaptic, viewMonth]);

  const handleGoToday = () => {
    triggerHaptic();
    const t = getTodaySolar();
    setViewMonth(t.month);
    setViewYear(t.year);
    setSelectedDate(t);
  };

  const swipeHandlers = useSwipeNavigation({
    onSwipeLeft: handleNextMonth,
    onSwipeRight: handlePrevMonth,
    threshold: 55,
  });

  const weekdays = settings.mondayFirst ? WEEKDAYS_MON : WEEKDAYS_SUN;
  const isViewingCurrentMonth = viewMonth === today.month && viewYear === today.year;

  return (
    <div className="animate-view mx-auto w-full max-w-3xl xl:max-w-6xl">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Airy iOS Month Calendar with Swipe Support */}
        <div className="min-w-0 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between px-1">
            <div className="flex items-baseline gap-1.5">
              <select
                aria-label="Chọn tháng"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="cursor-pointer appearance-none bg-transparent text-2xl font-semibold tracking-tight text-[var(--ink)] outline-none hover:opacity-75 [&>option]:bg-[var(--surface)] [&>option]:text-base [&>option]:text-[var(--ink)]"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={m}>
                    Tháng {m}
                  </option>
                ))}
              </select>

              <select
                aria-label="Chọn năm"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="cursor-pointer appearance-none bg-transparent text-2xl font-light tracking-tight text-[var(--ink-2)] outline-none hover:opacity-75 [&>option]:bg-[var(--surface)] [&>option]:text-base [&>option]:text-[var(--ink)]"
              >
                {Array.from({ length: 101 }, (_, i) => 1970 + i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              {!isViewingCurrentMonth && (
                <button
                  type="button"
                  onClick={handleGoToday}
                  className="mr-1 rounded-full bg-[var(--accent-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--accent)] transition hover:opacity-85"
                >
                  Hôm nay
                </button>
              )}
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Tháng trước"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] active:scale-90"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Tháng sau"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--ink-2)] ring-1 ring-[var(--hairline)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] active:scale-90"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Spacious Swipeable Calendar Surface with compositor-safe 3D Flip */}
          <div className="relative isolate">
            <div
              key={`${viewYear}-${viewMonth}`}
              {...swipeHandlers}
              className={`relative z-10 overflow-hidden rounded-[32px] border border-[var(--hairline)] bg-[var(--surface)] p-3 shadow-[0_2px_8px_rgba(0,0,0,0.04),0_12px_28px_-12px_rgba(20,20,19,0.1)] sm:p-5 dark:shadow-[0_2px_8px_rgba(0,0,0,0.35),0_14px_32px_-12px_rgba(0,0,0,0.6)] ${
                monthFlipDir === 'next'
                  ? 'animate-flip-next'
                  : monthFlipDir === 'prev'
                    ? 'animate-flip-prev'
                    : ''
              }`}
            >
            <div className="mb-2 grid grid-cols-7 text-center">
              {weekdays.map((wd) => (
                <div
                  key={wd}
                  className={`py-2 text-[11px] font-semibold tracking-wider ${
                    wd === 'CN' ? 'text-[var(--accent)]' : 'text-[var(--ink-3)]'
                  }`}
                >
                  {wd}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-y-1.5 sm:gap-y-2">
              {gridCells.map(({ info, isCurrentMonth }) => {
                const isSelected =
                  info.solar.day === selectedDate.day &&
                  info.solar.month === selectedDate.month &&
                  info.solar.year === selectedDate.year;
                const matches = getEventsForDay(events, info);
                const hasHoliday = info.holidays.length > 0;
                const isSpecialLunar = info.lunar.day === 1 || info.lunar.day === 15;
                const isSun = info.dayOfWeek === 0;

                return (
                  <button
                    key={info.jd}
                    type="button"
                    onClick={() => {
                      triggerHaptic();
                      setSelectedDate(info.solar);
                    }}
                    className={`group flex flex-col items-center rounded-2xl py-1.5 transition-all sm:py-2 ${
                      isCurrentMonth ? '' : 'opacity-45 hover:opacity-75'
                    }`}
                  >
                    <div
                      className={`relative flex h-9 w-9 items-center justify-center rounded-full text-[15px] tabular-nums transition-all sm:h-10 sm:w-10 sm:text-base ${
                        isSelected
                          ? 'bg-[var(--accent)] font-semibold text-white shadow-md scale-[1.04]'
                          : info.isToday
                            ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent)] ring-1 ring-[var(--accent)]/35'
                            : isSun || hasHoliday
                              ? 'font-medium text-[var(--festive)] group-hover:bg-[var(--surface-muted)]'
                              : matches.length > 0
                                ? 'font-semibold text-[var(--ink)] ring-1 ring-[var(--gold)]/35 bg-[var(--gold-soft)]/45 group-hover:bg-[var(--gold-soft)]'
                                : 'font-medium text-[var(--ink)] group-hover:bg-[var(--surface-muted)]'
                      }`}
                    >
                      {info.solar.day}

                      {settings.showHoangDaoDots && info.isHoangDao && (
                        <span
                          title={`Ngày Hoàng Đạo (${info.thanSat.name})`}
                          className={`absolute right-1 top-1 h-1.5 w-1.5 rounded-full ${
                            isSelected ? 'bg-white/90' : 'bg-[var(--jade)]'
                          }`}
                        />
                      )}
                    </div>

                    <span
                      className={`mt-1 text-[10px] tabular-nums leading-none sm:text-[11px] ${
                        isSelected
                          ? 'font-semibold text-[var(--accent)]'
                          : isSpecialLunar
                            ? 'font-bold text-[var(--festive)]'
                            : 'text-[var(--ink-3)]'
                      }`}
                    >
                      {formatShortLunarCell(info.lunar)}
                    </span>

                    <div className="mt-1 flex h-1.5 items-center justify-center gap-0.5">
                      {hasHoliday && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--festive)]" />
                      )}
                      {matches.slice(0, 3).map(({ event }) => (
                        <span
                          key={event.id}
                          style={{ backgroundColor: EVENT_CATEGORIES[event.category].dotColor }}
                          className="h-1.5 w-1.5 rounded-full"
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-4 border-t border-[var(--hairline)] pt-3 text-[11px] text-[var(--ink-3)]">
              {settings.showHoangDaoDots && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--jade)]" />
                  Hoàng Đạo
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--festive)]" />
                Mùng 1 · Rằm · Lễ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--gold)]" />
                Ngày Giỗ &amp; Sự kiện
              </span>
            </div>
            </div>
          </div>
        </div>

        {/* Right: Selected Day Details */}
        <div className="min-w-0 xl:col-span-5">
          <DayDetailSheet
            dayInfo={selectedDayInfo}
            showSummaryHeader
            onOpenDayView={() => setActiveTab('today')}
          />
        </div>
      </div>
    </div>
  );
};
