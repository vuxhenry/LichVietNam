import React from 'react';

interface MoonPhaseIconProps {
  lunarDay: number;
  monthLength?: 29 | 30;
  size?: number;
  className?: string;
}

export function getMoonPhaseLabel(lunarDay: number, monthLength: 29 | 30 = 30): string {
  if (lunarDay === 1 || lunarDay === monthLength) return 'Trăng Sóc';
  if (lunarDay <= 6) return 'Trăng lưỡi liềm đầu tháng';
  if (lunarDay <= 9) return 'Trăng Thượng Huyền';
  if (lunarDay <= 13) return 'Trăng khuyết đầu tháng';
  if (lunarDay <= 16) return 'Trăng Rằm';
  if (lunarDay <= 21) return 'Trăng khuyết cuối tháng';
  if (lunarDay <= 24) return 'Trăng Hạ Huyền';
  return 'Trăng lưỡi liềm cuối tháng';
}

/**
 * Minimalist astronomical moon phase SVG based on Vietnamese lunar day (1..30).
 */
export const MoonPhaseIcon: React.FC<MoonPhaseIconProps> = ({
  lunarDay,
  monthLength = 30,
  size = 36,
  className = '',
}) => {
  // Phase p in [0, 1): 0 = new moon (day 1), 0.5 = full moon (day 15/16)
  const p = ((lunarDay - 1) / monthLength) % 1;
  const r = 14;
  const cx = 18;
  const cy = 18;

  // Compute terminator ellipse rx and sweep directions
  const cosPhase = Math.cos(p * 2 * Math.PI); // 1 at new, 0 at quarter, -1 at full
  const rx = Math.abs(cosPhase) * r;

  // Illuminated limb side: waxing (0..0.5) lights right half; waning (0.5..1) lights left half
  const isWaxing = p < 0.5;
  const isNew = p < 0.03 || p > 0.97;
  const isFull = Math.abs(p - 0.5) < 0.04;

  // Build SVG path for illuminated portion
  let litPath = '';
  if (!isNew && !isFull) {
    if (isWaxing) {
      // Right semicircle from top (cx, cy-r) to bottom (cx, cy+r)
      const outerSweep = 1;
      // Terminator from bottom back to top
      // If p < 0.25 (crescent), terminator curves right (sweep 0); if p > 0.25 (gibbous), curves left (sweep 1)
      const innerSweep = p < 0.25 ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;
    } else {
      // Left semicircle from top to bottom
      const outerSweep = 0;
      // If p < 0.75 (waning gibbous), curves right (sweep 0); if p > 0.75 (waning crescent), curves left (sweep 1)
      const innerSweep = p < 0.75 ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 ${outerSweep} ${cx} ${cy + r} A ${rx} ${r} 0 0 ${innerSweep} ${cx} ${cy - r} Z`;
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-label={getMoonPhaseLabel(lunarDay, monthLength)}
      className={className}
    >
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5C451" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#F5C451" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="moonLit" x1="20%" y1="10%" x2="80%" y2="90%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="60%" stopColor="#E5A93C" />
          <stop offset="100%" stopColor="#C2811E" />
        </linearGradient>
      </defs>

      {/* Soft ambient aura near full moon */}
      {Math.abs(p - 0.5) < 0.14 && <circle cx={cx} cy={cy} r={18} fill="url(#moonGlow)" />}

      {/* Dark side of moon */}
      <circle
        cx={cx}
        cy={cy}
        r={r}
        className="fill-stone-900/10 stroke-stone-900/15 dark:fill-white/10 dark:stroke-white/15"
        strokeWidth="1"
      />

      {/* Illuminated side */}
      {isFull && <circle cx={cx} cy={cy} r={r} fill="url(#moonLit)" />}
      {!isNew && !isFull && <path d={litPath} fill="url(#moonLit)" />}
    </svg>
  );
};
