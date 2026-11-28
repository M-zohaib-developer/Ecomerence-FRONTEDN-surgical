import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import ProductCard from '../ProductCard';
import type { Product } from '@/lib/types';

interface Props {
  title: string;
  eyebrow: string;
  products: Product[];
  viewAllTo?: string;
  dark?: boolean;
}

export default function ProductSection({
  title, eyebrow, products, viewAllTo = '/shop', dark = false,
}: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef    = useRef<HTMLDivElement>(null);
  const reduced    = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const grid    = gridRef.current;
    if (!section || !heading || !grid || reduced || products.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heading.children,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.14, ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 88%' } }
      );

      const cards = grid.querySelectorAll('.product-card-wrap');
      ScrollTrigger.batch(cards, {
        onEnter: (batch) => {
          gsap.fromTo(batch,
            { opacity: 0, y: 56 },
            { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out' }
          );
        },
        start: 'top 90%',
        once: true,
      });
    }, section);

    return () => ctx.revert();
  }, [reduced, products.length]);

  if (products.length === 0) return null;

  /* Show up to 4 cards */
  const displayProducts = products.slice(0, 4);

  return (
    <section
      ref={sectionRef}
      className={dark ? 'bg-walnut py-20 lg:py-28' : 'bg-cream py-20 lg:py-28'}
    >
      <div className="container-editorial">
        {/* Heading */}
        <div ref={headingRef} className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={`eyebrow ${dark ? 'text-copper-light' : 'text-copper'}`}>{eyebrow}</p>
            <h2 className={`mt-3 font-display text-4xl font-medium sm:text-5xl ${dark ? 'text-ivory' : 'text-walnut'}`}>
              {title}
            </h2>
          </div>
          <Link
            to={viewAllTo}
            className={`group inline-flex items-center gap-2 text-sm font-medium transition ${
              dark ? 'text-ivory hover:text-copper-light' : 'text-walnut hover:text-copper'
            }`}
          >
            View all
            <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Grid — always 4 columns */}
        <div ref={gridRef} className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {displayProducts.map((product, i) => (
            <div
              key={product.id}
              className={`product-card-wrap${dark ? ' product-card-dark' : ''}`}
            >
              <ProductCard product={product} index={i} dark={dark} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
