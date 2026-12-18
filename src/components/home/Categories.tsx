import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Gem, Award, Headphones, Sparkles, Stethoscope } from 'lucide-react';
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

  const featured = categories.slice(0, 4);
  const tiles    = categories.slice(0, 6);
  const benefits = [
    { icon: ShieldCheck, title: 'ISO 13485 Certified', text: 'Quality-audited at every step.' },
    { icon: Gem,         title: 'Surgical-Grade Steel', text: 'German stainless, hand-finished.' },
    { icon: Award,       title: 'Lifetime Value',       text: 'Built to outlast thousands of cycles.' },
    { icon: Headphones,  title: 'Dedicated Support',    text: 'Specialists on call for your OR.' },
  ];

  return (
    <section ref={sectionRef} className="container-editorial py-14 lg:py-20">
      <div ref={headingRef} className="mb-8">
        <p className="eyebrow">{t('categories', 'eyebrow', 'Shop by Specialty')}</p>
      </div>

      {/* Asymmetric masonry: featured card + 6 specialty tiles */}
      <div ref={gridRef} className="grid gap-4 sm:gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Featured card */}
        <div className="cat-card">
          <div className="relative flex h-full min-h-[480px] flex-col justify-end overflow-hidden rounded-xl2 bg-primary p-7 sm:p-9 text-white shadow-[0_20px_50px_-20px_rgba(10,20,50,0.55)]">
            <div className="reveal-cover absolute inset-0 z-20 pointer-events-none" style={{ backgroundColor: 'rgb(var(--rgb-surface-alt))' }} aria-hidden="true" />
            {categories[0]?.image && (
              <img src={categories[0].image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover opacity-45" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a33] via-[#0b1a33]/80 to-[#0b1a33]/30" />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af6a]/50 bg-[#d4af6a]/10 px-3 py-1 text-[10px] font-mono uppercase tracking-widest2 text-[#e8c98a]">
                <Sparkles className="h-3 w-3" /> Featured
              </span>
              <h2 className="mt-5 font-display text-[32px] sm:text-[40px] lg:text-[46px] font-medium tracking-tightest leading-[1.04] text-white">
                {t('categories', 'title', 'Every procedure. Every instrument.')}
              </h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {featured.map(c => (
                  <li key={c.id} className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[12px] text-sky-100 backdrop-blur-sm">{c.name}</li>
                ))}
              </ul>
              <p className="mt-5 max-w-[420px] text-[15px] leading-relaxed text-white/75">
                {t('categories', 'subtitle', 'From general surgery to microsurgery — precision instruments for every discipline.')}
              </p>
              <Link to="/shop" className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[#d4af6a] px-6 py-3 text-[13px] font-semibold text-[#0b1a33] transition hover:bg-[#e8c98a] hover:shadow-lg">
                View full catalogue
                <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* 6 tiles */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 sm:grid-cols-3 sm:grid-rows-2">
          {tiles.map((cat, i) => {
            return (
              <div key={cat.id} className="cat-card">
                <Link
                  to={`/shop?category=${encodeURIComponent(cat.slug || cat.name)}`}
                  className={`group relative block h-full w-full overflow-hidden rounded-xl2 bg-surface-alt border border-line shadow-sm transition duration-500 hover:-translate-y-1 hover:shadow-xl surgical-img-adjust aspect-[4/5] sm:aspect-auto sm:min-h-[230px]`}
                >
                  <div className="reveal-cover absolute inset-0 z-20 pointer-events-none" style={{ backgroundColor: 'rgb(var(--rgb-surface-alt))' }} aria-hidden="true" />
                  {cat.image && (
                    <img src={cat.image} alt={cat.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                  )}
                  <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0b1a33]/85 via-[#0b1a33]/20 to-transparent transition duration-500 group-hover:from-[#0b1a33]/95" />
                  <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 rounded-full border border-white/25 bg-black/35 backdrop-blur-sm px-2 py-0.5 text-[9px] font-mono uppercase tracking-widest2 text-white">
                    <Stethoscope className="h-3 w-3" /> {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="absolute inset-x-3 bottom-3 z-10 flex items-end justify-between gap-2 text-white">
                    <h3 className="font-display text-[15px] sm:text-[17px] font-medium leading-tight text-white transition duration-300 group-hover:translate-x-0.5">{cat.name}</h3>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15 backdrop-blur-sm transition duration-300 group-hover:bg-[#d4af6a] group-hover:border-[#d4af6a] group-hover:text-[#0b1a33] group-hover:scale-110">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Benefits bar */}
      <div className="mt-5 grid grid-cols-1 gap-6 rounded-xl2 bg-[#0b1a33] px-7 py-7 text-white sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-white/10">
        {benefits.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-4 lg:px-6 first:lg:pl-0">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#d4af6a]/15 text-[#e8c98a]">
              <Icon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[14px] font-semibold">{title}</p>
              <p className="text-[12px] text-sky-100/70">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
