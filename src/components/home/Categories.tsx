import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { api } from '@/lib/api';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  sortOrder: number;
}

const GRID_LAYOUTS: Record<number, { cls: string; aspectCls: string }> = {
  0: { cls: 'col-span-2 row-span-2 lg:col-span-2', aspectCls: 'aspect-square lg:aspect-auto lg:h-full lg:min-h-[560px]' },
  5: { cls: 'col-span-2 lg:col-span-2', aspectCls: 'aspect-[16/7]' },
};
const DEFAULT_LAYOUT = { cls: '', aspectCls: 'aspect-[4/3]' };

export default function Categories() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef    = useRef<HTMLDivElement>(null);
  const reduced    = useReducedMotion();

  useEffect(() => {
    api.get<CategoryItem[]>('/categories')
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const grid    = gridRef.current;
    if (!section || !heading || !grid || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(heading.children, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 88%' } });
      const cards = grid.querySelectorAll('.cat-card');
      gsap.fromTo(cards, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: grid, start: 'top 85%' } });
    }, section);

    return () => ctx.revert();
  }, [reduced, categories.length]);

  if (categories.length === 0) return null;

  return (
    <section ref={sectionRef} className="container-editorial py-20 lg:py-28">
      <div ref={headingRef} className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <p className="eyebrow text-copper">Shop by Category</p>
          <h2 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">Every room, every ritual</h2>
        </div>
        <Link to="/shop" className="group inline-flex items-center gap-2 text-sm font-medium text-walnut transition hover:text-copper">
          View all products
          <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <div ref={gridRef} className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {categories.map((cat, i) => {
          const layout = GRID_LAYOUTS[i] ?? DEFAULT_LAYOUT;
          return (
            <div key={cat.id} className={`cat-card ${layout.cls}`}>
              <Link to={`/shop?category=${cat.name}`} className={`group relative block w-full overflow-hidden rounded-xl2 bg-cream ${layout.aspectCls}`}>
                {cat.image && (
                  <img src={cat.image} alt={cat.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.06]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/10 to-transparent transition duration-500 group-hover:from-charcoal/80" />
                <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-ivory">
                  <h3 className="font-display text-xl sm:text-2xl transition duration-300 group-hover:translate-x-1">{cat.name}</h3>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ivory/15 backdrop-blur transition duration-300 group-hover:bg-copper group-hover:scale-110">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
