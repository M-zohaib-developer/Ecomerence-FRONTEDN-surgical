import { useEffect, useState } from 'react';

/**
 * Returns true when the user has requested reduced motion.
 * Use this to gate ALL GSAP timelines and Framer Motion variants:
 *
 *   const reduced = useReducedMotion();
 *   if (!reduced) gsap.from(el, { y: 60, opacity: 0 });
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}
