import { useEffect, useState } from 'react';
import { api } from './api';
import type { Product } from './types';

interface ApiProduct {
  id: string;
  slug: string;
  name: string;
  category: string | null;
  collection: string | null;
  price: string | number;
  compareAtPrice: string | number | null;
  shortDescription: string;
  description: string;
  material: string;
  dimensions: string;
  finish: string;
  care: string;
  images: string[];
  badge: string | null;
  rating: string | number;
  reviewCount: number;
  featured: boolean;
  stock: number;
  sortOrder: number;
}

function mapProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category ?? '',
    collection: p.collection ?? null,
    price: Number(p.price),
    compare_at_price: p.compareAtPrice ? Number(p.compareAtPrice) : null,
    short_description: p.shortDescription ?? '',
    description: p.description ?? '',
    material: p.material ?? '',
    dimensions: p.dimensions ?? '',
    finish: p.finish ?? '',
    care: p.care ?? '',
    images: p.images ?? [],
    badge: p.badge,
    rating: Number(p.rating),
    review_count: p.reviewCount ?? 0,
    featured: p.featured,
    stock: p.stock,
    sort_order: p.sortOrder,
  };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    api.get<ApiProduct[]>('/products')
      .then((data) => {
        if (!alive) return;
        setProducts(data.map(mapProduct));
      })
      .catch(() => {
        if (alive) setError(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, []);

  return { products, loading, error };
}

export function useProduct(slug: string | undefined) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) { setLoading(false); return; }
    let alive = true;
    setLoading(true);
    api.get<ApiProduct>(`/products/${slug}`)
      .then((data) => {
        if (!alive) return;
        setProduct(mapProduct(data));
      })
      .catch(() => {
        if (alive) setProduct(null);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [slug]);

  return { product, loading };
}
