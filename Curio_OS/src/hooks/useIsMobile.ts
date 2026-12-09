import { useState, useEffect } from 'react';

function evaluateIsMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const isNarrow = window.matchMedia('(max-width: 767px)').matches;
  const isLandscapePhone = window.matchMedia('(pointer: coarse) and (max-height: 500px)').matches;
  return isNarrow || isLandscapePhone;
}

/**
 * Synchronously detects mobile phone viewports on first render to avoid
 * flashing the desktop UI, and updates on resize or orientation change.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState<boolean>(evaluateIsMobile);

  useEffect(() => {
    const narrowQuery = window.matchMedia('(max-width: 767px)');
    const landscapeQuery = window.matchMedia('(pointer: coarse) and (max-height: 500px)');

    const update = () => setIsMobile(evaluateIsMobile());

    narrowQuery.addEventListener('change', update);
    landscapeQuery.addEventListener('change', update);
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);

    return () => {
      narrowQuery.removeEventListener('change', update);
      landscapeQuery.removeEventListener('change', update);
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return isMobile;
}
