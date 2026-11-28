import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

export default function About() {
  const { t, content } = useContent('about');
  const heroRef    = useRef<HTMLElement>(null);
  const pillarsRef = useRef<HTMLElement>(null);
  const quoteRef   = useRef<HTMLElement>(null);
  const reduced    = useReducedMotion();

  const PILLARS = [
    {
      title: t('pillar_1', 'title', 'Medical-Grade Steel'),
      text:  t('pillar_1', 'text', 'Every instrument is forged from certified AISI 420 German stainless steel for superior hardness and corrosion resistance.'),
      img:   t('pillar_1', 'image', 'https://images.unsplash.com/photo-1583912267550-d6c2b51d0bb0?w=1000&auto=format&fit=crop&q=80'),
    },
    {
      title: t('pillar_2', 'title', 'Precision Crafted'),
      text:  t('pillar_2', 'text', 'A team of skilled craftsmen forges, grinds, and finishes every instrument in our facility.'),
      img:   t('pillar_2', 'image', 'https://images.unsplash.com/photo-1578496781985-452d4a934d50?w=1000&auto=format&fit=crop&q=80'),
    },
    {
      title: t('pillar_3', 'title', 'Built to Last'),
      text:  t('pillar_3', 'text', 'Rigorous quality testing and lifetime warranty — because surgical instruments must never fail.'),
      img:   t('pillar_3', 'image', 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1000&auto=format&fit=crop&q=80'),
    },
  ];

  const STATS = [
    { n: t('stats', 'stat1_number', '40+'), label: t('stats', 'stat1_label', 'Countries served worldwide') },
    { n: t('stats', 'stat2_number', '500+'), label: t('stats', 'stat2_label', 'Instrument types in catalog') },
    { n: t('stats', 'stat3_number', '10K+'), label: t('stats', 'stat3_label', 'Instruments shipped monthly') },
  ];

  useEffect(() => {
    const hero    = heroRef.current;
    const pillars = pillarsRef.current;
    const quote   = quoteRef.current;
    if (!hero || !pillars || !quote) return;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        hero.querySelectorAll('.hero-line'),
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.14, ease: 'power3.out' }
      );
      gsap.fromTo(
        pillars.querySelectorAll('.pillar-card'),
        { opacity: 0, y: 50 },
        {
          opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: pillars, start: 'top 82%' },
        }
      );
      gsap.fromTo(
        quote.querySelectorAll('.quote-line'),
        { opacity: 0, y: 30 },
        {
          opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: quote, start: 'top 85%' },
        }
      );
    });

    return () => ctx.revert();
  }, [reduced]);

  return (
    <>
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative flex min-h-[380px] items-center overflow-hidden bg-[#1C0E07] md:min-h-[420px]"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${t('hero', 'image', 'https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=1600&auto=format&fit=crop&q=80')}')` }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #1C0E07 0%, rgba(28,14,7,0.92) 38%, rgba(28,14,7,0.55) 62%, rgba(28,14,7,0.0) 100%)' }} />
        <div className="relative z-10 px-6 py-20 md:px-12 lg:px-20">
          <div className="max-w-xl">
            <div className="hero-line mb-5 flex items-center gap-5">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D58A5B]">{t('hero', 'eyebrow', 'About SurgiPro')}</span>
              <span className="h-px w-20 bg-[#A76B46]/60" />
            </div>
            <h1 className="hero-line font-display text-6xl font-medium leading-none text-[#F8F1E7] md:text-7xl lg:text-8xl" dangerouslySetInnerHTML={{ __html: t('hero', 'title', 'A forge before<br class="hidden sm:block" /> it was a brand.') }} />
            <p className="hero-line mt-5 max-w-sm text-sm leading-7 text-[#D7C8B8] md:text-base">
              {t('hero', 'subtitle', 'SurgiPro began in 2014 in Sialkot, Pakistan — the world capital of surgical instrument manufacturing. Today we serve hospitals in 40+ countries with the same commitment to precision.')}
            </p>
            <a
              href="#story"
              className="hero-line group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-7 py-3 text-sm font-medium text-[#E59A65] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white"
            >
              {t('hero', 'cta', 'Our Story')}
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section ref={pillarsRef} className="container-editorial py-20 lg:py-28">
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map((p) => (
            <article
              key={p.title}
              className="pillar-card group overflow-hidden rounded-xl2 bg-white border border-walnut/10 shadow-soft"
            >
              <div className="overflow-hidden">
                <img
                  src={p.img}
                  alt={p.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-7">
                <h2 className="font-display text-xl text-walnut">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{p.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-cream py-16 lg:py-20">
        <div className="container-editorial grid gap-10 sm:grid-cols-3 text-center">
          {STATS.map((s) => (
            <div key={s.n}>
              <p className="font-display text-5xl font-medium text-copper">{s.n}</p>
              <p className="mt-2 text-sm text-charcoal/60">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quote */}
      <section ref={quoteRef} className="bg-ivory py-20 lg:py-28">
        <div className="container-editorial text-center max-w-3xl mx-auto">
          <p className="quote-line font-display text-3xl sm:text-4xl font-medium text-walnut leading-snug">
            "{t('quote', 'text', "We don't count what we make. We count the surgeries our instruments help succeed.")}"
          </p>
          <p className="quote-line mt-5 text-sm text-charcoal/55">{t('quote', 'author', 'Uzair Ahmad — Founder')}</p>
          <div className="quote-line mt-10">
            <Link to="/shop" className="btn-primary">Shop Instruments</Link>
          </div>
        </div>
      </section>
    </>
  );
}
