import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useProducts } from '@/lib/useProducts';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/lib/types';
import { isSoldOut, soldOutLast } from '@/lib/stock';
import { useCatalog, matchesTerm } from '@/lib/useCatalog';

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
  const { categories, collections }  = useCatalog();

  /* URL terms accept a slug (header links) or a name (older links). */
  const categoryTerm   = params.get('category') ?? '';
  const collectionTerm = params.get('collection') ?? '';
  const inStockOnly    = params.get('stock') === 'in';
  const sort           = params.get('sort') ?? 'featured';
  const [drawerOpen, setDrawerOpen] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const activeCategory   = categoryTerm ? categories.find((c) => matchesTerm(categoryTerm, c)) : undefined;
  const activeCollection = collectionTerm ? collections.find((c) => matchesTerm(collectionTerm, c)) : undefined;
  /* Display names; an unknown term still filters by name, so a stale link shows "no match" rather than everything. */
  const categoryName   = activeCategory?.name ?? (categoryTerm || null);
  const collectionName = activeCollection?.name ?? (collectionTerm || null);

  /* Price range follows the catalogue instead of a fixed $1,600. */
  const priceCap = useMemo(() => {
    const top = products.reduce((m, p) => Math.max(m, p.price), 0);
    return Math.max(50, Math.ceil(top / 50) * 50);
  }, [products]);
  const maxParam = Number(params.get('max'));
  const maxPrice = maxParam > 0 ? Math.min(maxParam, priceCap) : priceCap;
  const priceFiltered = maxPrice < priceCap;

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'All' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  /* Counts per facet, within the other active filters. */
  const counts = useMemo(() => {
    const cat: Record<string, number> = {};
    const col: Record<string, number> = {};
    for (const p of products) {
      if (!collectionName || same(p.collection, collectionName)) cat[p.category] = (cat[p.category] ?? 0) + 1;
      if (p.collection && (!categoryName || same(p.category, categoryName))) col[p.collection] = (col[p.collection] ?? 0) + 1;
    }
    return { cat, col };
  }, [products, categoryName, collectionName]);

  const filtered = useMemo(() => {
    let list: Product[] = products;
    if (categoryName)   list = list.filter((p) => same(p.category, categoryName));
    if (collectionName) list = list.filter((p) => same(p.collection, collectionName));
    if (inStockOnly)    list = list.filter((p) => !isSoldOut(p));
    list = list.filter((p) => p.price <= maxPrice);
    if (sort === 'price-asc')  list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'rating')     list = [...list].sort((a, b) => b.rating - a.rating);
    return soldOutLast(list);   // available instruments first, in every sort
  }, [products, categoryName, collectionName, inStockOnly, sort, maxPrice]);

  const activeFilterCount =
    (categoryName ? 1 : 0) + (collectionName ? 1 : 0) + (inStockOnly ? 1 : 0) + (priceFiltered ? 1 : 0);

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
      <FacetList
        title="Specialty"
        allLabel="All specialties"
        items={categories.map((c) => ({ key: c.slug, label: c.name, count: counts.cat[c.name] ?? 0 }))}
        activeKey={activeCategory?.slug ?? (categoryTerm || null)}
        onSelect={(k) => update('category', k ?? '')}
      />

      {/* Collection */}
      {collections.length > 0 && (
        <FacetList
          title="Collection"
          allLabel="All collections"
          items={collections.map((c) => ({ key: c.slug, label: c.name, count: counts.col[c.name] ?? 0 }))}
          activeKey={activeCollection?.slug ?? (collectionTerm || null)}
          onSelect={(k) => update('collection', k ?? '')}
        />
      )}

      {/* Availability */}
      <div>
        <p className="eyebrow-plain">Availability</p>
        <label className="mt-4 flex cursor-pointer items-center justify-between gap-3 rounded-md px-2.5 py-1.5 text-[13px] text-muted hover:bg-surface-alt hover:text-ink">
          <span>In stock only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => update('stock', e.target.checked ? 'in' : '')}
            className="h-4 w-4 accent-accent"
          />
        </label>
      </div>

      {/* Max price */}
      <div>
        <p className="eyebrow-plain">Max Price</p>
        <div className="mt-4">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-[18px] font-semibold text-ink">${maxPrice}</span>
            <span className="font-mono text-[10px] uppercase tracking-widest2 text-muted">max</span>
          </div>
          <input
            type="range"
            min={10}
            max={priceCap}
            step={5}
            value={maxPrice}
            onChange={(e) => update('max', Number(e.target.value) >= priceCap ? '' : e.target.value)}
            className="mt-2.5 w-full accent-accent"
            aria-label="Maximum price"
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] uppercase tracking-widest2 text-muted">
            <span>$10</span><span>${priceCap.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Clear */}
      {activeFilterCount > 0 && (
        <button
          onClick={() => setParams(new URLSearchParams(), { replace: true })}
          className="w-full rounded-full border border-line-strong py-2 text-[12px] font-medium text-ink transition hover:border-primary hover:bg-surface-alt"
        >
          Clear filters
        </button>
      )}
    </div>
  );

  /* Hero follows the selection: collection image, then category image (both set in Admin), then the shop hero. */
  const heroBg = activeCollection?.image || activeCategory?.image ||
    t('hero', 'image', '/uploads/library/forceps-sterile-packs.webp');
  const heroTitle = collectionName ?? categoryName ?? 'All Instruments';
  const heroNote  = activeCollection?.note || activeCategory?.description ||
    t('hero', 'subtitle', 'precision-crafted from medical-grade stainless steel · ISO 13485 certified.');
  const available = filtered.filter((p) => !isSoldOut(p)).length;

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
          style={{ backgroundImage: `url('${heroBg}')` }}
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
            {collectionName && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className={categoryName ? '' : 'text-accent'}>{collectionName}</span>
              </>
            )}
            {categoryName && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-accent">{categoryName}</span>
              </>
            )}
          </nav>

          <div className="max-w-2xl">
            <p className="hero-line eyebrow" style={{ color: 'rgb(var(--rgb-accent))' }}>
              {t('hero', 'eyebrow', 'The Catalogue')}
            </p>
            <h1 className="hero-line mt-4 font-display font-medium leading-[0.98] tracking-tightest text-white text-[44px] sm:text-[56px] md:text-[66px]">
              {heroTitle}
            </h1>
            <p className="hero-line mt-4 max-w-md text-[14px] leading-relaxed text-white/70 md:text-[15px]">
              {loading ? 'Loading catalogue…' : heroNote}
            </p>
            {!loading && (
              <p className="hero-line mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest2 text-white/60">
                <span className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--rgb-accent))]" aria-hidden />
                {filtered.length} instrument{filtered.length === 1 ? '' : 's'}
                {available < filtered.length && <span className="text-white/45">· {available} in stock</span>}
              </p>
            )}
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
                {activeFilterCount > 0 && (
                  <span className="ml-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-on-accent">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Active filter chips (desktop, inline) */}
              <div className="hidden lg:flex items-center gap-1.5 flex-wrap">
                {categoryName && <Chip label={categoryName} onClear={() => update('category', '')} />}
                {collectionName && <Chip label={collectionName} onClear={() => update('collection', '')} />}
                {inStockOnly && <Chip label="In stock" onClear={() => update('stock', '')} />}
                {priceFiltered && <Chip label={`≤$${maxPrice}`} onClear={() => update('max', '')} />}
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
                  Try widening your price range, including sold-out instruments, or choosing another specialty.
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

const same = (a: string | null, b: string | null) => !!a && !!b && a.toLowerCase() === b.toLowerCase();

/* ─── Sidebar facet list (specialty / collection) ─── */
function FacetList({
  title, allLabel, items, activeKey, onSelect,
}: {
  title: string;
  allLabel: string;
  items: { key: string; label: string; count: number }[];
  activeKey: string | null;
  onSelect: (key: string | null) => void;
}) {
  const row = (key: string | null, label: string, count: number | null) => {
    const isActive = key === null ? !activeKey : activeKey === key;
    return (
      <li key={key ?? '__all'}>
        <button
          onClick={() => onSelect(key)}
          aria-pressed={isActive}
          className={`group flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] transition-colors ${
            isActive ? 'font-semibold text-accent bg-accent/5' : 'text-muted hover:text-ink hover:bg-surface-alt'
          }`}
        >
          <span>{label}</span>
          <span className="flex items-center gap-1.5">
            {count !== null && (
              <span className={`font-mono text-[10.5px] tabular-nums ${isActive ? 'text-accent' : 'text-muted'}`}>{count}</span>
            )}
            {isActive && <ChevronRight className="h-3 w-3 shrink-0" />}
          </span>
        </button>
      </li>
    );
  };
  return (
    <div>
      <p className="eyebrow-plain">{title}</p>
      <ul className="mt-4 space-y-1">
        {row(null, allLabel, null)}
        {items.map((i) => row(i.key, i.label, i.count))}
      </ul>
    </div>
  );
}

function Chip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <button
      onClick={onClear}
      className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-[11.5px] font-medium text-accent hover:bg-accent/20 transition-colors"
      aria-label={`Remove filter ${label}`}
    >
      {label} <X className="h-3 w-3" />
    </button>
  );
}
