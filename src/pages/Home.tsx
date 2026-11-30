import { useContent } from '@/lib/useContent';
import { useHomepageSections } from '@/lib/useHomepageSections';
import Hero from '@/components/home/Hero';
import TrustedBy from '@/components/home/TrustedBy';
import Categories from '@/components/home/Categories';
import ProductCarousel from '@/components/home/ProductCarousel';
import CraftStory from '@/components/home/CraftStory';
import StatsBand from '@/components/home/StatsBand';
import Process from '@/components/home/Process';
import Testimonials from '@/components/home/Testimonials';
import LifestyleGallery from '@/components/home/LifestyleGallery';
import ImageScroller from '@/components/home/ImageScroller';
import Newsletter from '@/components/home/Newsletter';
import Reveal from '@/components/Reveal';
import { Truck, ShieldCheck, RotateCcw, Award } from 'lucide-react';
import type { HomepageSection } from '@/lib/useHomepageSections';

function PromisesBar({ t }: { t: (s: string, k: string, f: string) => string }) {
  const PROMISES = [
    { Icon: Truck,       title: t('promises', 'promise1_title', 'Free Worldwide Shipping'), text: t('promises', 'promise1_text', 'On all orders over $500. Express delivery for urgent surgical needs.') },
    { Icon: ShieldCheck, title: t('promises', 'promise2_title', 'ISO 13485 Certified'),      text: t('promises', 'promise2_text', 'Every instrument meets the medical device quality standard.') },
    { Icon: RotateCcw,   title: t('promises', 'promise3_title', '25-Year Warranty'),         text: t('promises', 'promise3_text', 'Manufacturing defects covered for a quarter-century.') },
    { Icon: Award,       title: t('promises', 'promise4_title', 'CE & FDA Registered'),      text: t('promises', 'promise4_text', 'Fully compliant for use in the EU, US, and 40+ markets.') },
  ];

  return (
    <section className="bg-surface py-16 lg:py-20 border-t border-line">
      <div className="container-editorial grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {PROMISES.map(({ Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 90}>
            <div className="flex flex-col items-start">
              <span className="grid h-12 w-12 place-items-center rounded-md bg-surface-alt">
                <Icon className="h-5 w-5 text-accent" />
              </span>
              <h3 className="mt-5 font-display text-[19px] font-medium text-ink leading-tight">{title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function renderSection(section: HomepageSection, t: (s: string, k: string, f: string) => string, index: number) {
  const dark = index % 6 === 4;

  switch (section.type) {
    case 'hero':
      return <Hero key={section.id} />;

    case 'trusted_by':
      return <TrustedBy key={section.id} />;

    case 'category_products': {
      const cfg = section.config ? JSON.parse(section.config) : {};
      if (cfg.showCategoryGrid) return <Categories key={section.id} />;
      if (section.products.length === 0) return null;
      const viewAllTo = section.category
        ? `/shop?category=${encodeURIComponent(section.category.name)}`
        : '/shop';
      return (
        <ProductCarousel
          key={section.id}
          title={section.title}
          eyebrow={section.category?.name}
          products={section.products}
          viewAllTo={viewAllTo}
          dark={dark}
        />
      );
    }

    case 'featured':
      if (section.products.length === 0) return null;
      return (
        <ProductCarousel
          key={section.id}
          title={section.title}
          eyebrow={section.filterBadge || (section.filterFeatured ? 'Featured' : undefined)}
          products={section.products}
          viewAllTo="/shop"
          dark={dark}
        />
      );

    case 'collection':
      if (section.products.length === 0) return null;
      return (
        <ProductCarousel
          key={section.id}
          title={section.title}
          eyebrow={section.collection?.name}
          products={section.products}
          viewAllTo="/collections"
          dark={dark}
        />
      );

    case 'craft_story':
      return <CraftStory key={section.id} />;

    case 'stats':
      return <StatsBand key={section.id} />;

    case 'process':
      return <Process key={section.id} />;

    case 'testimonials':
      return <Testimonials key={section.id} />;

    case 'gallery':
      return <LifestyleGallery key={section.id} />;

    case 'image_scroller':
      return <ImageScroller key={section.id} />;

    case 'promises':
      return <PromisesBar key={section.id} t={t} />;

    case 'newsletter':
      return <Newsletter key={section.id} />;

    default:
      return null;
  }
}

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

  return (
    <>
      {sections.map((section, i) => renderSection(section, t, i))}
    </>
  );
}
