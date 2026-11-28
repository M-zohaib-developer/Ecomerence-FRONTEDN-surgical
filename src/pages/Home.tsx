import { useProducts } from '@/lib/useProducts';
import { useContent } from '@/lib/useContent';
import Hero from '@/components/home/Hero';
import Categories from '@/components/home/Categories';
import ProductSection from '@/components/home/ProductSection';
import CraftStory from '@/components/home/CraftStory';
import Process from '@/components/home/Process';
import Testimonials from '@/components/home/Testimonials';
import LifestyleGallery from '@/components/home/LifestyleGallery';
import Newsletter from '@/components/home/Newsletter';
import Reveal from '@/components/Reveal';
import { Truck, ShieldCheck, RotateCcw, Leaf } from 'lucide-react';

const PROMISE_ICONS = [Truck, ShieldCheck, RotateCcw, Leaf];

export default function Home() {
  const { t } = useContent('home');
  const { products } = useProducts();

  const PROMISES = [
    { Icon: Truck,       title: t('promises', 'promise1_title', 'Free Shipping'),       text: t('promises', 'promise1_text', 'On all orders over $100. Express delivery for urgent needs.') },
    { Icon: ShieldCheck, title: t('promises', 'promise2_title', 'Lifetime Warranty'),  text: t('promises', 'promise2_text', 'Manufacturing defects covered for life. Free sharpening included.') },
    { Icon: RotateCcw,   title: t('promises', 'promise3_title', '30-Day Returns'),     text: t('promises', 'promise3_text', 'Not satisfied? Return within 30 days for a full refund.') },
    { Icon: Leaf,        title: t('promises', 'promise4_title', 'CE & ISO Certified'), text: t('promises', 'promise4_text', 'All instruments meet CE marking and ISO 13485 quality standards.') },
  ];

  const bestsellers = products.filter((p) => p.badge === 'Bestseller');
  const featured    = products.filter((p) => p.featured);
  const newIn       = products.filter((p) => p.badge === 'New');

  // Pad bestsellers to 4 using featured products not already in the list
  const bestsellersDisplay = bestsellers.length >= 4
    ? bestsellers.slice(0, 4)
    : [
        ...bestsellers,
        ...featured.filter((p) => !bestsellers.find((b) => b.id === p.id)),
      ].slice(0, 4);

  // Pad "New this season" to 4 using featured → then bestsellers as fallback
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
      <Categories />
      <ProductSection
        eyebrow="Most Loved"
        title="Bestselling instruments"
        products={bestsellersDisplay}
      />
      <CraftStory />
      <ProductSection
        eyebrow="Featured"
        title="The featured collection"
        products={featured}
        dark
      />
      <Process />
      {newInDisplay.length > 0 && (
        <ProductSection
          eyebrow="Fresh From the Bench"
          title="New this season"
          products={newInDisplay}
        />
      )}
      <Testimonials />
      <LifestyleGallery />

      {/* Promises bar */}
      <section className="bg-ivory py-16 lg:py-20">
        <div className="container-editorial grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 90}>
              <div className="flex flex-col items-start">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-cream">
                  <Icon className="h-5 w-5 text-copper" />
                </span>
                <h3 className="mt-4 font-display text-lg text-walnut">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal/60">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Newsletter />
    </>
  );
}
