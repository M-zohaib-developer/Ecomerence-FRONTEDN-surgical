import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import ProductCard from '../ProductCard';
import PremiumHeader from './PremiumHeader';
import type { Product } from '@/lib/types';

interface Props {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  products: Product[];
  viewAllTo?: string;
  dark?: boolean;
}

export default function ProductCarousel({
  title, eyebrow, subtitle, products, viewAllTo = '/shop', dark = false,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, isDown: false, moved: false });
  const reduced = useReducedMotion();
  const headingId = useId();

  const checkArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    checkArrows();
    el.addEventListener('scroll', checkArrows, { passive: true });
    const ro = new ResizeObserver(checkArrows);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', checkArrows); ro.disconnect(); };
  }, [checkArrows, products.length]);

  // Staggered card reveal as carousel enters viewport
  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reduced || products.length === 0) return;

    const cards = track.querySelectorAll('.carousel-card');
    if (!cards.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: track,
            start: 'top 86%',
            once: true,
          },
        }
      );
    }, section);

    return () => ctx.revert();
  }, [reduced, products.length]);

  const scroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardW = el.querySelector('.carousel-card')?.clientWidth || 280;
    el.scrollBy({ left: dir * (cardW + 20) * (dark ? 2 : 1), behavior: reduced ? 'auto' : 'smooth' });
  };

  // Mouse drag
  const onMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = { startX: e.pageX - el.offsetLeft, scrollLeft: el.scrollLeft, isDown: true, moved: false };
    setIsDragging(false);
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.isDown) return;
    e.preventDefault();
    const el = trackRef.current!;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.5;
    if (Math.abs(walk) > 5) dragState.current.moved = true;
    el.scrollLeft = dragState.current.scrollLeft - walk;
    setIsDragging(true);
  };
  const onMouseUp = () => {
    dragState.current.isDown = false;
    setTimeout(() => setIsDragging(false), 50);
  };

  if (products.length === 0) return null;

  const tText = dark ? 'text-white' : 'text-ink';
  const tMuted = dark ? 'text-white/60' : 'text-muted';
  const tBorder = dark ? 'border-white/15' : 'border-line';
  const arrowBg = dark ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-surface hover:bg-surface-alt text-ink';

  return (
    <section
      ref={sectionRef}
      aria-labelledby={dark ? undefined : headingId}
      className={`${dark ? 'py-10 lg:py-14' : 'bg-surface py-14 lg:py-20'}`}
      style={dark ? { background: 'rgb(var(--rgb-primary))' } : undefined}
    >
      <div className="container-editorial">
        {/* Section header — premium style on light sections, classic on dark ones */}
        {dark ? (
          <div className={`mb-8 flex items-end justify-between gap-4 border-b pb-6 ${tBorder}`}>
            <div className="min-w-0">
              {eyebrow && (
                <p className={`eyebrow ${dark ? 'text-accent' : ''} mb-2`}>{eyebrow}</p>
              )}
              <h2 className={`font-display font-medium tracking-tightest leading-[1.08] text-[28px] sm:text-[34px] lg:text-[40px] ${tText}`}>
                {title}
              </h2>
              {subtitle && (
                <p className={`mt-2 max-w-[480px] text-[14px] leading-relaxed ${tMuted}`}>{subtitle}</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {/* Arrow buttons */}
              <button
                onClick={() => scroll(-1)}
                disabled={!canLeft}
                aria-label="Scroll left"
                className={`hidden sm:grid h-10 w-10 place-items-center rounded-full border ${tBorder} ${arrowBg} transition disabled:opacity-30 disabled:cursor-default`}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={() => scroll(1)}
                disabled={!canRight}
                aria-label="Scroll right"
                className={`hidden sm:grid h-10 w-10 place-items-center rounded-full border ${tBorder} ${arrowBg} transition disabled:opacity-30 disabled:cursor-default`}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <Link
                to={viewAllTo}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[12px] font-medium transition ${
                  dark
                    ? 'border-white/25 text-white hover:border-accent hover:bg-accent hover:text-on-accent'
                    : 'border-line-strong text-ink hover:border-primary hover:bg-surface-alt'
                }`}
              >
                View all
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <PremiumHeader
            id={headingId}
            eyebrow={eyebrow}
            heading={title}
            description={subtitle}
            viewAllLabel="View All"
            viewAllLink={viewAllTo}
            showArrows={products.length > 1}
            canLeft={canLeft}
            canRight={canRight}
            onScroll={scroll}
            arrowLabel="products"
            className="mb-8 lg:mb-10"
          />
        )}

        {/* Scrollable track */}
        <div
          ref={trackRef}
          className={dark
            ? 'flex gap-5 overflow-x-auto scrollbar-hide scroll-smooth pb-2'
            : 'flex gap-5 overflow-x-auto scrollbar-hide scroll-smooth -mx-5 -mb-10 px-5 pt-2 pb-12 sm:-mx-8 sm:px-8 lg:-mx-6 lg:px-6'}
          style={{ cursor: isDragging ? 'grabbing' : 'grab', WebkitOverflowScrolling: 'touch' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {products.map((product, i) => (
            <div
              key={product.id}
              className={`carousel-card shrink-0 ${dark ? 'w-[240px] sm:w-[260px] lg:w-[280px]' : 'w-[72%] sm:w-[calc((100%-40px)/3)] lg:w-[calc((100%-60px)/4)]'}`}
              style={{ pointerEvents: isDragging ? 'none' : 'auto' }}
            >
              <ProductCard product={product} index={i} dark={dark} premium={!dark} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
