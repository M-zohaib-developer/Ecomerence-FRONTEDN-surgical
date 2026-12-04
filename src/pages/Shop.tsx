import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { gsap } from '@/lib/gsap';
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
  const { t }                        = useContent('shop');
  const { products, loading, error } = useProducts();
  const [params, setParams]          = useSearchParams();
  const reduced                      = useReducedMotion();
  const [categories, setCategories]  = useState<string[]>(['All']);

  const category  = params.get('category') ?? 'All';
  const sort      = params.get('sort')     ?? 'featured';
  const maxPrice  = Number(params.get('max') ?? 1600);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.get<{ id: string; name: string }[]>('/categories')
      .then((cats) => setCategories(['All', ...cats.map((c) => c.name)]))
      .catch(() => {});
  }, []);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'All' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let list: Product[] = products;
    if (category !== 'All') list = list.filter((p) => p.category === category);
    list = list.filter((p) => p.price <= maxPrice);
    if (sort === 'price-asc')  list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating')     list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, category, sort, maxPrice]);

  /* Hero entrance */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(hero.querySelectorAll('.hero-line'), {
        opacity: 0, y: 32, duration: 0.85, stagger: 0.1, ease: 'power3.out',
      });
    }, hero);
    return () => ctx.revert();
  }, [reduced]);

  /* Card stagger on filter change */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduced || loading) return;
    const cards = grid.querySelectorAll('.product-card-wrap');
    if (!cards.length) return;
    const ctx = gsap.context(() => {
      gsap.from(cards, {
        opacity: 0, y: 36,
        duration: 0.7, stagger: 0.06, ease: 'power3.out', clearProps: 'all',
      });
    }, grid);
    return () => ctx.revert();
  }, [filtered, loading, reduced]);

  /* Filter panel — shared between desktop sidebar + mobile drawer */
  const filterPanel = (
    <div className="space-y-8">
      {/* Category */}
      <div>
        <p className="eyebrow-plain">Specialty</p>
        <ul className="mt-4 space-y-2">
          {categories.map((c) => {
            const isActive = category === c;
            return (
              <li key={c}>
                <button
                  onClick={() => update('category', c)}
                  className={`group flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] transition-colors ${
                    isActive
                      ? 'font-semibold text-accent bg-accent/5'
                      : 'text-muted hover:text-ink hover:bg-surface-alt'
                  }`}
                >
                  <span>{c}</span>
                  {isActive && <ChevronRight className="h-3 w-3 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Max price */}
      <div>
        <p className="eyebrow-plain">Max Price</p>
        <div className="mt-4">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-[18px] font-semibold text-ink">${maxPrice}</span>
            <span className="font-mono text-[10px] uppercase tracking-widest2 text-subtle">max</span>
          </div>
          <input
            type="range"
            min={80}
            max={1600}
            step={20}
            value={maxPrice}
            onChange={(e) => update('max', e.target.value)}
            className="mt-2.5 w-full accent-accent"
            aria-label="Maximum price"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] uppercase tracking-widest2 text-subtle">
            <span>$80</span><span>$1,600</span>
          </div>
        </div>
      </div>

      {/* Clear */}
      {(category !== 'All' || maxPrice < 1600) && (
        <button
          onClick={() => setParams(new URLSearchParams(), { replace: true })}
          className="w-full rounded-full border border-line-strong py-2 text-[12px] font-medium text-ink transition hover:border-primary hover:bg-surface-alt"
        >
          Clear filters
        </button>
      )}
    </div>
  );

  const categoryBg = t('hero', 'image',
    'https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=1600&auto=format&fit=crop&q=80');

  return (
    <>
      {/* ═══ HERO BANNER ═══ */}
      <section
        ref={heroRef}
        className="relative flex min-h-[280px] items-center overflow-hidden md:min-h-[340px]"
        style={{ backgroundColor: 'rgb(var(--rgb-footer))' }}
      >
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat surgical-img-adjust"
          style={{ backgroundImage: `url('${categoryBg}')` }}
          aria-hidden
        />
        {/* Gradient overlay — theme-aware */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgb(var(--rgb-footer)) 0%, rgb(var(--rgb-footer) / 0.92) 38%, rgb(var(--rgb-footer) / 0.55) 68%, rgb(var(--rgb-footer) / 0) 100%)',
          }}
        />

        {/* Content */}
        <div className="relative z-10 container-editorial py-12 md:py-16">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="hero-line mb-5 flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest2 text-white/55">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/shop" className="hover:text-white transition-colors">Shop</Link>
            {category !== 'All' && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-accent">{category}</span>
              </>
            )}
          </nav>

          <div className="max-w-2xl">
            <p className="hero-line eyebrow" style={{ color: 'rgb(var(--rgb-accent))' }}>
              {t('hero', 'eyebrow', 'The Catalogue')}
            </p>
            <h1 className="hero-line mt-4 font-display font-medium leading-[0.98] tracking-tightest text-white text-[44px] sm:text-[56px] md:text-[66px]">
              {category === 'All' ? 'All Instruments' : category}
            </h1>
            <p className="hero-line mt-4 max-w-md text-[14px] leading-relaxed text-white/70 md:text-[15px]">
              {loading
                ? 'Loading catalogue…'
                : `${filtered.length} instrument${filtered.length === 1 ? '' : 's'} · precision-crafted from medical-grade stainless steel · ISO 13485 certified.`}
            </p>
          </div>
        </div>
      </section>

      {/* ═══ MAIN ═══ */}
      <section className="container-editorial py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-12">

          {/* ─── Desktop sidebar ─── */}
          <aside className="hidden lg:block">
            <div className="sticky top-28">{filterPanel}</div>
          </aside>

          {/* ─── Grid area ─── */}
          <div>
            {/* Toolbar */}
            <div className="mb-7 flex flex-wrap items-center gap-2.5 border-b border-line pb-4">
              <button
                onClick={() => setDrawerOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-1.5 text-[12.5px] font-medium text-ink transition hover:bg-surface-alt lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
                {(category !== 'All' || maxPrice < 1600) && (
                  <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-white">
                    {(category !== 'All' ? 1 : 0) + (maxPrice < 1600 ? 1 : 0)}
                  </span>
                )}
              </button>

              {/* Active filter chips (desktop, inline) */}
              <div className="hidden lg:flex items-center gap-1.5 flex-wrap">
                {category !== 'All' && (
                  <button
                    onClick={() => update('category', 'All')}
                    className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[11.5px] font-medium text-accent hover:bg-accent/20 transition-colors"
                  >
                    {category} <X className="h-3 w-3" />
                  </button>
                )}
                {maxPrice < 1600 && (
                  <button
                    onClick={() => update('max', '1600')}
                    className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[11.5px] font-medium text-accent hover:bg-accent/20 transition-colors"
                  >
                    ≤${maxPrice} <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-[13px] text-muted ml-auto">
                <span className="font-semibold tabular-nums text-ink">{filtered.length}</span>
                <span className="hidden sm:inline">instruments</span>
              </div>

              {/* Sort */}
              <label className="flex items-center gap-1.5 text-[13px] text-muted">
                <span className="hidden sm:inline text-[12.5px]">Sort by</span>
                <select
                  value={sort}
                  onChange={(e) => update('sort', e.target.value)}
                  className="rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-[12.5px] text-ink focus:border-accent focus:outline-none"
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
                    <div className="aspect-[4/5] rounded-xl2 bg-surface-alt" />
                    <div className="mt-4 h-4 w-2/3 rounded bg-surface-alt" />
                    <div className="mt-2 h-3 w-1/3 rounded bg-surface-alt" />
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="card-surface p-10 text-center">
                <p className="font-display text-xl text-ink">Something went wrong</p>
                <p className="mt-2 text-sm text-muted">
                  We couldn't load the catalogue. Please refresh the page.
                </p>
              </div>
            ) : filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card-surface p-14 text-center"
              >
                <p className="font-display text-[26px] font-medium text-ink">No instruments match</p>
                <p className="mt-3 max-w-md mx-auto text-[14px] text-muted leading-relaxed">
                  Try widening your price range or choosing another specialty.
                </p>
                <button
                  onClick={() => setParams(new URLSearchParams(), { replace: true })}
                  className="btn-accent mt-6"
                >
                  Clear filters
                </button>
              </motion.div>
            ) : (
              <div
                ref={gridRef}
                className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-3"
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

      {/* ═══ MOBILE FILTER DRAWER ═══ */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
            <motion.button
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 bg-ink/50 cursor-default"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close filters"
            />
            <motion.div
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-y-0 left-0 w-[80%] max-w-xs overflow-y-auto bg-surface p-5 shadow-dramatic"
            >
              <div className="mb-5 flex items-center justify-between">
                <p className="font-display text-lg font-medium text-ink">Filters</p>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-surface-alt"
                  aria-label="Close filters"
                >
                  <X className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
                </button>
              </div>
              {filterPanel}
              <button
                onClick={() => setDrawerOpen(false)}
                className="btn-primary mt-7 w-full"
              >
                Show {filtered.length} {filtered.length === 1 ? 'instrument' : 'instruments'}
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
