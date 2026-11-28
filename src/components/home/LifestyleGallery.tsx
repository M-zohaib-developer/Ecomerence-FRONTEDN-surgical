import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const DEFAULT_GALLERY = [
  { img: 'https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=800&auto=format', alt: 'Surgical instruments on sterile tray', cls: 'row-span-2' },
  { img: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&auto=format', alt: 'Precision forceps close-up', cls: '' },
  { img: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=800&auto=format', alt: 'Scissors and clamps arrangement', cls: '' },
  { img: 'https://images.unsplash.com/photo-1583912267550-d6c2b51d0bb0?w=800&auto=format', alt: 'Scalpel handles and blades', cls: 'hidden lg:block' },
  { img: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&auto=format', alt: 'Diagnostic instruments', cls: '' },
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
  if (gallery.length === 0) gallery.push(...DEFAULT_GALLERY);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const grid    = gridRef.current;
    if (!section || !heading || !grid) return;

    const cells = grid.querySelectorAll<HTMLElement>('.gallery-cell');
    gsap.set(cells, { clipPath: 'inset(0 0 0% 0)', opacity: 1 });

    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        heading.children,
        { opacity: 0, y: 32 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: heading, start: 'top 88%' } }
      );

      ScrollTrigger.batch(cells, {
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { clipPath: 'inset(0 0 100% 0)', opacity: 1 },
            { clipPath: 'inset(0 0 0% 0)', duration: 1.1, stagger: 0.08, ease: 'power4.inOut' }
          );
        },
        start: 'top 88%',
        once: true,
      });

      const firstImg = grid.querySelector('.gallery-cell:first-child img') as HTMLElement;
      if (firstImg) {
        gsap.to(firstImg, {
          y: -50, ease: 'none',
          scrollTrigger: {
            trigger: grid, start: 'top bottom', end: 'bottom top', scrub: 1.5,
          },
        });
      }
    }, section);

    return () => ctx.revert();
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
        {gallery.map((g) => (
          <div
            key={g.img}
            className={`gallery-cell overflow-hidden rounded-xl2 ${g.cls}`}
          >
            <img
              src={g.img}
              alt={g.alt}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
