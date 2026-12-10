import React from 'react';
import { getMonthlyTheme } from '../core/themes/monthlyThemes';
import { useApp } from '../context/AppContext';

/**
 * Full-bleed atmospheric monthly Vietnamese watercolor backdrop.
 * Smoothly cross-fades as the user switches months across Lịch Ngày & Lịch Tháng.
 */
export const MonthlyBackdrop: React.FC = () => {
  const { settings, displayMonth } = useApp();

  if (!settings.showMonthlyArt) return null;

  const theme = getMonthlyTheme(displayMonth);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Active Month Artwork */}
      <img
        key={theme.month}
        src={theme.imageUrl}
        alt=""
        className="h-full w-full object-cover object-center opacity-70 transition-opacity duration-700 ease-out dark:opacity-22 dark:brightness-75 dark:saturate-125"
      />

      {/* Soft Editorial Readability Veil (keeps edges vivid, center calm & crystal-clear) */}
      <div
        className="absolute inset-0 dark:hidden"
        style={{
          background: `radial-gradient(ellipse 85% 75% at 50% 45%, rgba(245, 244, 240, 0.56) 0%, rgba(245, 244, 240, 0.34) 65%, rgba(245, 244, 240, 0.48) 100%)`,
        }}
      />
      <div
        className="absolute inset-0 hidden dark:block"
        style={{
          background: `radial-gradient(ellipse 85% 75% at 50% 45%, rgba(11, 11, 13, 0.72) 0%, rgba(11, 11, 13, 0.55) 65%, rgba(11, 11, 13, 0.82) 100%)`,
        }}
      />
    </div>
  );
};
