import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { SlidersHorizontal, X } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useProducts } from '@/lib/useProducts';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import { api } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/lib/types';
const SORTS = [
  { value: 'featured',   label: 'Featured' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

const drawerVariants = {
  hidden:  { x: '-100%' },
  visible: { x: 0,       transition: { duration: 0.38, ease: EASE_OUT } },
  exit:    { x: '-100%', transition: { duration: 0.28, ease: [0.4, 0, 1, 1] as [number,number,number,number] } },
};

export default function Shop() {
  const { t } = useContent('shop');
  const { products, loading, error } = useProducts();
  const [params, setParams]          = useSearchParams();
  const reduced                      = useReducedMotion();
  const [categories, setCategories]  = useState<string[]>(['All']);

  const category  = params.get('category') ?? 'All';
  const sort      = params.get('sort')     ?? 'featured';
  const maxPrice  = Number(params.get('max') ?? 1600);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const heroRef   = useRef<HTMLElement>(null);
  const gridRef   = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get<{ id: string; name: string }[]>('/categories')
      .then((cats) => setCategories(['All', ...cats.map((c) => c.name)]))
      .catch(() => {});
  }, []);

  /* ── URL param helpers ── */
  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'All' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  /* ── Filter + sort ── */
  const filtered = useMemo(() => {
    let list: Product[] = products;
    if (category !== 'All') {
      list = list.filter(
        (p) => p.category === category || (category === 'Kitchen' && p.category === 'Decor')
      );
    }
    list = list.filter((p) => p.price <= maxPrice);
    if (sort === 'price-asc')  list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating')     list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, sort, maxPrice]);

  /* ── Hero entrance ── */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(hero.querySelectorAll('.hero-line'), {
        opacity: 0, y: 36,
        duration: 0.85, stagger: 0.12, ease: 'power3.out',
      });
    }, hero);
    return () => ctx.revert();
  }, [reduced]);

  /* ── Grid stagger whenever filtered list changes ── */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduced || loading) return;
    const cards = grid.querySelectorAll('.product-card-wrap');
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.from(cards, {
        opacity: 0, y: 44,
        duration: 0.75, stagger: 0.07, ease: 'power3.out',
        clearProps: 'all',
      });
    }, grid);
    return () => ctx.revert();
  }, [filtered, loading, reduced]);

  /* ── Filter panel (shared between sidebar + drawer) ── */
  const filterPanel = (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-copper">Category</p>
        <ul className="mt-4 space-y-2">
          {categories.map((c) => (
            <li key={c}>
              <button
                onClick={() => update('category', c)}
                className={`text-sm transition-colors duration-200 ${
                  category === c
                    ? 'font-semibold text-copper'
                    : 'text-charcoal/65 hover:text-walnut'
                }`}
              >
                {c}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow text-copper">Max Price</p>
        <input
          type="range"
          min={80}
          max={1600}
          step={20}
          value={maxPrice}
          onChange={(e) => update('max', e.target.value)}
          className="mt-4 w-full accent-[#B97852]"
          aria-label="Maximum price"
        />
        <p className="mt-1 text-sm text-charcoal/65">Up to €{maxPrice}</p>
      </div>
    </div>
  );

  return (
    <>
      {/* ── Hero banner ── */}
      {/* ── Hero banner ── */}
      <section
        ref={heroRef}
        className="relative flex min-h-[380px] items-center overflow-hidden md:min-h-[420px]"
        style={{ backgroundColor: 'rgb(var(--rgb-footer))' }}
      >
        {/* Background image — right side visible */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${t('hero', 'image', 'https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=1600&auto=format&fit=crop&q=80')}')` }}
        />
        {/* Gradient: opaque on left → transparent on right (theme-aware) */}
        <div
          className="absolute inset-0"
          style={{ background: 'linear-gradient(90deg, rgb(var(--rgb-footer)) 0%, rgb(var(--rgb-footer) / 0.92) 38%, rgb(var(--rgb-footer) / 0.55) 62%, rgb(var(--rgb-footer) / 0) 100%)' }}
        />

        {/* Content */}
        <div className="relative z-10 px-6 py-20 md:px-12 lg:px-20">
          <div className="max-w-xl">
            <div className="hero-line mb-5 flex items-center gap-5">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D58A5B]">{t('hero', 'eyebrow', 'The Collection')}</span>
              <span className="h-px w-20 bg-[#A76B46]/60" />
            </div>
            <h1 className="hero-line font-display text-6xl font-medium leading-none text-[#F8F1E7] md:text-7xl lg:text-8xl">
              {category === 'All' ? 'All Products' : category}
            </h1>
            <p className="hero-line mt-5 max-w-sm text-sm leading-7 text-[#D7C8B8] md:text-base">
              {loading ? 'Loading…' : `${filtered.length} instruments, precision-crafted from premium German stainless steel.`}
            </p>
            <a
              href="#products"
              className="hero-line group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-7 py-3 text-sm font-medium text-[#E59A65] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white"
            >
              Explore Collection
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* ── Main layout ── */}
      <section className="container-editorial py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">

          {/* Sidebar — desktop */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">{filterPanel}</div>
          </aside>

          <div>
            {/* Toolbar */}
            <div className="mb-8 flex items-center justify-between gap-3">
              <button
                onClick={() => setDrawerOpen(true)}
                className="btn-outline !py-2.5 text-[13px] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" /> Filters
              </button>
              <label className="ml-auto flex items-center gap-2 text-sm text-charcoal/60">
                Sort
                <select
                  value={sort}
                  onChange={(e) => update('sort', e.target.value)}
                  className="rounded-full border border-walnut/20 bg-white px-4 py-2 text-sm text-walnut focus:border-copper focus:outline-none"
                >
                  {SORTS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </label>
            </div>

            {/* States */}
            {loading ? (
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-[4/5] rounded-xl2 bg-cream" />
                    <div className="mt-4 h-4 w-2/3 rounded bg-cream" />
                    <div className="mt-2 h-3 w-1/3 rounded bg-cream" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="card-surface p-10 text-center">
                <p className="font-display text-xl text-walnut">Something went wrong</p>
                <p className="mt-2 text-sm text-charcoal/55">
                  We couldn't load the products. Please refresh the page.
                </p>
              </div>
            ) : filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-surface p-12 text-center"
              >
                <p className="font-display text-2xl text-walnut">Nothing here yet</p>
                <p className="mt-2 text-sm text-charcoal/55">
                  No pieces match these filters. Try widening your price range or choosing another category.
                </p>
              </motion.div>
            ) : (
              <div
                ref={gridRef}
                className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3"
              >
                {filtered.map((p, i) => (
                  <div key={p.id} className="product-card-wrap">
                    <ProductCard product={p} index={i} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Mobile filter drawer ── */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-charcoal/45 cursor-default"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close filters"
            />
            <motion.div
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-y-0 left-0 w-[82%] max-w-xs overflow-y-auto bg-ivory p-6 shadow-lifted"
            >
              <div className="mb-6 flex items-center justify-between">
                <p className="font-display text-xl text-walnut">Filters</p>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream"
                  aria-label="Close filters"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterPanel}
              <button
                onClick={() => setDrawerOpen(false)}
                className="btn-primary mt-8 w-full"
              >
                Show {filtered.length} pieces
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
