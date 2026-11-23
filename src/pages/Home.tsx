import { useProducts } from '@/lib/useProducts';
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

const PROMISES = [
  { Icon: Truck, title: 'Free EU Shipping', text: 'On all orders over €150, white-glove for furniture.' },
  { Icon: ShieldCheck, title: '25-Year Guarantee', text: 'Every joint covered, every piece repairable.' },
  { Icon: RotateCcw, title: '30-Day Returns', text: 'Live with it first. Change your mind freely.' },
  { Icon: Leaf, title: 'FSC-Certified Oak', text: 'Traceable timber from managed forests.' },
];

export default function Home() {
  const { products } = useProducts();
  const bestsellers = products.filter((p) => p.badge === 'Bestseller');
  const featured = products.filter((p) => p.featured);
  const newIn = products.filter((p) => p.badge === 'New');

  return (
    <>
      <Hero />
      <Categories />
      <ProductSection eyebrow="Most Loved" title="Bestselling wooden pieces" products={bestsellers} />
      <CraftStory />
      <ProductSection eyebrow="Featured" title="The featured collection" products={featured} dark />
      <Process />
      {newIn.length > 0 && <ProductSection eyebrow="Fresh From the Bench" title="New this season" products={newIn} />}
      <Testimonials />
      <LifestyleGallery />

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
