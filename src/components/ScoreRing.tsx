import React from 'react';

interface ScoreRingProps {
  score: number; // 0..100
  rating: string;
  size?: number;
}

export const ScoreRing: React.FC<ScoreRingProps> = ({ score, rating, size = 58 }) => {
  const stroke = 4.5;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, score));
  const dashOffset = circumference * (1 - clamped / 100);

  const color =
    clamped >= 82
      ? 'var(--jade)'
      : clamped >= 68
        ? 'var(--gold)'
        : 'var(--ink-3)';

  return (
    <div
      className="relative flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={`Điểm ngày tốt ${clamped}/100 — ${rating}`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-black/[0.07] dark:text-white/[0.09]"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-all duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-[15px] font-bold tabular-nums leading-none text-[var(--ink)]">
          {clamped}
        </span>
        <span
          className="mt-0.5 text-[8.5px] font-semibold uppercase tracking-wide leading-none"
          style={{ color }}
        >
          {rating}
        </span>
      </div>
    </div>
  );
};
