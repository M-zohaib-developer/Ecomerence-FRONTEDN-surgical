/**
 * LenisProvider
 *
 * Mounts at the top of the React tree (inside App).
 * Creates the Lenis instance for storefront pages and destroys it
 * on admin routes — the admin panel uses native overflow scrolling.
 */
import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { createLenis, destroyLenis, getLenis } from '@/lib/lenis';

export default function LenisProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) {
      if (getLenis()) destroyLenis();
      document.documentElement.classList.remove('lenis', 'lenis-smooth');
      return;
    }

    if (!getLenis()) createLenis();

    return () => {
      destroyLenis();
    };
  }, [isAdmin]);

  return <>{children}</>;
}
