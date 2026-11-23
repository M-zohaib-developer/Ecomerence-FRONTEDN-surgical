import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '@/lib/useProducts';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';
import type { Product } from '@/lib/types';

const CATEGORIES = ['All', 'Furniture', 'Seating', 'Storage', 'Outdoor', 'Kitchen', 'Decor'];
const SORTS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
] as const;

export default function Shop() {
  const { products, loading, error } = useProducts();
  const [params, setParams] = useSearchParams();
  const category = params.get('category') ?? 'All';
  const sort = params.get('sort') ?? 'featured';
  const maxPrice = Number(params.get('max') ?? 1600);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'All' || !value) next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let list: Product[] = products;
    if (category !== 'All') {
      list = list.filter(
        (p) => p.category === category || (category === 'Kitchen' && p.category === 'Decor')
      );
    }
    list = list.filter((p) => p.price <= maxPrice);
    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list = [...list].sort((a, b) => b.rating - a.rating);
        break;
    }
    return list;
  }, [products, category, sort, maxPrice]);

  const filterPanel = (
    <div className="space-y-8">
      <div>
        <p className="eyebrow text-copper">Category</p>
        <ul className="mt-4 space-y-2">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <button
                onClick={() => update('category', c)}
                className={`text-sm transition ${category === c ? 'font-semibold text-copper' : 'text-charcoal/65 hover:text-walnut'}`}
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
      <section className="bg-walnut py-16 text-ivory lg:py-20">
        <div className="container-editorial">
          <p className="eyebrow text-copper-light anim-fade-up">The Collection</p>
          <h1 className="mt-3 font-display text-4xl font-medium sm:text-5xl lg:text-6xl anim-fade-up" style={{ animationDelay: '120ms' }}>
            {category === 'All' ? 'All Products' : category}
          </h1>
          <p className="mt-3 max-w-lg text-sm text-ivory/60 anim-fade-up" style={{ animationDelay: '220ms' }}>
            {filtered.length} pieces, shaped by hand from sustainably harvested timber.
          </p>
        </div>
      </section>

      <section className="container-editorial py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <div className="sticky top-28">{filterPanel}</div>
          </aside>

          <div>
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
                <p className="mt-2 text-sm text-charcoal/55">We couldn't load the products. Please refresh the page.</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="card-surface p-12 text-center anim-fade-up">
                <p className="font-display text-2xl text-walnut">Nothing here yet</p>
                <p className="mt-2 text-sm text-charcoal/55">No pieces match these filters. Try widening your price range or choosing another category.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-3">
                {filtered.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {drawerOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-charcoal/45 anim-fade-in cursor-default" onClick={() => setDrawerOpen(false)} aria-label="Close filters" />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-xs overflow-y-auto bg-ivory p-6 anim-slide-in-right">
            <div className="mb-6 flex items-center justify-between">
              <p className="font-display text-xl text-walnut">Filters</p>
              <button onClick={() => setDrawerOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterPanel}
            <button onClick={() => setDrawerOpen(false)} className="btn-primary mt-8 w-full">Show {filtered.length} pieces</button>
          </div>
        </div>
      )}
    </>
  );
}
