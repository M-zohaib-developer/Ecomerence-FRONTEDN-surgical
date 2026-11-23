import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

interface WishlistContextValue {
  productIds: Set<string>;
  has: (id: string) => boolean;
  toggle: (id: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [productIds, setProductIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    supabase
      .from('wishlist_items')
      .select('product_id')
      .then(({ data }) => {
        if (data) setProductIds(new Set(data.map((d) => d.product_id)));
      });
  }, []);

  const toggle = useCallback(
    async (id: string) => {
      const has = productIds.has(id);
      const next = new Set(productIds);
      if (has) {
        next.delete(id);
        await supabase.from('wishlist_items').delete().eq('product_id', id);
      } else {
        next.add(id);
        await supabase.from('wishlist_items').insert({ product_id: id });
      }
      setProductIds(next);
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
