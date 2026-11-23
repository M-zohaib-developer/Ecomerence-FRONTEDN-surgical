import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { Product } from './types';

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    supabase
      .from('products')
      .select('*')
      .order('sort_order')
      .then(({ data, error: err }) => {
        if (!alive) return;
        if (err || !data) setError(true);
        else setProducts(data as Product[]);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  return { products, loading, error };
}

export function useProduct(slug: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    supabase
      .from('products')
      .select('*')
      .eq('slug', slug ?? '')
      .maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        setProduct((data as Product) ?? null);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [slug]);

  return { product, loading };
}
