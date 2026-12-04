import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const DEFAULT_GALLERY = [
  { img: 'https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=800&auto=format', alt: 'Surgical instruments on sterile tray' },
  { img: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&auto=format', alt: 'Precision forceps close-up' },
  { img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&auto=format', alt: 'Scissors and clamps arrangement' },
  { img: 'https://images.unsplash.com/photo-1583912267550-d6c2b51d0bb0?w=800&auto=format', alt: 'Scalpel handles and blades' },
  { img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format', alt: 'Diagnostic instruments' },
];

const CLS_BY_INDEX: Record<number, string> = { 0: 'row-span-2', 3: 'hidden lg:block' };

export default function LifestyleGallery() {
  const { t, content } = useContent('home');
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const gridRef    = useRef<HTMLDivElement>(null);
  const reduced    = useReducedMotion();

  const gallery: { img: string; alt: string; cls: string }[] = [];
  for (let i = 1; i <= 10; i++) {
    const sec = content[`gallery_${i}`];
    if (!sec) break;
    gallery.push({
      img: sec.image?.value ?? '',
      alt: sec.alt?.value ?? `Gallery image ${i}`,
      cls: CLS_BY_INDEX[i - 1] ?? '',
    });
  }
  if (gallery.length === 0) {
    DEFAULT_GALLERY.forEach((g, i) => gallery.push({ ...g, cls: CLS_BY_INDEX[i] ?? '' }));
  }

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const grid    = gridRef.current;
    if (!section || !heading || !grid) return;

    const cells  = Array.from(grid.querySelectorAll<HTMLElement>('.gallery-cell'));
    const covers = Array.from(grid.querySelectorAll<HTMLElement>('.gallery-cell .reveal-cover'));
    const imgs   = Array.from(grid.querySelectorAll<HTMLElement>('.gallery-cell img'));

    // Heading
    gsap.fromTo(
      heading.children,
      { opacity: 0, y: 28 },
      { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: heading, start: 'top 88%', once: true } }
    );

    if (reduced) {
      covers.forEach(c => gsap.set(c, { xPercent: 100 }));
      imgs.forEach(img => gsap.set(img, { scale: 1 }));
      return;
    }

    // Set initial hidden state immediately
    covers.forEach(c   => gsap.set(c,   { xPercent: 0 }));
    imgs.forEach(img   => gsap.set(img,  { scale: 1.08 }));

    // Cover-sheet uncover, staggered
    ScrollTrigger.batch(cells, {
      start: 'top 90%',
      once: true,
      onEnter(batch) {
        batch.forEach((cell, idx) => {
          const cover = cell.querySelector<HTMLElement>('.reveal-cover');
          const img   = cell.querySelector<HTMLElement>('img');
          if (!cover) return;
          const tl = gsap.timeline({ delay: idx * 0.1 });
          tl.to(cover, { xPercent: 100, duration: 1.05, ease: 'power4.inOut' }, 0);
          if (img) tl.to(img, { scale: 1, duration: 1.45, ease: 'power3.out' }, 0);
        });
      },
    });

    return () => {
      ScrollTrigger.getAll()
        .filter(t => t.vars.trigger === heading || cells.includes(t.vars.trigger as HTMLElement))
        .forEach(t => t.kill());
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} className="bg-surface-alt py-20 lg:py-28">
      <div className="container-editorial">
        <div ref={headingRef} className="max-w-2xl">
          <p className="eyebrow text-accent">{t('gallery', 'eyebrow', 'In the OR')}</p>
          <h2 className="mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
            {t('gallery', 'title', 'SurgiPro, trusted daily.')}
          </h2>
        </div>
      </div>

      <div
        ref={gridRef}
        className="container-editorial mt-10 grid h-[420px] grid-cols-2 gap-4 sm:h-[520px] lg:grid-cols-4 lg:gap-5"
      >
        {gallery.map((g, i) => (
          <div
            key={g.img}
            className={`gallery-cell relative overflow-hidden rounded-xl2 ${g.cls}`}
          >
            {/* Cover plane — starts covering image, slides right on scroll reveal */}
            <div
              className="reveal-cover absolute inset-0 z-10 pointer-events-none"
              style={{ backgroundColor: 'rgb(var(--rgb-primary))', transform: 'translateX(0%)' }}
              aria-hidden="true"
            />
            <img
              src={g.img}
              alt={g.alt}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
