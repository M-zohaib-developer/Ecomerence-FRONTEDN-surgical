import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

export default function Craftsmanship() {
  const { t } = useContent('craftsmanship');
  const heroRef      = useRef<HTMLElement>(null);
  const stepsRef     = useRef<HTMLElement>(null);
  const workshopRef  = useRef<HTMLElement>(null);
  const reduced      = useReducedMotion();

  /* Saved admin fields are step_01 … step_06 (Website Content → Craftsmanship).
     Older code read step_1 … step_6, so admin edits were ignored; both are read now. */
  const step = (n: number, key: string, fallback: string) =>
    t(`step_${String(n).padStart(2, '0')}`, key, t(`step_${n}`, key, fallback));

  const STEPS = [
    { n: step(1, 'number', '01'), title: step(1, 'title', 'Steel Selection'),     text: step(1, 'text', 'We source certified medical-grade stainless steel from approved European mills. Each batch is tested for composition and hardness.') },
    { n: step(2, 'number', '02'), title: step(2, 'title', 'Die Forging'),       text: step(2, 'text', 'Steel blanks are heated to precise temperatures and drop-forged into shape, aligning grain structure for maximum strength.') },
    { n: step(3, 'number', '03'), title: step(3, 'title', 'Grinding & Filing'), text: step(3, 'text', 'CNC and hand grinding bring each instrument to final dimensions. Skilled craftsmen remove micro-burrs machines can miss.') },
    { n: step(4, 'number', '04'), title: step(4, 'title', 'Heat Treatment'),    text: step(4, 'text', 'Instruments are hardened and tempered to achieve the exact Rockwell hardness — hard enough to hold an edge, flexible enough not to snap.') },
    { n: step(5, 'number', '05'), title: step(5, 'title', 'Assembly & Finish'), text: step(5, 'text', 'Components are assembled, hinges set, and surfaces polished to a satin or mirror finish that resists corrosion.') },
    { n: step(6, 'number', '06'), title: step(6, 'title', 'Quality Testing'),   text: step(6, 'text', 'Every instrument is tested individually — jaw alignment, cutting performance, and autoclave endurance. Only then does it earn our mark.') },
  ];

  useEffect(() => {
    const hero     = heroRef.current;
    const steps    = stepsRef.current;
    const workshop = workshopRef.current;
    if (!hero || !steps || !workshop) return;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        hero.querySelectorAll('.hero-line'),
        { opacity: 0, y: 40 },
        { opacity: 1, y: 0, duration: 0.9, stagger: 0.13, ease: 'power3.out' }
      );
      gsap.fromTo(
        steps.querySelectorAll('.step-card'),
        { opacity: 0, y: 44 },
        {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: steps, start: 'top 82%' },
        }
      );
      const img = workshop.querySelector('.clip-img') as HTMLElement;
      if (img) {
        gsap.fromTo(
          img,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)', duration: 1.2, ease: 'power4.inOut',
            scrollTrigger: { trigger: workshop, start: 'top 80%' },
          }
        );
      }
      gsap.fromTo(
        workshop.querySelectorAll('.workshop-line'),
        { opacity: 0, y: 32 },
        {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out',
          scrollTrigger: { trigger: workshop, start: 'top 82%' },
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
        className="relative flex min-h-[380px] items-center overflow-hidden bg-footer md:min-h-[420px]"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${t('hero', 'image', '/uploads/library/instruments-rack-dark.webp')}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-footer via-footer/90 to-transparent" />
        <div className="container-editorial relative z-10 py-20">
          <div className="max-w-xl">
            <p className="hero-line eyebrow" style={{ color: 'rgb(var(--rgb-accent))' }}>
              {t('hero', 'eyebrow', 'Our Craftsmanship')}
            </p>
            <h1 className="hero-line mt-5 font-display text-[48px] font-medium leading-[0.98] tracking-tightest text-white sm:text-[64px] lg:text-[76px]" dangerouslySetInnerHTML={{ __html: t('hero', 'title', 'Six steps.<br class="hidden sm:block" /> No shortcuts.') }} />
            <p className="hero-line mt-5 max-w-sm text-[15px] leading-relaxed text-white/70 md:text-base">
              {t('hero', 'subtitle', 'From raw steel to sterile packaging, every SurgiPro instrument passes through the same rigorous process. This is how.')}
            </p>
            <a
              href="#process"
              className="hero-line btn-accent mt-8 inline-flex"
            >
              {t('hero', 'cta', 'See the Process')}
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* Steps grid */}
      <section ref={stepsRef} className="container-editorial py-20 lg:py-28">
        <div className="grid gap-x-14 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s) => (
            <article key={s.n} className="step-card border-t-2 border-accent/40 pt-6">
              <p className="font-display text-5xl text-accent/60">{s.n}</p>
              <h2 className="mt-4 font-display text-2xl text-ink">{s.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Workshop visit */}
      <section ref={workshopRef} className="bg-surface-alt py-20 lg:py-28">
        <div className="container-editorial grid items-center gap-12 lg:grid-cols-2">
          <div className="clip-img overflow-hidden rounded-xl2">
            <img
              src={t('workshop', 'image', '/uploads/library/serrated-jaw-macro.webp')}
              alt="Surgical instrument manufacturing facility"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className="workshop-line eyebrow text-accent">{t('workshop', 'eyebrow', 'Our Facility')}</p>
            <h2 className="workshop-line mt-3 font-display text-3xl font-medium text-ink sm:text-4xl">
              {t('workshop', 'title', 'Visit our manufacturing facility.')}
            </h2>
            <p className="workshop-line mt-5 leading-relaxed text-muted">
              {t('workshop', 'text', 'We welcome healthcare professionals and distributors to tour our facility. See the forging, grinding, and quality testing processes firsthand.')}
            </p>
            <p className="workshop-line mt-4 text-sm text-muted">
              {t('workshop', 'address', 'Industrial Area, Sialkot, Pakistan')}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
