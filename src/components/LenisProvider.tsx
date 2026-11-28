/**
 * LenisProvider
 *
 * Mounts at the top of the React tree (inside App).
 * Creates the Lenis instance once, wires it to GSAP's RAF loop,
 * and destroys it cleanly on unmount.
 *
 * No context value is exposed — components that need the instance
 * call getLenis() from @/lib/lenis directly.
 */
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { createLenis, destroyLenis } from '@/lib/lenis';

export default function LenisProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    createLenis();
    return () => {
      destroyLenis();
    };
  }, []);

  return <>{children}</>;
}
