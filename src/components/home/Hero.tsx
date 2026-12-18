import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, ShieldCheck, Play } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import { optimizeImg, imgSrcSet } from '@/lib/img';

/**
 * Premium Video Hero — full-bleed cinematic layout.
 *
 * Layout: fullscreen video background → dark gradient overlay → 
 *         centre-left text stack (eyebrow → headline → subtitle → CTAs → stats)
 *         → floating ISO badge (bottom-left) → "In Stock" chip (top-right)
 *         → scroll indicator (bottom-centre)
 *
 * Video: autoplay muted loop playsInline, loaded via IntersectionObserver.
 *        Falls back to CMS hero image if video unavailable or errors.
 *
 * CMS: every string, the video URL, and the fallback image come from
 *      useContent('home') so admin can override without code changes.
 */
export default function Hero() {
  const { t, loading: contentLoading } = useContent('home');
  const reduced = useReducedMotion();

  /* ── Refs ── */
  const sectionRef  = useRef<HTMLElement>(null);
  const videoRef    = useRef<HTMLVideoElement>(null);
  const eyebrowRef  = useRef<HTMLParagraphElement>(null);
  const line1Ref    = useRef<HTMLSpanElement>(null);
  const line2Ref    = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef      = useRef<HTMLDivElement>(null);
  const statsRef    = useRef<HTMLDivElement>(null);
  const badgeRef    = useRef<HTMLDivElement>(null);
  const scrollRef   = useRef<HTMLDivElement>(null);

  /* ── Video lazy-load & autoplay ── */
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          video.load();
          video.play().catch(() => {
            // Autoplay blocked (user setting or low-power mode) — poster shows
          });
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  /* ── Entry timeline ── */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reduced) {
      gsap.set(
        [eyebrowRef.current, line1Ref.current, line2Ref.current,
         subtitleRef.current, ctaRef.current, statsRef.current,
         badgeRef.current, scrollRef.current],
        { clearProps: 'all' }
      );
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      // Stagger the text stack upward, starting almost immediately
      tl.fromTo(eyebrowRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.65 }, 0.05)
        .fromTo(line1Ref.current,
          { opacity: 0, y: 56 },
          { opacity: 1, y: 0, duration: 0.9 }, 0.14)
        .fromTo(line2Ref.current,
          { opacity: 0, y: 56 },
          { opacity: 1, y: 0, duration: 0.9 }, 0.22)
        .fromTo(subtitleRef.current,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.7 }, 0.35)
        .fromTo(ctaRef.current,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.6 }, 0.45)
        .fromTo(statsRef.current,
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.6 }, 0.55)
        .fromTo(badgeRef.current,
          { opacity: 0, y: 20, scale: 0.92 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: 'back.out(1.4)' }, 0.6)
        .fromTo(scrollRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.8 }, 0.8);
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  /* ── CMS content with fallbacks ── */
  const videoSrc   = t('hero', 'videoSrc', '');
  // Wait for CMS content before choosing the image, so we never download the default and then the real one
  const heroRaw    = contentLoading ? '' : t('hero', 'image',
    '/uploads/library/instrument-tray-gauze.webp');
  const heroImage  = optimizeImg(heroRaw, 1600);
  const imageAlt   = t('hero', 'imageAlt', '');   // Website Content → Hero → Image Alt Text (empty = decorative)
  const eyebrow    = t('hero', 'eyebrow',  'Professional Surgical Instruments · Est. 2014');
  const line1      = t('hero', 'line1',    'Precision');
  const line2      = t('hero', 'line2',    'in every cut.');
  const subtitle   = t('hero', 'subtitle',
    'Surgical instruments crafted from premium German stainless steel — precision-ground, rigorously tested, trusted by surgeons worldwide.');
  const cta1       = t('hero', 'cta1',     'Shop Instruments');
  const cta2       = t('hero', 'cta2',     'Our Quality');

  const badgeTitle = t('hero', 'badgeTitle', 'ISO 13485 Certified');
  const badgeSub   = t('hero', 'badgeSub',   'Medical device quality');

  const stat1num   = t('hero', 'stat1_number', '40+');
  const stat1lbl   = t('hero', 'stat1_label',  'Countries served');
  const stat2num   = t('hero', 'stat2_number', '1,200+');
  const stat2lbl   = t('hero', 'stat2_label',  'Instruments');
  const stat3num   = t('hero', 'stat3_number', '25yr');
  const stat3lbl   = t('hero', 'stat3_label',  'Warranty');

  /* Whether we have a real video URL to attempt */
  const hasVideo = videoSrc.length > 4;

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[72vh] overflow-hidden"
      style={{ backgroundColor: 'rgb(var(--rgb-footer))' }}
      aria-label="SurgiPro — professional surgical instruments"
    >
      {/* ── Background layer ── */}

      {/* Video (shown when videoSrc is provided) */}
      {hasVideo && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-cover"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={heroImage}
          aria-hidden="true"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

      {/* Still image (always present — covers before video loads, or when no video) */}
      {heroImage && (
        <img
          src={heroImage}
          srcSet={imgSrcSet(heroRaw, [800, 1200, 1600, 2000])}
          sizes="100vw"
          alt={imageAlt}
          aria-hidden={imageAlt ? undefined : true}
          {...{ fetchpriority: "high" } /* lowercase: React 18 has no fetchPriority prop */}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center surgical-img-adjust"
        />
      )}

      {/* Gradient overlays — dark on left for text, fade to transparent on right */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(100deg, rgba(5,15,25,0.88) 0%, rgba(5,15,25,0.72) 40%, rgba(5,15,25,0.42) 70%, rgba(5,15,25,0.18) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Bottom fade for scroll indicator readability */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: 'linear-gradient(to top, rgba(5,15,25,0.55) 0%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      {/* ── Content ── */}
      <div className="relative z-10 container-editorial min-h-[72vh] flex flex-col justify-center py-12 sm:py-14 lg:py-20 2xl:py-24">
        <div className="max-w-[680px]">

          {/* Eyebrow */}
          <p
            ref={eyebrowRef}
            className="inline-flex items-center gap-3 font-mono text-[11px] font-medium uppercase tracking-widest3 text-white/60"
            style={{ opacity: reduced ? 1 : 0 }}
          >
            <span className="h-px w-6 bg-current" />
            {eyebrow}
          </p>

          {/* Headline */}
          <h1 className="mt-5 font-display font-medium leading-[0.96] tracking-tightest">
            <span
              ref={line1Ref}
              className="block text-[46px] text-white sm:text-[64px] lg:text-[68px] xl:text-[72px] 2xl:text-[80px]"
              style={{ opacity: reduced ? 1 : 0 }}
            >
              {line1}
            </span>
            <span
              ref={line2Ref}
              /* Colour + weight live in classes: the reduced-motion path clears inline styles. */
              className="block italic font-normal text-accent text-[46px] sm:text-[64px] lg:text-[68px] xl:text-[72px] 2xl:text-[80px]"
              style={{ opacity: reduced ? 1 : 0 }}
            >
              {line2}
            </span>
          </h1>

          {/* Subtitle */}
          <p
            ref={subtitleRef}
            className="mt-5 max-w-[520px] text-[15.5px] sm:text-[17px] leading-[1.65] text-white/70"
            style={{ opacity: reduced ? 1 : 0 }}
          >
            {subtitle}
          </p>

          {/* CTAs */}
          <div
            ref={ctaRef}
            className="mt-6 flex flex-wrap items-center gap-3"
            style={{ opacity: reduced ? 1 : 0 }}
          >
            <Link
              to="/shop"
              className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[14px] font-semibold transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
              style={{
                backgroundColor: 'rgb(var(--rgb-accent))',
                color: 'rgb(var(--rgb-on-accent))',
              }}
            >
              {cta1}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              to="/craftsmanship"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-[14px] font-medium text-white/90 backdrop-blur-sm transition-all duration-300 hover:border-white/60 hover:bg-white/10"
            >
              <Play className="h-3.5 w-3.5" />
              {cta2}
            </Link>
          </div>

          {/* Trust stats */}
          <div
            ref={statsRef}
            className="mt-6 grid max-w-md grid-cols-3 gap-6 border-t border-white/20 pt-4"
            style={{ opacity: reduced ? 1 : 0 }}
          >
            {[
              [stat1num, stat1lbl],
              [stat2num, stat2lbl],
              [stat3num, stat3lbl],
            ].map(([num, lbl]) => (
              <div key={lbl}>
                <div
                  className="font-display text-[26px] sm:text-[30px] font-semibold text-white leading-none"
                  style={{ letterSpacing: '-0.02em' }}
                >
                  {num}
                </div>
                <div className="mt-2 font-mono text-[10px] uppercase tracking-widest2 text-white/50">
                  {lbl}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Floating ISO badge (bottom-left) ── */}
      <div
        ref={badgeRef}
        className="absolute right-6 bottom-8 lg:right-12 lg:bottom-12 z-20 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md shadow-xl hidden sm:flex"
        style={{ opacity: reduced ? 1 : 0 }}
      >
        <span
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
          style={{ backgroundColor: 'rgb(var(--rgb-accent))' }}
        >
          <ShieldCheck className="h-4.5 w-4.5 text-white" style={{ width: 18, height: 18 }} />
        </span>
        <div className="leading-tight">
          <p className="text-[13px] font-semibold text-white">{badgeTitle}</p>
          <p className="font-mono text-[10px] uppercase tracking-widest2 text-white/80">{badgeSub}</p>
        </div>
      </div>

      {/* ── "In stock" chip (top-right) ── */}
      <div className="absolute top-6 right-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10.5px] font-mono uppercase tracking-widest2 text-white/80 backdrop-blur-sm">
        <span
          className="h-1.5 w-1.5 rounded-full animate-pulse"
          style={{ backgroundColor: 'rgb(var(--rgb-accent))' }}
        />
        In stock · ready to ship
      </div>

      {/* ── Scroll indicator (bottom-centre) ── */}
      <div
        ref={scrollRef}
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 hidden lg:flex flex-col items-center gap-2 text-white/40"
        style={{ opacity: reduced ? 1 : 0 }}
        aria-hidden
      >
        <span className="font-mono text-[10px] uppercase tracking-widest2">Scroll</span>
        <ChevronDown className="h-4 w-4 anim-floaty" />
      </div>
    </section>
  );
}
