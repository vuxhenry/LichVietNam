import React from 'react';
import { formatShortLunarCell, type DayInfo, type SolarDate } from '../core/lunar/calendar';
import { THU_NGAN } from '../core/lunar/constants';

interface WeekStripProps {
  weekDays: DayInfo[];
  selectedDate: SolarDate;
  onSelectDate: (solar: SolarDate) => void;
}

export const WeekStrip: React.FC<WeekStripProps> = ({
  weekDays,
  selectedDate,
  onSelectDate,
}) => (
  <div className="ios-card grid grid-cols-7 gap-1 rounded-3xl p-2">
    {weekDays.map((wd) => {
      const isSelected =
        wd.solar.day === selectedDate.day &&
        wd.solar.month === selectedDate.month &&
        wd.solar.year === selectedDate.year;
      const isSun = wd.dayOfWeek === 0;
      const isSpecial = wd.lunar.day === 1 || wd.lunar.day === 15;

      return (
        <button
          key={wd.jd}
          type="button"
          onClick={() => onSelectDate(wd.solar)}
          className={`flex flex-col items-center rounded-2xl py-2 transition-all active:scale-95 ${
            isSelected
              ? 'bg-[var(--accent)] text-white shadow-sm'
              : wd.isToday
                ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'hover:bg-[var(--surface-muted)]'
          }`}
        >
          <span
            className={`text-[10px] font-semibold ${
              isSelected
                ? 'text-white/90'
                : isSun
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--ink-3)]'
            }`}
          >
            {THU_NGAN[wd.dayOfWeek]}
          </span>
          <span
            className={`mt-1 text-sm font-semibold tabular-nums leading-none ${
              isSelected
                ? 'text-white'
                : isSun
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--ink)]'
            }`}
          >
            {wd.solar.day}
          </span>
          <span
            className={`mt-1 text-[10px] tabular-nums leading-none ${
              isSelected
                ? 'text-white/90'
                : isSpecial
                  ? 'font-bold text-[var(--gold)]'
                  : 'font-medium text-[var(--ink-3)]'
            }`}
          >
            {formatShortLunarCell(wd.lunar)}
          </span>
        </button>
      );
    })}
  </div>
);
