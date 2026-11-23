import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import type { CartLine, Product } from '@/lib/types';

interface CartContextValue {
  lines: CartLine[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  loading: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, variant?: string | null, qty?: number) => Promise<void>;
  updateQuantity: (lineId: string, qty: number) => Promise<void>;
  removeLine: (lineId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

async function ensureCart(): Promise<string> {
  const { data: existing } = await supabase.from('carts').select('id').maybeSingle();
  if (existing) return existing.id;
  const { data: created, error } = await supabase.from('carts').insert({}).select('id').single();
  if (error) throw error;
  return created.id;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cart_items')
      .select('id, quantity, variant, product:products(*)')
      .order('created_at');
    if (!error && data) {
      setLines(
        data
          .filter((d) => d.product)
          .map((d) => ({ id: d.id, quantity: d.quantity, variant: d.variant, product: d.product as unknown as Product }))
      );
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    ensureCart()
      .then(load)
      .catch(() => setLoading(false));
  }, [load]);

  const addToCart = useCallback(
    async (product: Product, variant: string | null = null, qty = 1) => {
      const cartId = await ensureCart();
      const { data: existing } = await supabase
        .from('cart_items')
        .select('id, quantity')
        .eq('product_id', product.id)
        .eq('variant', variant ?? '')
        .maybeSingle();
      if (existing) {
        await supabase.from('cart_items').update({ quantity: existing.quantity + qty }).eq('id', existing.id);
      } else {
        await supabase.from('cart_items').insert({ cart_id: cartId, product_id: product.id, quantity: qty, variant });
      }
      await load();
      setIsOpen(true);
    },
    [load]
  );

  const updateQuantity = useCallback(
    async (lineId: string, qty: number) => {
      if (qty < 1) return removeLine(lineId);
      setLines((prev) => prev.map((l) => (l.id === lineId ? { ...l, quantity: qty } : l)));
      await supabase.from('cart_items').update({ quantity: qty }).eq('id', lineId);
    },
    []
  );

  const removeLine = useCallback(async (lineId: string) => {
    setLines((prev) => prev.filter((l) => l.id !== lineId));
    await supabase.from('cart_items').delete().eq('id', lineId);
  }, []);

  const clearCart = useCallback(async () => {
    setLines([]);
    await supabase.from('cart_items').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.quantity * l.product.price, 0),
      isOpen,
      loading,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addToCart,
      updateQuantity,
      removeLine,
      clearCart,
    }),
    [lines, isOpen, loading, addToCart, updateQuantity, removeLine, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
