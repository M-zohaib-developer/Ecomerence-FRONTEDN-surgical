import { useEffect } from 'react';
import { getLenis } from '@/lib/lenis';
import type Lenis from 'lenis';

/**
 * Returns the global Lenis instance so components can call
 * lenis?.scrollTo(target) without needing a context.
 */
export function useLenis(): Lenis | null {
  return getLenis();
}

/**
 * Convenience hook: runs `callback` on every Lenis scroll event.
 * Automatically removes the listener on unmount.
 */
export function useOnScroll(callback: (e: { scroll: number; limit: number; velocity: number; direction: number; progress: number }) => void) {
  useEffect(() => {
    const lenis = getLenis();
    if (!lenis) return;
    lenis.on('scroll', callback);
    return () => {
      lenis.off('scroll', callback);
    };
  }, [callback]);
}
