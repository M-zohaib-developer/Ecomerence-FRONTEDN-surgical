import { useProducts } from '@/lib/useProducts';
import { useContent } from '@/lib/useContent';
import Hero from '@/components/home/Hero';
import TrustedBy from '@/components/home/TrustedBy';
import Categories from '@/components/home/Categories';
import ProductSection from '@/components/home/ProductSection';
import CraftStory from '@/components/home/CraftStory';
import StatsBand from '@/components/home/StatsBand';
import Process from '@/components/home/Process';
import Testimonials from '@/components/home/Testimonials';
import LifestyleGallery from '@/components/home/LifestyleGallery';
import Newsletter from '@/components/home/Newsletter';
import Reveal from '@/components/Reveal';
import { Truck, ShieldCheck, RotateCcw, Award } from 'lucide-react';

export default function Home() {
  const { t } = useContent('home');
  const { products } = useProducts();

  const PROMISES = [
    { Icon: Truck,       title: t('promises', 'promise1_title', 'Free Worldwide Shipping'), text: t('promises', 'promise1_text', 'On all orders over $500. Express delivery for urgent surgical needs.') },
    { Icon: ShieldCheck, title: t('promises', 'promise2_title', 'ISO 13485 Certified'),      text: t('promises', 'promise2_text', 'Every instrument meets the medical device quality standard.') },
    { Icon: RotateCcw,   title: t('promises', 'promise3_title', '25-Year Warranty'),         text: t('promises', 'promise3_text', 'Manufacturing defects covered for a quarter-century.') },
    { Icon: Award,       title: t('promises', 'promise4_title', 'CE & FDA Registered'),      text: t('promises', 'promise4_text', 'Fully compliant for use in the EU, US, and 40+ markets.') },
  ];

  const bestsellers = products.filter((p) => p.badge === 'Bestseller');
  const featured    = products.filter((p) => p.featured);
  const newIn       = products.filter((p) => p.badge === 'New');

  const bestsellersDisplay = bestsellers.length >= 4
    ? bestsellers.slice(0, 4)
    : [
        ...bestsellers,
        ...featured.filter((p) => !bestsellers.find((b) => b.id === p.id)),
      ].slice(0, 4);

  const newInDisplay = newIn.length >= 4
    ? newIn.slice(0, 4)
    : [
        ...newIn,
        ...featured.filter((p) => !newIn.find((n) => n.id === p.id)),
        ...bestsellers.filter((p) => !newIn.find((n) => n.id === p.id)),
      ].slice(0, 4);

  return (
    <>
      <Hero />

      <TrustedBy />

      <Categories />

      <ProductSection
        eyebrow={t('bestsellers', 'eyebrow', 'Most Trusted')}
        title={t('bestsellers', 'title', 'Bestselling instruments')}
        subtitle={t('bestsellers', 'subtitle', 'The instruments our customers return to, procedure after procedure.')}
        products={bestsellersDisplay}
      />

      <CraftStory />

      <StatsBand />

      <ProductSection
        eyebrow={t('featured', 'eyebrow', 'Signature')}
        title={t('featured', 'title', 'The featured collection')}
        subtitle={t('featured', 'subtitle', 'Hand-selected from our catalogue — tested by chief surgeons worldwide.')}
        products={featured}
        dark
      />

      <Process />

      {newInDisplay.length > 0 && (
        <ProductSection
          eyebrow={t('newArrivals', 'eyebrow', 'Fresh From the Bench')}
          title={t('newArrivals', 'title', 'New this season')}
          subtitle={t('newArrivals', 'subtitle', 'Latest additions to our precision surgical catalogue.')}
          products={newInDisplay}
        />
      )}

      <Testimonials />

      <LifestyleGallery />

      {/* ─── Promises bar ─── */}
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

      <Newsletter />
    </>
  );
}
