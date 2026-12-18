import { Fragment, type ReactNode } from 'react';
import { useContent } from '@/lib/useContent';
import { useHomepageSections } from '@/lib/useHomepageSections';
import Hero                from '@/components/home/Hero';
import TrustedBy           from '@/components/home/TrustedBy';
import Categories          from '@/components/home/Categories';
import ProductCarousel     from '@/components/home/ProductCarousel';
import FeaturedCollections         from '@/components/home/FeaturedCollections';
import { parseFeaturedConfig, FEATURED_KEY } from '@/lib/featuredCollections';
import WhyUs               from '@/components/home/WhyUs';
import Testimonials        from '@/components/home/Testimonials';
import Newsletter          from '@/components/home/Newsletter';
import type { HomepageSection } from '@/lib/useHomepageSections';
import { soldOutLast } from '@/lib/stock';

/* ─────────────────────────────────────────────────────────────
   Homepage — the order and visibility come from Admin → Homepage Layout
   (homepage_sections: sortOrder + enabled). Rows of these types render:

     hero                              → Hero
     trusted_by                        → Trusted Globally
     category_products + showCategoryGrid → Shop by Specialty
     first product section             → Bestselling Instruments (max 6)
     custom 'featured_collections'     → Featured Surgical Collections
     craft_story                       → Our Quality
     testimonials                      → Surgeon Testimonials
     newsletter                        → Newsletter / CTA

   Other product rows (Scissors, Retractors, …) and legacy blocks
   (stats, process, gallery, promises) are not rendered, as before.
   If the layout can't be loaded, the default order below is used.
   ───────────────────────────────────────────────────────────── */

function parseConfig(s: HomepageSection): Record<string, unknown> {
  if (!s.config) return {};
  try { return JSON.parse(s.config) ?? {}; } catch { return {}; }
}

/* Website Content header (eyebrow + subtitle) for each product row.
   The carousel title itself is edited in Homepage Layout (row title). */
const PRODUCT_HEADER_CONTENT: Record<string, string> = {
  bestsellers: 'bestsellers',
  featured_collection: 'featured',
  new_arrivals: 'newArrivals',
};

const isProductSection = (s: HomepageSection) =>
  (s.type === 'featured' || s.type === 'category_products' || s.type === 'collection') &&
  s.products.length > 0 &&
  !parseConfig(s).showCategoryGrid;

export default function Home() {
  const { t } = useContent('home');
  const { sections, loading } = useHomepageSections();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  /* Only the first product section is shown (the Bestselling carousel). */
  const productSection = sections.find(isProductSection);

  const renderProducts = (s: HomepageSection) => {
    const viewAllTo = s.category
      ? `/shop?category=${encodeURIComponent(s.category.slug || s.category.name)}`
      : s.collection ? `/shop?collection=${encodeURIComponent(s.collection.slug || s.collection.name)}` : '/shop';
    const header = PRODUCT_HEADER_CONTENT[s.sectionKey];
    return (
      <ProductCarousel
        title={s.title || t('products', 'title', 'Featured Instruments')}
        subtitle={header ? t(header, 'subtitle', '') || undefined : undefined}
        eyebrow={
          (header ? t(header, 'eyebrow', '') : '') ||
          s.filterBadge ||
          (s.filterFeatured ? 'Featured' : undefined) ||
          s.category?.name ||
          s.collection?.name
        }
        products={soldOutLast(s.products).slice(0, 12)}
        viewAllTo={viewAllTo}
        dark={false}
      />
    );
  };

  /* Map one admin row to its component (null = not rendered on the homepage). */
  const render = (s: HomepageSection): ReactNode => {
    switch (s.type) {
      case 'hero':         return <Hero />;
      case 'trusted_by':   return <TrustedBy />;
      case 'craft_story':  return <WhyUs />;
      case 'testimonials': return <Testimonials />;
      case 'newsletter':   return <Newsletter />;
      case 'custom':
        return s.sectionKey === FEATURED_KEY
          ? <FeaturedCollections config={parseFeaturedConfig(s.config)} />
          : null;
      case 'category_products':
        if (parseConfig(s).showCategoryGrid) return <Categories />;
        return s === productSection ? renderProducts(s) : null;
      case 'featured':
      case 'collection':
        return s === productSection ? renderProducts(s) : null;
      default:
        return null;
    }
  };

  /* Layout unavailable (API down / no rows) — fall back to the default order. */
  if (sections.length === 0) {
    return (
      <>
        <Hero />
        <TrustedBy />
        <Categories />
        <WhyUs />
        <Testimonials />
        <Newsletter />
      </>
    );
  }

  /* The public API returns enabled rows only, already sorted by sortOrder.
     Each component is rendered once, at its first row. */
  const seen = new Set<string>();
  return (
    <>
      {sections.map((s) => {
        const node = render(s);
        if (!node) return null;
        const slot = s.type === 'custom' ? s.sectionKey
          : s.type === 'category_products' && parseConfig(s).showCategoryGrid ? 'categories'
          : s === productSection ? 'products'
          : s.type;
        if (seen.has(slot)) return null;
        seen.add(slot);
        return <Fragment key={s.id}>{node}</Fragment>;
      })}
    </>
  );
}
