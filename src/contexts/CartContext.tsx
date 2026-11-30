import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';
import type { CartLine, Product } from '@/lib/types';
import { useStoreSettings } from './StoreSettingsContext';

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
  loginModalOpen: boolean;
  closeLoginModal: () => void;
  onLoginSuccess: () => void;
  loginModalMessage: string;
}

const CartContext = createContext<CartContextValue | null>(null);

function mapLines(data: any[]): CartLine[] {
  return data
    .filter((d) => d.product)
    .map((d) => ({
      id: d.id,
      quantity: d.quantity,
      variant: d.variant,
      product: {
        id: d.product.id,
        slug: d.product.slug,
        name: d.product.name,
        category: d.product.category ?? '',
        collection: d.product.collection ?? null,
        price: Number(d.product.price),
        compare_at_price: d.product.compareAtPrice ? Number(d.product.compareAtPrice) : null,
        short_description: d.product.shortDescription ?? '',
        description: d.product.description ?? '',
        material: d.product.material ?? '',
        dimensions: d.product.dimensions ?? '',
        finish: d.product.finish ?? '',
        care: d.product.care ?? '',
        images: d.product.images ?? [],
        badge: d.product.badge,
        rating: Number(d.product.rating),
        review_count: d.product.reviewCount ?? 0,
        featured: d.product.featured,
        stock: d.product.stock,
        sort_order: d.product.sortOrder,
      },
    }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginModalMessage, setLoginModalMessage] = useState('');
  const { settings } = useStoreSettings();
  const loginRequired = settings.loginRequiredForCart;
  const pendingAdd = useRef<{ product: Product; variant: string | null; qty: number } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.get<any[]>('/cart');
      setLines(mapLines(data));
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const doAdd = useCallback(
    async (product: Product, variant: string | null = null, qty = 1) => {
      try {
        const data = await api.post<any[]>('/cart', {
          productId: product.id,
          variant,
          quantity: qty,
        });
        setLines(mapLines(data));
        setIsOpen(true);
      } catch {}
    },
    []
  );

  const addToCart = useCallback(
    async (product: Product, variant: string | null = null, qty = 1) => {
      const token = localStorage.getItem('auth-token');
      if (loginRequired && !token) {
        pendingAdd.current = { product, variant, qty };
        setLoginModalMessage('Please sign in to add items to your cart');
        setLoginModalOpen(true);
        return;
      }
      await doAdd(product, variant, qty);
    },
    [loginRequired, doAdd]
  );

  const onLoginSuccess = useCallback(() => {
    setLoginModalOpen(false);
    if (pendingAdd.current) {
      const { product, variant, qty } = pendingAdd.current;
      pendingAdd.current = null;
      doAdd(product, variant, qty);
    }
  }, [doAdd]);

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false);
    pendingAdd.current = null;
  }, []);

  const removeLine = useCallback(async (lineId: string) => {
    setLines((prev) => prev.filter((l) => l.id !== lineId));
    try {
      const data = await api.delete<any[]>(`/cart/${lineId}`);
      setLines(mapLines(data));
    } catch {}
  }, []);

  const updateQuantity = useCallback(
    async (lineId: string, qty: number) => {
      if (qty < 1) {
        setLines((prev) => prev.filter((l) => l.id !== lineId));
        try {
          const data = await api.delete<any[]>(`/cart/${lineId}`);
          setLines(mapLines(data));
        } catch {}
        return;
      }
      setLines((prev) => prev.map((l) => (l.id === lineId ? { ...l, quantity: qty } : l)));
      try {
        const data = await api.put<any[]>(`/cart/${lineId}`, { quantity: qty });
        setLines(mapLines(data));
      } catch {}
    },
    []
  );

  const clearCart = useCallback(async () => {
    setLines([]);
    try { await api.delete('/cart'); } catch {}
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
      loginModalOpen,
      closeLoginModal,
      onLoginSuccess,
      loginModalMessage,
    }),
    [lines, isOpen, loading, addToCart, updateQuantity, removeLine, clearCart, loginModalOpen, closeLoginModal, onLoginSuccess, loginModalMessage]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
