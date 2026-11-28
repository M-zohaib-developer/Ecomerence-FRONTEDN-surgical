import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

export default function Hero() {
  const { t } = useContent('home');
  const sectionRef  = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const imageRef    = useRef<HTMLImageElement>(null);
  const overlayRef  = useRef<HTMLDivElement>(null);
  const eyebrowRef  = useRef<HTMLParagraphElement>(null);
  const line1Ref    = useRef<HTMLSpanElement>(null);
  const line2Ref    = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef      = useRef<HTMLDivElement>(null);
  const scrollRef   = useRef<HTMLDivElement>(null);
  const reduced     = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (reduced) {
      gsap.set([
        imageWrapRef.current, imageRef.current, overlayRef.current,
        eyebrowRef.current, line1Ref.current, line2Ref.current,
        subtitleRef.current, ctaRef.current, scrollRef.current,
      ], { clearProps: 'all' });
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(imageWrapRef.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'power4.inOut' }, 0)
        .fromTo(imageRef.current, { scale: 1.12 }, { scale: 1, duration: 2.0, ease: 'power3.out' }, 0)
        .fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 1.0 }, 0.5)
        .fromTo(eyebrowRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, 0.9)
        .fromTo(line1Ref.current, { opacity: 0, y: 48, skewY: 2 }, { opacity: 1, y: 0, skewY: 0, duration: 0.9 }, 1.1)
        .fromTo(line2Ref.current, { opacity: 0, y: 48, skewY: 2 }, { opacity: 1, y: 0, skewY: 0, duration: 0.9 }, 1.26)
        .fromTo(subtitleRef.current, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.8 }, 1.55)
        .fromTo(ctaRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.7 }, 1.75)
        .fromTo(scrollRef.current, { opacity: 0 }, { opacity: 1, duration: 1.0 }, 2.1);
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const wrap    = imageWrapRef.current;
    if (!section || !wrap) return;

    let raf = 0;
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    const strength = 18;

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

  const heroImage = t('hero', 'image', 'https://images.unsplash.com/photo-1631815587646-b85a1bb027e1?w=1920&auto=format&fit=crop&q=80');

  return (
    <section ref={sectionRef} className="relative flex min-h-[94vh] items-end overflow-hidden bg-walnut">
      <div ref={imageWrapRef} className="absolute inset-[-5%] will-change-transform" style={{ clipPath: 'inset(0 0 100% 0)' }}>
        <img ref={imageRef} src={heroImage} alt="Hero" className="h-full w-full object-cover" fetchpriority="high" decoding="async" />
      </div>

      <div ref={overlayRef} className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/30 to-charcoal/15" style={{ opacity: 0 }} />

      <div className="pointer-events-none absolute inset-0 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`, backgroundSize: '200px 200px' }} />

      <div className="container-editorial relative z-10 pb-20 pt-44 sm:pb-24 lg:pb-32">
        <div className="max-w-[720px]">
          <p ref={eyebrowRef} className="eyebrow text-copper-light" style={{ opacity: 0 }}>
            {t('hero', 'eyebrow', 'Professional Surgical Instruments · Est. 2014')}
          </p>

          <h1 className="mt-5 font-display font-medium leading-[1.03] text-ivory">
            <span ref={line1Ref} className="block text-5xl sm:text-7xl lg:text-[5.5rem]" style={{ opacity: 0 }}>
              {t('hero', 'line1', 'Precision,')}
            </span>
            <span ref={line2Ref} className="block italic text-cream text-5xl sm:text-7xl lg:text-[5.5rem]" style={{ opacity: 0 }}>
              {t('hero', 'line2', 'in every cut.')}
            </span>
          </h1>

          <p ref={subtitleRef} className="mt-7 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg" style={{ opacity: 0 }}>
            {t('hero', 'subtitle', 'Surgical instruments crafted from premium German stainless steel — precision-ground, rigorously tested, trusted by surgeons worldwide.')}
          </p>

          <div ref={ctaRef} className="mt-10 flex flex-wrap items-center gap-4" style={{ opacity: 0 }}>
            <Link to="/shop" className="group btn-light relative overflow-hidden">
              <span className="relative z-10 flex items-center gap-2">
                {t('hero', 'cta1', 'Shop Instruments')}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </Link>
            <Link to="/craftsmanship" className="btn border border-ivory/40 text-ivory backdrop-blur-sm hover:bg-ivory/10 transition-all duration-300">
              {t('hero', 'cta2', 'Our Quality')}
            </Link>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="absolute bottom-10 right-8 z-10 hidden lg:flex flex-col items-center gap-2" style={{ opacity: 0 }} aria-hidden>
        <span className="text-[10px] uppercase tracking-widest2 text-ivory/50 [writing-mode:vertical-lr]">Scroll</span>
        <div className="relative h-14 w-px bg-ivory/20 overflow-hidden">
          <div className="absolute top-0 left-0 w-full bg-copper animate-scroll-line" />
        </div>
      </div>

      <div className="absolute bottom-10 left-0 z-10 hidden container-editorial lg:flex items-end">
        <div className="flex items-center gap-6 text-ivory/50 text-xs">
          <div className="flex flex-col"><span className="font-display text-2xl text-ivory font-medium">40+</span><span>Countries</span></div>
          <div className="w-px h-8 bg-ivory/20" />
          <div className="flex flex-col"><span className="font-display text-2xl text-ivory font-medium">∞</span><span>Warranty</span></div>
          <div className="w-px h-8 bg-ivory/20" />
          <div className="flex flex-col"><span className="font-display text-2xl text-ivory font-medium">ISO</span><span>Certified</span></div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 lg:hidden text-ivory/60 anim-floaty" aria-hidden>
        <ChevronDown className="h-6 w-6" />
      </div>
    </section>
  );
}
