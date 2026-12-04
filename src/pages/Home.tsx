import { useContent } from '@/lib/useContent';
import { useHomepageSections } from '@/lib/useHomepageSections';
import Hero           from '@/components/home/Hero';
import TrustedBy      from '@/components/home/TrustedBy';
import Categories     from '@/components/home/Categories';
import ProductCarousel from '@/components/home/ProductCarousel';
import WhyUs          from '@/components/home/WhyUs';
import Testimonials   from '@/components/home/Testimonials';
import Newsletter     from '@/components/home/Newsletter';
import type { HomepageSection } from '@/lib/useHomepageSections';

/* ─────────────────────────────────────────────────────────────
   Compact homepage — 7 sections only:
     1. Hero
     2. TrustedBy  (compact partner strip)
     3. Categories (specialty grid)
     4. Products   (single featured carousel, max 6)
     5. WhyUs      (replaces CraftStory + StatsBand + PromisesBar + Process)
     6. Testimonials
     7. Newsletter
   ───────────────────────────────────────────────────────────── */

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

  /* Pick the first usable product section — categories grid + featured products */
  const categorySection = sections.find(
    (s) => s.type === 'category_products' && s.config && JSON.parse(s.config).showCategoryGrid
  );

  /* Pick the first featured / collection section that has products */
  const productSection = sections.find(
    (s) =>
      (s.type === 'featured' || s.type === 'category_products' || s.type === 'collection') &&
      s.products.length > 0 &&
      !(s.config && JSON.parse(s.config).showCategoryGrid)
  );

  /* Determine view-all URL */
  const viewAllTo = productSection?.category
    ? `/shop?category=${encodeURIComponent(productSection.category.name)}`
    : productSection?.collection
    ? '/collections'
    : '/shop';

  return (
    <>
      {/* 1 ── Hero */}
      <Hero />

      {/* 2 ── Trusted-by strip */}
      <TrustedBy />

      {/* 3 ── Categories */}
      <Categories />

      {/* 4 ── Featured products (max 6) */}
      {productSection && productSection.products.length > 0 && (
        <ProductCarousel
          title={productSection.title || t('products', 'title', 'Featured Instruments')}
          eyebrow={
            productSection.filterBadge ||
            (productSection.filterFeatured ? 'Featured' : undefined) ||
            productSection.category?.name ||
            productSection.collection?.name
          }
          products={productSection.products.slice(0, 6)}
          viewAllTo={viewAllTo}
          dark={false}
        />
      )}

      {/* 5 ── Why SurgiPro (combined craft + stats + promises) */}
      <WhyUs />

      {/* 6 ── Testimonials */}
      <Testimonials />

      {/* 7 ── Newsletter */}
      <Newsletter />
    </>
  );
}
