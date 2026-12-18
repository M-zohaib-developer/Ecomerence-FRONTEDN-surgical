import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useImageReveal } from '@/hooks/useImageReveal';
import { useContent } from '@/lib/useContent';
import { optimizeImg } from '@/lib/img';

export default function CraftStory() {
  const { t, loading: contentLoading } = useContent('home');
  const sectionRef    = useRef<HTMLElement>(null);
  const imageWrapRef  = useRef<HTMLDivElement>(null);
  const floatWrapRef  = useRef<HTMLDivElement>(null);
  const textColRef    = useRef<HTMLDivElement>(null);
  const statsRef      = useRef<HTMLDivElement>(null);

  // Image element refs for cover animation
  const mainImgRef    = useRef<HTMLImageElement>(null);
  const mainCoverRef  = useRef<HTMLDivElement>(null);
  const floatImgRef   = useRef<HTMLImageElement>(null);
  const floatCoverRef = useRef<HTMLDivElement>(null);

  const reduced = useReducedMotion();

  // Main image: cover-sheet uncover + parallax
  useImageReveal(
    { imgRef: mainImgRef, coverRef: mainCoverRef, containerRef: imageWrapRef },
    { variant: 'cover', duration: 1.3, triggerStart: 'top 82%', parallax: true, parallaxAmount: -40 }
  );

  // Float thumbnail: cover-sheet with slight delay
  useImageReveal(
    { imgRef: floatImgRef, coverRef: floatCoverRef, containerRef: floatWrapRef },
    { variant: 'cover', duration: 0.95, delay: 0.2, triggerStart: 'top 72%' }
  );

  // Text stack + stats counters
  useEffect(() => {
    const section  = sectionRef.current;
    const textCol  = textColRef.current;
    const stats    = statsRef.current;
    if (!section || !textCol || !stats || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        textCol.children,
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.14, ease: 'power3.out',
          scrollTrigger: { trigger: textCol, start: 'top 85%' } }
      );
      gsap.fromTo(
        stats.querySelectorAll('.stat-item'),
        { opacity: 0, y: 24, scale: 0.93 },
        { opacity: 1, y: 0, scale: 1, duration: 0.72, stagger: 0.1,
          ease: 'back.out(1.5)',
          scrollTrigger: { trigger: stats, start: 'top 88%' } }
      );
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  const mainImg  = t('craftStory', 'image',
    '/uploads/library/instrument-tray-blue.webp');
  const floatImg = t('craftStory', 'floatImage',
    '/uploads/library/scissors-single-grey.webp');

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-surface py-20 lg:py-32">
      {/* Noise grain */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: '200px 200px',
        }}
      />

      <div className="container-editorial grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

        {/* ── Image column ── */}
        <div className="relative">

          {/* Main image with cover-sheet wrapper */}
          <div ref={imageWrapRef} className="relative overflow-hidden rounded-xl2">
            {/* Cover plane — slides right to reveal image */}
            <div
              ref={mainCoverRef}
              className="absolute inset-0 z-10 pointer-events-none"
              style={{ backgroundColor: 'rgb(var(--rgb-surface-alt))' }}
              aria-hidden="true"
            />
            <img
              ref={mainImgRef}
              src={contentLoading ? undefined : optimizeImg(mainImg, 1000)}
              alt="Surgical instrument craftsmanship"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>

          {/* Float thumbnail with its own cover */}
          <div
            ref={floatWrapRef}
            className="absolute -bottom-8 -right-4 hidden w-52 overflow-hidden rounded-xl2 border-4 border-surface shadow-lifted sm:block lg:-right-10 lg:w-64"
          >
            <div
              ref={floatCoverRef}
              className="absolute inset-0 z-10 pointer-events-none"
              style={{ backgroundColor: 'rgb(var(--rgb-primary))' }}
              aria-hidden="true"
            />
            <img
              ref={floatImgRef}
              src={contentLoading ? undefined : optimizeImg(floatImg, 600)}
              alt="Instrument detail"
              loading="lazy"
              className="aspect-square w-full object-cover"
            />
          </div>
        </div>

        {/* ── Text column ── */}
        <div ref={textColRef} className="flex flex-col gap-0">
          <p className="eyebrow text-accent">{t('craftStory', 'eyebrow', 'Our Quality')}</p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-ink sm:text-5xl lg:text-[3.4rem]">
            {t('craftStory', 'title', 'Precision made, for precision work.')}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted">
            {t('craftStory', 'body',
              'Every SurgiPro instrument begins as premium German stainless steel, forged and precision-ground by experienced craftsmen. Each piece undergoes rigorous quality inspection before it earns our mark.')}
          </p>

          <div ref={statsRef} className="mt-10 grid gap-8 sm:grid-cols-3">
            <div className="stat-item">
              <p className="font-display text-3xl text-accent">100%</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">Medical-grade stainless steel, certified and tested</p>
            </div>
            <div className="stat-item">
              <p className="font-display text-3xl text-accent">∞</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">Lifetime warranty on every instrument we make</p>
            </div>
            <div className="stat-item">
              <p className="font-display text-3xl text-accent">134°C</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">Fully autoclavable — tested for 1000+ cycles</p>
            </div>
          </div>

          <Link to="/craftsmanship" className="btn-primary mt-10 self-start">
            {t('craftStory', 'cta', 'Inside Our Process')}
          </Link>
        </div>
      </div>
    </section>
  );
}
