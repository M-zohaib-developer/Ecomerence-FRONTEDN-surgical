import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Product } from '@/lib/types';

export interface HomepageSection {
  id: string;
  sectionKey: string;
  title: string;
  type: 'hero' | 'banner' | 'category_products' | 'featured' | 'collection' | 'testimonials' | 'newsletter' | 'promises' | 'stats' | 'craft_story' | 'process' | 'trusted_by' | 'gallery' | 'custom';
  categoryId: string | null;
  collectionId: string | null;
  filterBadge: string | null;
  filterFeatured: boolean | null;
  maxProducts: number;
  enabled: boolean;
  sortOrder: number;
  config: string | null;
  category: { id: string; name: string; slug: string; image: string | null } | null;
  collection: { id: string; name: string; slug: string; image: string | null } | null;
  products: Product[];
}

function mapProduct(d: any): Product {
  return {
    id: d.id,
    slug: d.slug,
    name: d.name,
    category: d.category ?? '',
    collection: d.collection ?? null,
    price: Number(d.price),
    compare_at_price: d.compareAtPrice ? Number(d.compareAtPrice) : null,
    short_description: d.shortDescription ?? '',
    description: d.description ?? '',
    material: d.material ?? '',
    dimensions: d.dimensions ?? '',
    finish: d.finish ?? '',
    care: d.care ?? '',
    images: d.images ?? [],
    badge: d.badge,
    rating: Number(d.rating),
    review_count: d.reviewCount ?? 0,
    featured: d.featured,
    stock: d.stock,
    sort_order: d.sortOrder,
  };
}

export function useHomepageSections() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<any[]>('/homepage-sections')
      .then((data) => {
        setSections(
          data.map((s) => ({
            ...s,
            products: (s.products || []).map(mapProduct),
          }))
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return { sections, loading };
}
