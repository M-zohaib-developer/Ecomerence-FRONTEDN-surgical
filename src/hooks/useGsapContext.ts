import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

/**
 * Creates a GSAP context scoped to the returned ref.
 * All GSAP animations created inside `setup` are automatically
 * reverted when the component unmounts — no manual cleanup needed.
 *
 * Usage:
 *   const ref = useGsapContext((ctx) => {
 *     ctx.add(() => {
 *       gsap.from('.my-element', { opacity: 0, y: 40 });
 *     });
 *   });
 *   return <div ref={ref}>...</div>;
 */
export function useGsapContext(
  setup: (ctx: gsap.Context) => void,
  deps: React.DependencyList = []
) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      setup(ctx);
    }, ref);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
