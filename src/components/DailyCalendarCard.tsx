import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Share2,
  Sparkles,
  Wind,
} from 'lucide-react';
import type { DayInfo } from '../core/lunar/calendar';
import type { EventMatch } from '../core/events/types';
import { getMonthlyTheme } from '../core/themes/monthlyThemes';
import { useFlipDirection } from '../hooks/useFlipDirection';
import { useSwipeNavigation } from '../hooks/useSwipeNavigation';
import { useCurrentChiIndex } from '../hooks/useCurrentHour';
import { MoonPhaseIcon, getMoonPhaseLabel } from './MoonPhaseIcon';

interface DailyCalendarCardProps {
  dayInfo: DayInfo;
  dayEvents: EventMatch[];
  onPrev: () => void;
  onNext: () => void;
  onShare: () => void;
}

const SEASON_GLOW_CLASS: Record<'Xuân' | 'Hạ' | 'Thu' | 'Đông', string> = {
  Xuân: 'hero-season-xuan',
  Hạ: 'hero-season-ha',
  Thu: 'hero-season-thu',
  Đông: 'hero-season-dong',
};

export const DailyCalendarCard: React.FC<DailyCalendarCardProps> = ({
  dayInfo,
  dayEvents,
  onPrev,
  onNext,
  onShare,
}) => {
  const flipDir = useFlipDirection(dayInfo.jd);
  const swipeHandlers = useSwipeNavigation({
    onSwipeLeft: onNext,
    onSwipeRight: onPrev,
    threshold: 48,
  });
  const currentChi = useCurrentChiIndex();

  const isSunday = dayInfo.dayOfWeek === 0;
  const isSpecialLunar = dayInfo.lunar.day === 1 || dayInfo.lunar.day === 15;
  const hasMajorHoliday = dayInfo.holidays.some((h) => h.isMajor);
  const monthlyTheme = getMonthlyTheme(dayInfo.solar.month);
  const seasonGlowClass = SEASON_GLOW_CLASS[dayInfo.solarTerm.season];

  // Determine iconic Vietnamese seal stamp label (Ấn Triện)
  const sealLabel =
    dayInfo.lunar.day === 1
      ? 'MÙNG 1'
      : dayInfo.lunar.day === 15
        ? 'RẰM'
        : hasMajorHoliday
          ? 'LỄ LỚN'
          : dayInfo.isToday
            ? 'HÔM NAY'
            : null;

  // Featured highlight banner (major holiday or first personal event on this day)
  const featuredBanner =
    dayInfo.holidays[0]?.name ?? (dayEvents[0] ? dayEvents[0].event.title : null);

  const liveHour = dayInfo.isToday ? dayInfo.allHours[currentChi] : null;

  return (
    <div className="relative isolate pb-3">
      {/* Stacked Physical Paper Depth Layers — isolated strictly behind (z-0) so they never overlap during 3D flip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-7 bottom-0 z-0 h-6 rounded-b-[28px] border border-[var(--hairline)] bg-[var(--surface)]/75 shadow-xs"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3.5 bottom-1.5 z-0 h-6 rounded-b-[30px] border border-[var(--hairline)] bg-[var(--surface)]/90 shadow-xs"
      />

      {/* Main Animated 3D Calendar Sheet (solid crisp paper surface avoids backdrop-filter + 3D GPU block artifacts) */}
      <article
        key={dayInfo.jd}
        {...swipeHandlers}
        className={`${seasonGlowClass} ${
          flipDir === 'next'
            ? 'animate-flip-next'
            : flipDir === 'prev'
              ? 'animate-flip-prev'
              : ''
        } relative z-10 overflow-hidden rounded-[32px] border border-[var(--hairline)] bg-[var(--surface)] shadow-[0_2px_8px_rgba(0,0,0,0.04),0_14px_32px_-14px_rgba(20,20,19,0.12)] dark:shadow-[0_2px_8px_rgba(0,0,0,0.4),0_16px_36px_-14px_rgba(0,0,0,0.65)]`}
      >
        {/* Top Tear-Off Binding Band */}
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-[var(--hairline)] px-5 py-3.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            {/* Subtle decorative binding eyelet */}
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[var(--accent)]/60 bg-[var(--canvas)]"
            />
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--ink-2)]">
                Tháng {dayInfo.solar.month} · {dayInfo.solar.year}
              </div>
              <div className="truncate text-[11px] font-medium text-[var(--ink-3)]">
                {monthlyTheme.title}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {/* Traditional Minimalist Seal Stamp (Ấn Triện) */}
            {sealLabel && (
              <span className="inline-flex items-center rounded-md border border-[var(--accent)]/55 bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-bold tracking-[0.12em] text-[var(--accent)]">
                {sealLabel}
              </span>
            )}

            <button
              type="button"
              onClick={onShare}
              title="Xuất ảnh tờ lịch gửi Zalo"
              aria-label="Xuất ảnh tờ lịch hôm nay"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[var(--ink-2)] transition hover:text-[var(--ink)] active:scale-90"
            >
              <Share2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Centerpiece Solar Numeral Area */}
        <div className="px-5 pb-6 pt-5 sm:px-8 sm:pb-7 sm:pt-6">
          {/* Weekday & Hoàng Đạo pill */}
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            <span
              className={`text-sm font-semibold uppercase tracking-[0.14em] ${
                isSunday || hasMajorHoliday ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
              }`}
            >
              {dayInfo.dayOfWeekLabel}
            </span>
            <span className="text-[var(--ink-3)]">·</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                dayInfo.isHoangDao
                  ? 'bg-[var(--jade-soft)] text-[var(--jade)]'
                  : 'bg-[var(--surface-muted)] text-[var(--ink-2)]'
              }`}
            >
              <Sparkles className="h-3 w-3" />
              {dayInfo.isHoangDao
                ? `Hoàng Đạo · ${dayInfo.thanSat.name}`
                : `Hắc Đạo · ${dayInfo.thanSat.name}`}
            </span>
          </div>

          {/* Sculptural Giant Date Numeral + Tactile Navigation Arrows */}
          <div className="my-4 flex items-center justify-between gap-2 sm:my-5">
            <button
              type="button"
              onClick={onPrev}
              aria-label="Ngày hôm trước"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)]/70 text-[var(--ink-2)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] active:scale-90"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="relative select-none text-center">
              {/* Soft sculpted spotlight behind Today's 3D numeral */}
              {dayInfo.isToday && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]/10 blur-2xl sm:h-40 sm:w-52 dark:bg-[var(--accent)]/16"
                />
              )}
              <div
                className={`relative font-display text-[112px] font-bold leading-[0.9] tracking-tight tabular-nums sm:text-[142px] ${
                  isSunday || hasMajorHoliday
                    ? 'day-numeral-3d-accent text-[var(--accent)]'
                    : 'day-numeral-3d text-[var(--ink)]'
                }`}
              >
                {dayInfo.solar.day}
              </div>
            </div>

            <button
              type="button"
              onClick={onNext}
              aria-label="Ngày hôm sau"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface-muted)]/70 text-[var(--ink-2)] transition hover:bg-[var(--surface-muted)] hover:text-[var(--ink)] active:scale-90"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          {/* Featured Holiday / Event Ribbon (if special day) */}
          {featuredBanner && (
            <div className="mb-4 flex justify-center">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3.5 py-1 text-xs font-semibold text-[var(--accent)]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="truncate">{featuredBanner}</span>
              </span>
            </div>
          )}

          {/* Dual-Column Lunar & Can Chi Showcase Panel */}
          <div className="mt-2 grid grid-cols-1 gap-3.5 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-muted)]/60 p-4 sm:grid-cols-2 sm:divide-x sm:divide-[var(--hairline)]">
            {/* Left: Lunar Date & Live Moon Phase */}
            <div className="flex items-center gap-3.5">
              <MoonPhaseIcon
                lunarDay={dayInfo.lunar.day}
                monthLength={dayInfo.lunar.monthLength}
                size={42}
                className="shrink-0"
              />
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--ink-3)]">
                  Âm lịch Việt Nam
                </div>
                <div
                  className={`mt-0.5 text-base font-bold tracking-tight sm:text-[17px] ${
                    isSpecialLunar ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {dayInfo.lunar.day <= 10 ? `Mùng ${dayInfo.lunar.day}` : `Ngày ${dayInfo.lunar.day}`}{' '}
                  {dayInfo.lunarMonthName}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[var(--ink-2)]">
                  {dayInfo.lunar.day}/{dayInfo.lunar.month}
                  {dayInfo.lunar.leap ? 'N' : ''} ÂL ·{' '}
                  {getMoonPhaseLabel(dayInfo.lunar.day, dayInfo.lunar.monthLength)} ·{' '}
                  {dayInfo.lunar.monthLength === 30 ? 'Tháng Đủ' : 'Tháng Thiếu'}
                </div>
              </div>
            </div>

            {/* Right: Can Chi & Solar Term */}
            <div className="flex flex-col justify-center space-y-1 border-t border-[var(--hairline)] pt-3 text-xs sm:border-t-0 sm:pl-4 sm:pt-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-3)]">Ngày</span>
                <span className="font-semibold text-[var(--ink)]">
                  {dayInfo.dayCanChi.label} · {dayInfo.dayNapAm.name}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--ink-3)]">Tháng / Năm</span>
                <span className="font-semibold text-[var(--ink)]">
                  {dayInfo.monthCanChi.label} · {dayInfo.yearCanChi.label}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-[var(--ink-3)]">
                  <Wind className="h-3 w-3" />
                  Tiết khí
                </span>
                <span className="font-semibold text-[var(--ink)]">
                  {dayInfo.solarTerm.name}
                  {dayInfo.isSolarTermTransition && (
                    <span className="ml-1.5 text-[var(--gold)]">(Chuyển tiết)</span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Live Current Vietnamese Hour Indicator (Only shown when viewing Today) */}
          {liveHour && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--surface)] px-3.5 py-2 text-xs ring-1 ring-[var(--hairline)]">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span
                    className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                      liveHour.isHoangDao ? 'bg-[var(--jade)]' : 'bg-[var(--gold)]'
                    }`}
                  />
                  <span
                    className={`relative inline-flex h-2 w-2 rounded-full ${
                      liveHour.isHoangDao ? 'bg-[var(--jade)]' : 'bg-[var(--gold)]'
                    }`}
                  />
                </span>
                <Clock className="h-3.5 w-3.5 text-[var(--ink-3)]" />
                <span className="font-semibold text-[var(--ink)]">
                  Hiện tại: {liveHour.name} ({liveHour.canChi})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="tabular-nums text-[var(--ink-2)]">{liveHour.range}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    liveHour.isHoangDao
                      ? 'bg-[var(--jade-soft)] text-[var(--jade)]'
                      : 'bg-[var(--surface-muted)] text-[var(--ink-2)]'
                  }`}
                >
                  {liveHour.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
                </span>
              </div>
            </div>
          )}

          {/* Poetic Vietnamese Proverb Footer */}
          <div className="mt-5 text-center">
            <div className="mx-auto mb-2.5 flex items-center justify-center gap-2 text-[10px] text-[var(--gold)]/70">
              <span className="h-px w-10 bg-[var(--hairline)]" />
              <span>◇</span>
              <span className="h-px w-10 bg-[var(--hairline)]" />
            </div>
            <p className="mx-auto max-w-md font-serif text-[15px] italic leading-relaxed text-[var(--ink-2)]">
              “{dayInfo.proverb.text}”
            </p>
          </div>
        </div>
      </article>
    </div>
  );
};
