import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Award, RotateCcw, ShieldCheck, Truck, ArrowRight } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import { optimizeImg } from '@/lib/img';
import { useImageReveal } from '@/hooks/useImageReveal';

/**
 * WhyUs — compact combined section replacing CraftStory + StatsBand + PromisesBar + Process.
 *
 * Layout: left image column (with cover-sheet reveal) | right content column
 *   - eyebrow + heading + 1-line body
 *   - 4 promise pills (icon + text) in 2×2 grid
 *   - 3 mini stats inline
 *   - CTA button
 */
export default function WhyUs() {
  const { t, loading: contentLoading } = useContent('home');
  const reduced = useReducedMotion();

  const sectionRef   = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imgRef       = useRef<HTMLImageElement>(null);
  const coverRef     = useRef<HTMLDivElement>(null);
  const textRef      = useRef<HTMLDivElement>(null);
  const pillsRef     = useRef<HTMLDivElement>(null);
  const statsRef     = useRef<HTMLDivElement>(null);

  /* Cover-sheet image reveal */
  useImageReveal(
    { imgRef, coverRef, containerRef: imageWrapRef },
    { variant: 'cover', duration: 1.2, triggerStart: 'top 82%' }
  );

  /* Text stack + pills + stats stagger */
  useEffect(() => {
    const text  = textRef.current;
    const pills = pillsRef.current;
    const stats = statsRef.current;
    if (!text || !pills || !stats || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        text.children,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.75, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: text, start: 'top 86%', once: true } }
      );
      gsap.fromTo(
        pills.children,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: pills, start: 'top 88%', once: true } }
      );
      gsap.fromTo(
        stats.children,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: stats, start: 'top 90%', once: true } }
      );
    }, sectionRef.current!);

    return () => ctx.revert();
  }, [reduced]);

  const img = t('craftStory', 'image',
    '/uploads/library/scissors-tray-row.webp');

  const PROMISES = [
    { Icon: Truck,       title: t('promises', 'promise1_title', 'Free Worldwide Shipping'),  text: t('promises', 'promise1_text', 'On orders over $500') },
    { Icon: ShieldCheck, title: t('promises', 'promise2_title', 'ISO 13485 Certified'),       text: t('promises', 'promise2_text', 'Medical device quality standard') },
    { Icon: RotateCcw,   title: t('promises', 'promise3_title', '25-Year Warranty'),          text: t('promises', 'promise3_text', 'On every instrument we make') },
    { Icon: Award,       title: t('promises', 'promise4_title', 'CE & FDA Registered'),       text: t('promises', 'promise4_text', 'Compliant in EU, US & 40+ markets') },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden py-14 lg:py-20"
      style={{ background: 'rgb(var(--rgb-surface-alt))' }}
    >
      <div className="container-editorial grid items-center gap-10 lg:grid-cols-2 lg:gap-16">

        {/* ── Image column ── */}
        <div ref={imageWrapRef} className="relative overflow-hidden rounded-2xl order-2 lg:order-1">
          <div
            ref={coverRef}
            className="absolute inset-0 z-10 pointer-events-none"
            style={{ backgroundColor: 'rgb(var(--rgb-surface-alt))' }}
            aria-hidden="true"
          />
          <img
            ref={imgRef}
            src={contentLoading ? undefined : optimizeImg(img, 1000)}
            alt="SurgiPro precision craftsmanship"
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
          {/* Floating cert badge */}
          <div className="absolute bottom-4 left-4 flex items-center gap-2.5 rounded-xl border border-white/20 bg-black/50 px-4 py-2.5 backdrop-blur-md">
            <ShieldCheck className="h-4 w-4 text-accent shrink-0" />
            <div>
              <p className="text-[12px] font-semibold text-white">ISO 13485 Certified</p>
              <p className="text-[10px] font-mono uppercase tracking-widest text-white/55">Medical device quality</p>
            </div>
          </div>
        </div>

        {/* ── Text column ── */}
        <div className="order-1 lg:order-2">
          <div ref={textRef} className="flex flex-col gap-0">
            <p className="eyebrow text-accent">
              {t('craftStory', 'eyebrow', 'Why SurgiPro')}
            </p>
            <h2 className="mt-3 font-display text-[30px] sm:text-[38px] lg:text-[44px] font-medium text-ink tracking-tightest leading-[1.08]">
              {t('craftStory', 'title', 'Precision made, for precision work.')}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted max-w-[480px]">
              {t('craftStory', 'body',
                'Every SurgiPro instrument starts as premium German stainless steel — forged, ground, and tested to ISO 13485 before it earns our mark.')}
            </p>
          </div>

          {/* Promise pills 2×2 */}
          <div ref={pillsRef} className="mt-8 grid grid-cols-2 gap-3">
            {PROMISES.map(({ Icon, title, text }) => (
              <div
                key={title}
                className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 transition duration-200 hover:border-accent/40 hover:shadow-soft"
              >
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface-alt">
                  <Icon className="h-4 w-4 text-accent" />
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-ink leading-tight">{title}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted leading-snug">{text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Mini stats row */}
          <div ref={statsRef} className="mt-8 flex flex-wrap gap-6 border-t border-line pt-6">
            {[
              ['40+', 'Countries served'],
              ['1,200+', 'Instruments'],
              ['25yr', 'Warranty'],
            ].map(([num, lbl]) => (
              <div key={lbl}>
                <p className="font-display text-[26px] font-semibold text-accent leading-none">{num}</p>
                <p className="mt-1 font-mono text-[10.5px] uppercase tracking-widest text-muted">{lbl}</p>
              </div>
            ))}

            <Link
              to="/craftsmanship"
              className="ml-auto self-center inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-[13px] font-semibold text-on-primary transition hover:bg-primary-hover"
            >
              {t('craftStory', 'cta', 'Our Process')}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
