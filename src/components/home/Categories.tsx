import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import { api } from '@/lib/api';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  sortOrder: number;
}

export default function Categories() {
  const { t } = useContent('home');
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

  /* ── Animations: runs after categories data is in the DOM ── */
  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const grid    = gridRef.current;
    if (!section || !heading || !grid || categories.length === 0) return;

    // Gather elements
    const cards  = Array.from(grid.querySelectorAll<HTMLElement>('.cat-card'));
    const covers = Array.from(grid.querySelectorAll<HTMLElement>('.cat-card .reveal-cover'));
    const imgs   = Array.from(grid.querySelectorAll<HTMLElement>('.cat-card img'));

    // ── Heading stagger ──
    gsap.fromTo(
      heading.children,
      { opacity: 0, y: 28 },
      {
        opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: heading, start: 'top 88%', once: true },
      }
    );

    if (reduced) {
      // Immediately show everything
      covers.forEach(c => gsap.set(c, { xPercent: 100 }));
      imgs.forEach(img => gsap.set(img, { scale: 1 }));
      return;
    }

    // ── Set initial hidden state for every card right now ──
    covers.forEach(c   => gsap.set(c,   { xPercent: 0 }));
    imgs.forEach(img   => gsap.set(img,  { scale: 1.08 }));

    // ── Cover-sheet uncover, staggered batch ──
    ScrollTrigger.batch(cards, {
      start: 'top 90%',
      once: true,
      onEnter(batch) {
        batch.forEach((card, idx) => {
          const cover = card.querySelector<HTMLElement>('.reveal-cover');
          const img   = card.querySelector<HTMLElement>('img');
          if (!cover) return;
          const tl = gsap.timeline({ delay: idx * 0.09 });
          tl.to(cover, { xPercent: 100, duration: 1.1, ease: 'power4.inOut' }, 0);
          if (img) tl.to(img, { scale: 1, duration: 1.5, ease: 'power3.out' }, 0);
        });
      },
    });

    return () => {
      ScrollTrigger.getAll()
        .filter(t => t.vars.trigger === heading || cards.includes(t.vars.trigger as HTMLElement))
        .forEach(t => t.kill());
    };
  }, [reduced, categories.length]);

  if (categories.length === 0) return null;

  return (
    <section ref={sectionRef} className="container-editorial py-14 lg:py-20">
      {/* Section head */}
      <div
        ref={headingRef}
        className="mb-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end border-b border-line pb-6"
      >
        <div>
          <p className="eyebrow">
            {t('categories', 'eyebrow', 'Shop by Specialty')}
          </p>
          <h2 className="mt-3 font-display text-[30px] sm:text-[38px] lg:text-[44px] font-medium text-ink tracking-tightest leading-[1.05] max-w-[640px]">
            {t('categories', 'title', 'Every procedure. Every instrument.')}
          </h2>
          <p className="mt-3 max-w-[520px] text-muted text-[15px] leading-relaxed">
            {t('categories', 'subtitle',
              'From general surgery to microsurgical precision — browse our curated specialties, each forged to ISO 13485.')}
          </p>
        </div>
        <Link
          to="/shop"
          className="group inline-flex items-center gap-2 self-end rounded-full border border-line-strong px-5 py-2.5 text-[13px] font-medium text-ink transition hover:border-primary hover:bg-surface-alt"
        >
          View full catalogue
          <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {/* Category grid */}
      <div ref={gridRef} className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:grid-rows-2 lg:auto-rows-fr">
        {categories.map((cat, i) => {
          const isFeature = i === 0;
          const isWide    = i === 5;
          const cls = isFeature
            ? 'col-span-2 row-span-2 lg:col-span-2 lg:row-span-2'
            : isWide ? 'col-span-2 lg:col-span-4' : '';
          const aspectCls = isFeature
            ? 'aspect-square lg:aspect-auto lg:h-full lg:min-h-[560px]'
            : isWide ? 'aspect-[16/7]' : 'aspect-[4/5]';

          return (
            <div key={cat.id} className={`cat-card ${cls}`}>
              <Link
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className={`group relative block w-full overflow-hidden rounded-xl2 bg-surface-alt border border-line surgical-img-adjust ${aspectCls}`}
              >
                {/* Cover-sheet — starts at xPercent:0 (set by GSAP), slides right on reveal */}
                <div
                  className="reveal-cover absolute inset-0 z-20 pointer-events-none"
                  style={{ backgroundColor: 'rgb(var(--rgb-surface-alt))', transform: 'translateX(0%)' }}
                  aria-hidden="true"
                />

                {cat.image && (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                )}

                {/* Gradient overlay */}
                <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-black/15 to-transparent transition duration-500 group-hover:from-black/85" />

                {/* Specialty chip */}
                <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 backdrop-blur-sm px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest2 text-white">
                  Specialty · {String(i + 1).padStart(2, '0')}
                </span>

                {/* Info */}
                <div className="absolute inset-x-5 bottom-5 z-10 flex items-end justify-between gap-3 text-white">
                  <div>
                    <h3 className={`font-display font-medium transition duration-300 group-hover:translate-x-1 ${
                      isFeature ? 'text-[26px] sm:text-[32px] leading-tight' : 'text-xl sm:text-[22px]'
                    }`}>
                      {cat.name}
                    </h3>
                    {isFeature && (
                      <p className="mt-1.5 max-w-xs text-[13px] text-white/75">
                        Hand-selected tools for the world's busiest operating rooms.
                      </p>
                    )}
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15 backdrop-blur-sm text-white transition duration-300 group-hover:bg-accent group-hover:border-accent group-hover:scale-110">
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
