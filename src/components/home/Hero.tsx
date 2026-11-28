import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ShieldCheck } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

/**
 * Premium Hero — editorial left-right split.
 *
 * LEFT  : eyebrow → huge Fraunces display headline (two lines, second italic)
 *         → lede → CTAs (Primary accent + Ghost) → trust stats (3-up)
 * RIGHT : large portrait-aspect image with floating ISO 13485 badge
 *         + subtle corner tag and animated reveal
 *
 * Preserves the GSAP timeline + mouse parallax + CMS `t()` integration
 * so admin can override every string + image via /api/admin/content.
 */
export default function Hero() {
  const { t } = useContent('home');
  const sectionRef   = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef     = useRef<HTMLImageElement>(null);
  const badgeRef     = useRef<HTMLDivElement>(null);
  const eyebrowRef   = useRef<HTMLParagraphElement>(null);
  const line1Ref     = useRef<HTMLSpanElement>(null);
  const line2Ref     = useRef<HTMLSpanElement>(null);
  const subtitleRef  = useRef<HTMLParagraphElement>(null);
  const ctaRef       = useRef<HTMLDivElement>(null);
  const statsRef     = useRef<HTMLDivElement>(null);
  const scrollRef    = useRef<HTMLDivElement>(null);
  const reduced      = useReducedMotion();

  /* ─── Entry timeline ─── */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reduced) {
      gsap.set([
        imageWrapRef.current, imageRef.current, badgeRef.current,
        eyebrowRef.current, line1Ref.current, line2Ref.current,
        subtitleRef.current, ctaRef.current, statsRef.current, scrollRef.current,
      ], { clearProps: 'all' });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(imageWrapRef.current,
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'power4.inOut' }, 0)
        .fromTo(imageRef.current,
          { scale: 1.12 },
          { scale: 1, duration: 1.9, ease: 'power3.out' }, 0)
        .fromTo(badgeRef.current,
          { opacity: 0, y: 24, scale: 0.9 },
          { opacity: 1, y: 0,  scale: 1, duration: 0.7 }, 1.0)
        .fromTo(eyebrowRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0,  duration: 0.6 }, 0.6)
        .fromTo(line1Ref.current,
          { opacity: 0, y: 48 },
          { opacity: 1, y: 0,  duration: 0.85 }, 0.75)
        .fromTo(line2Ref.current,
          { opacity: 0, y: 48 },
          { opacity: 1, y: 0,  duration: 0.85 }, 0.90)
        .fromTo(subtitleRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0,  duration: 0.7 }, 1.15)
        .fromTo(ctaRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0,  duration: 0.6 }, 1.35)
        .fromTo(statsRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0,  duration: 0.6 }, 1.55)
        .fromTo(scrollRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.8 }, 1.9);
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  /* ─── Mouse parallax (desktop only, no reduced-motion) ─── */
  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const wrap    = imageWrapRef.current;
    if (!section || !wrap) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let raf = 0;
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    const strength = 12;

    const onMove = (e: MouseEvent) => {
      targetX = (e.clientX / window.innerWidth  - 0.5) * strength;
      targetY = (e.clientY / window.innerHeight - 0.5) * strength;
    };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    const tick = () => {
      currentX = lerp(currentX, targetX, 0.06);
      currentY = lerp(currentY, targetY, 0.06);
      gsap.set(wrap, { x: currentX, y: currentY });
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf); };
  }, [reduced]);

  /* ─── Content (all CMS-driven with fallbacks) ─── */
  const heroImage = t('hero', 'image',
    'https://images.unsplash.com/photo-1631815587646-b85a1bb027e1?w=1920&auto=format&fit=crop&q=80');
  const eyebrow   = t('hero', 'eyebrow',   'Professional Surgical Instruments · Est. 2014');
  const line1     = t('hero', 'line1',     'Precision');
  const line2     = t('hero', 'line2',     'in every cut.');
  const subtitle  = t('hero', 'subtitle',
    'Surgical instruments crafted from premium German stainless steel — precision-ground, rigorously tested, trusted by surgeons worldwide.');
  const cta1      = t('hero', 'cta1',      'Shop Instruments');
  const cta2      = t('hero', 'cta2',      'Our Quality');

  const badgeTitle = t('hero', 'badgeTitle', 'ISO 13485 Certified');
  const badgeSub   = t('hero', 'badgeSub',   'Medical device quality');

  const stat1num = t('hero', 'stat1_number', '40+');
  const stat1lbl = t('hero', 'stat1_label',  'Countries served');
  const stat2num = t('hero', 'stat2_number', '1,200+');
  const stat2lbl = t('hero', 'stat2_label',  'Instruments');
  const stat3num = t('hero', 'stat3_number', '25yr');
  const stat3lbl = t('hero', 'stat3_label',  'Warranty');

  return (
    <section
      ref={sectionRef}
      className="relative bg-surface overflow-hidden"
      aria-label="SurgiPro — professional surgical instruments"
    >
      <div className="container-editorial relative pt-10 pb-20 lg:pt-16 lg:pb-28">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-16 xl:gap-20">

          {/* ═══ LEFT: Copy ═══ */}
          <div className="relative">
            <p ref={eyebrowRef} className="eyebrow" style={{ opacity: 0 }}>
              {eyebrow}
            </p>

            <h1 className="mt-6 font-display font-medium text-ink leading-[0.98] tracking-tightest">
              <span ref={line1Ref} className="block text-[48px] sm:text-[72px] lg:text-[88px]" style={{ opacity: 0 }}>
                {line1}
              </span>
              <span ref={line2Ref} className="block italic text-primary text-[48px] sm:text-[72px] lg:text-[88px]" style={{ opacity: 0, fontWeight: 400 }}>
                {line2}
              </span>
            </h1>

            <p ref={subtitleRef} className="mt-7 max-w-[500px] text-[16px] sm:text-[17px] leading-[1.6] text-muted" style={{ opacity: 0 }}>
              {subtitle}
            </p>

            <div ref={ctaRef} className="mt-10 flex flex-wrap items-center gap-3" style={{ opacity: 0 }}>
              <Link to="/shop" className="group btn-accent">
                <span>{cta1}</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link to="/craftsmanship" className="btn-ghost">
                {cta2}
              </Link>
            </div>

            {/* Trust stats */}
            <div
              ref={statsRef}
              className="mt-14 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-6"
              style={{ opacity: 0 }}
            >
              {[
                [stat1num, stat1lbl],
                [stat2num, stat2lbl],
                [stat3num, stat3lbl],
              ].map(([num, lbl]) => (
                <div key={lbl}>
                  <div className="font-display text-[28px] sm:text-[32px] font-semibold text-primary leading-none" style={{ letterSpacing: '-0.02em' }}>
                    {num}
                  </div>
                  <div className="mt-2 font-mono text-[10.5px] uppercase tracking-widest2 text-muted">
                    {lbl}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ═══ RIGHT: Visual ═══ */}
          <div className="relative">
            <div
              ref={imageWrapRef}
              className="relative aspect-[4/5] overflow-hidden rounded-xl2 border border-line shadow-dramatic surgical-img-adjust"
              style={{ clipPath: 'inset(0 0 100% 0)' }}
            >
              <img
                ref={imageRef}
                src={heroImage}
                alt={t('hero', 'imageAlt', 'Surgical instruments on sterile tray')}
                className="absolute inset-0 h-full w-full object-cover will-change-transform"
                fetchpriority="high"
                decoding="async"
              />
              {/* Subtle gradient at bottom for badge legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Floating ISO badge */}
            <div
              ref={badgeRef}
              className="absolute left-6 bottom-6 flex items-center gap-3 rounded-xl2 bg-surface px-4 py-3 shadow-lifted border border-line"
              style={{ opacity: 0 }}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-accent text-on-accent">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="font-semibold text-[13px] text-ink">{badgeTitle}</p>
                <p className="font-mono text-[10.5px] uppercase tracking-widest2 text-muted">{badgeSub}</p>
              </div>
            </div>

            {/* Corner meta chip */}
            <div className="absolute top-6 right-6 inline-flex items-center gap-1.5 rounded-full bg-primary/90 backdrop-blur-sm px-3 py-1.5 text-[10.5px] font-mono uppercase tracking-widest2 text-on-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
              In stock · ready to ship
            </div>
          </div>
        </div>

        {/* Scroll indicator (desktop) */}
        <div
          ref={scrollRef}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden lg:flex flex-col items-center gap-2 text-muted"
          style={{ opacity: 0 }}
          aria-hidden
        >
          <span className="font-mono text-[10px] uppercase tracking-widest2">Scroll</span>
          <ChevronDown className="h-4 w-4 anim-floaty" />
        </div>
      </div>
    </section>
  );
}
