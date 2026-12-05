import { useEffect } from 'react';

export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    document.body.classList.add('scroll-locked');
    return () => document.body.classList.remove('scroll-locked');
  }, [active]);
}
