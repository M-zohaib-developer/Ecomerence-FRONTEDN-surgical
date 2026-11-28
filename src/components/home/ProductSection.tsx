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
  subtitle?: string;
}

/**
 * ProductSection — reusable 4-column product grid with editorial section head.
 *
 * `dark` variant: uses `primary` bg + light text (for use between light sections
 * as a visual palate-cleanser). Light variant: subtle `surface-alt` bg.
 *
 * Preserves GSAP ScrollTrigger batch reveal for cards.
 */
export default function ProductSection({
  title, eyebrow, products, viewAllTo = '/shop', dark = false, subtitle,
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
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 88%' } }
      );

      const cards = grid.querySelectorAll('.product-card-wrap');
      ScrollTrigger.batch(cards, {
        onEnter: (batch) => {
          gsap.fromTo(batch,
            { opacity: 0, y: 48 },
            { opacity: 1, y: 0, duration: 0.85, stagger: 0.1, ease: 'power3.out' }
          );
        },
        start: 'top 90%',
        once: true,
      });
    }, section);

    return () => ctx.revert();
  }, [reduced, products.length]);

  if (products.length === 0) return null;

  const displayProducts = products.slice(0, 4);

  return (
    <section
      ref={sectionRef}
      className={`py-20 lg:py-28 ${dark ? '' : 'bg-surface-alt'}`}
      style={dark ? { background: 'rgb(var(--rgb-primary))' } : undefined}
    >
      <div className="container-editorial">
        {/* Section head — editorial grid */}
        <div
          ref={headingRef}
          className={`mb-14 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end border-b pb-8 ${
            dark ? 'border-white/15' : 'border-line'
          }`}
        >
          <div>
            <p className={`eyebrow ${dark ? 'text-accent' : ''}`}>
              {eyebrow}
            </p>
            <h2
              className={`mt-4 font-display font-medium tracking-tightest leading-[1.05] text-[36px] sm:text-[44px] lg:text-[52px] max-w-[620px] ${
                dark ? 'text-white' : 'text-ink'
              }`}
            >
              {title}
            </h2>
            {subtitle && (
              <p className={`mt-3 max-w-[500px] text-[15px] leading-relaxed ${
                dark ? 'text-white/65' : 'text-muted'
              }`}>
                {subtitle}
              </p>
            )}
          </div>
          <Link
            to={viewAllTo}
            className={`group inline-flex items-center gap-2 self-end rounded-full border px-5 py-2.5 text-[13px] font-medium transition ${
              dark
                ? 'border-white/25 text-white hover:border-accent hover:bg-accent hover:text-on-accent'
                : 'border-line-strong text-ink hover:border-primary hover:bg-surface'
            }`}
          >
            View all
            <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* 4-col product grid */}
        <div ref={gridRef} className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
          {displayProducts.map((product, i) => (
            <div key={product.id} className="product-card-wrap">
              <ProductCard product={product} index={i} dark={dark} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
