import { useRef } from 'react';

export type FlipDirection = 'none' | 'next' | 'prev';

/**
 * Synchronously tracks whether a numeric timeline key (Julian Day or Month index)
 * moved forward or backward so frame 0 of a 3D flip animates in the exact direction.
 */
export function useFlipDirection(currentKey: number): FlipDirection {
  const stateRef = useRef<{ key: number; dir: FlipDirection }>({
    key: currentKey,
    dir: 'none',
  });

  if (currentKey !== stateRef.current.key) {
    stateRef.current = {
      key: currentKey,
      dir: currentKey > stateRef.current.key ? 'next' : 'prev',
    };
  }

  return stateRef.current.dir;
}
