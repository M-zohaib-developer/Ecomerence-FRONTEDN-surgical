import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useProducts } from '@/lib/useProducts';
import { formatPrice } from '@/lib/format';

export default function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { products } = useProducts();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      document.body.style.overflow = 'hidden';
      return () => {
        window.clearTimeout(t);
        document.body.style.overflow = '';
      };
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) =>
        [p.name, p.category, p.collection ?? '', p.material, p.short_description]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [products, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[95]" role="dialog" aria-modal="true" aria-label="Search products">
      <button className="absolute inset-0 bg-charcoal/50 backdrop-blur-[2px] anim-fade-in cursor-default" onClick={onClose} aria-label="Close search" />
      <div className="relative mx-auto mt-20 w-[92%] max-w-xl anim-fade-up sm:mt-28">
        <div className="overflow-hidden rounded-xl2 bg-ivory shadow-lifted">
          <div className="flex items-center gap-3 border-b border-walnut/10 px-5">
            <Search className="h-5 w-5 shrink-0 text-copper" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scissors, forceps, retractors…"
              className="w-full bg-transparent py-4.5 py-4 text-base text-walnut placeholder:text-charcoal/35 focus:outline-none"
              aria-label="Search products"
            />
            <button onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-charcoal/50 hover:bg-cream" aria-label="Close search">
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="max-h-[55vh] overflow-y-auto p-2">
            {query.trim() === '' ? (
              <div className="px-4 py-5">
                <p className="eyebrow text-copper">Popular right now</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {['Scissors', 'Forceps', 'Retractor', 'Scalpel', 'Needle Holder'].map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="rounded-full border border-walnut/20 px-4 py-1.5 text-sm text-walnut transition hover:border-walnut hover:bg-cream"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            ) : results.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-charcoal/55">
                Nothing matches “{query}”. Try “scissors”, “forceps” or “scalpel”.
              </p>
            ) : (
              <ul>
                {results.map((p) => (
                  <li key={p.id}>
                    <Link
                      to={`/product/${p.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-4 rounded-xl px-3 py-3 transition hover:bg-cream"
                    >
                      <img src={p.images[0]} alt="" className="h-14 w-12 shrink-0 rounded-lg object-cover" loading="lazy" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[15px] text-walnut">{p.name}</p>
                        <p className="text-xs text-charcoal/50">{p.category}</p>
                      </div>
                      <span className="shrink-0 text-sm font-medium text-walnut">{formatPrice(p.price)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
