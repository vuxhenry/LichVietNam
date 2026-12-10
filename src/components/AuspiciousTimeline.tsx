import React, { useState } from 'react';
import { type AuspiciousHour } from '../core/lunar/calendar';
import { useCurrentChiIndex } from '../hooks/useCurrentHour';

interface AuspiciousTimelineProps {
  allHours: AuspiciousHour[];
  isToday: boolean;
}

export const AuspiciousTimeline: React.FC<AuspiciousTimelineProps> = ({ allHours, isToday }) => {
  const liveChi = useCurrentChiIndex();
  const currentChi = isToday ? liveChi : -1;
  const [focusedChi, setFocusedChi] = useState<number>(() => {
    if (isToday && currentChi >= 0) return currentChi;
    const firstGood = allHours.find((h) => h.isHoangDao);
    return firstGood ? firstGood.chiIndex : 0;
  });

  const activeHour = allHours[focusedChi] ?? allHours[0];

  return (
    <div className="space-y-3.5">
      {/* Segmented 12-chi visual timeline (6x2 on narrow widths, 12x1 on wider screens) */}
      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-12 sm:gap-1">
        {allHours.map((h) => {
          const isSelected = h.chiIndex === focusedChi;
          const isNow = h.chiIndex === currentChi;
          const shortName = h.name.replace('Giờ ', '');

          return (
            <button
              key={h.chiIndex}
              type="button"
              onClick={() => setFocusedChi(h.chiIndex)}
              title={`${h.name} (${h.range}) — ${h.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}`}
              className="group flex flex-col items-center gap-1.5 py-1 focus:outline-none"
            >
              <div
                className={`h-7 w-full rounded-lg transition-all duration-200 ${
                  h.isHoangDao
                    ? isSelected
                      ? 'bg-[#1b7a54] shadow-sm ring-2 ring-[#1b7a54]/30 dark:bg-emerald-400 dark:ring-emerald-400/30'
                      : 'bg-[#1b7a54]/22 group-hover:bg-[#1b7a54]/40 dark:bg-emerald-400/25 dark:group-hover:bg-emerald-400/45'
                    : isSelected
                      ? 'bg-stone-500 ring-2 ring-stone-500/25 dark:bg-stone-400'
                      : 'bg-black/[0.06] group-hover:bg-black/[0.12] dark:bg-white/[0.07] dark:group-hover:bg-white/[0.14]'
                }`}
              />
              <span
                className={`text-[10px] leading-none transition ${
                  isSelected
                    ? 'font-semibold text-[var(--ink)]'
                    : 'font-normal text-[var(--ink-3)] group-hover:text-[var(--ink-2)]'
                }`}
              >
                {shortName}
              </span>
              {isNow && (
                <span className="h-1 w-1 rounded-full bg-[var(--accent)]" title="Giờ hiện tại" />
              )}
            </button>
          );
        })}
      </div>

      {/* Focused Hour Inspector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--surface-muted)] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              activeHour.isHoangDao ? 'bg-[var(--jade)]' : 'bg-[var(--ink-3)]'
            }`}
          />
          <span className="font-semibold text-[var(--ink)]">{activeHour.name}</span>
          <span className="text-[var(--ink-2)]">({activeHour.canChi})</span>
          {activeHour.chiIndex === currentChi && (
            <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
              Hiện tại
            </span>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <span className="tabular-nums text-[var(--ink-2)]">{activeHour.range}</span>
          <span
            className={`font-semibold ${
              activeHour.isHoangDao ? 'text-[var(--jade)]' : 'text-[var(--ink-3)]'
            }`}
          >
            {activeHour.isHoangDao ? 'Hoàng Đạo' : 'Hắc Đạo'}
          </span>
        </div>
      </div>
    </div>
  );
};
