import { useEffect, useState } from 'react';

function computeCurrentChi(): number {
  const hour = new Date().getHours();
  return Math.floor(((hour + 1) % 24) / 2);
}

/**
 * Live Vietnamese 2-hour Chi slot (0 = Tý 23:00-01:00 .. 11 = Hợi 21:00-23:00).
 * Updates every minute when mounted.
 */
export function useCurrentChiIndex(): number {
  const [chi, setChi] = useState<number>(computeCurrentChi);

  useEffect(() => {
    const id = window.setInterval(() => {
      setChi(computeCurrentChi());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return chi;
}
