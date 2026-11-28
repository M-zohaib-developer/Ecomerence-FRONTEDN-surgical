import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';

interface WishlistContextValue {
  productIds: Set<string>;
  has: (id: string) => boolean;
  toggle: (id: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [productIds, setProductIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    api.get<string[]>('/wishlist')
      .then((ids) => setProductIds(new Set(ids)))
      .catch(() => {});
  }, []);

  const toggle = useCallback(
    async (id: string) => {
      const has = productIds.has(id);
      const next = new Set(productIds);
      if (has) {
        next.delete(id);
        setProductIds(next);
        try { await api.delete(`/wishlist/${id}`); } catch {}
      } else {
        next.add(id);
        setProductIds(next);
        try { await api.post('/wishlist', { productId: id }); } catch {}
      }
    },
    [productIds]
  );

  const value = useMemo(
    () => ({
      productIds,
      has: (id: string) => productIds.has(id),
      toggle,
    }),
    [productIds, toggle]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
}
