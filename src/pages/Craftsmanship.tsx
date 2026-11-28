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

  const STEPS = [
    { n: t('step_1', 'number', '01'), title: t('step_1', 'title', 'Steel Selection'),     text: t('step_1', 'text', 'We source certified medical-grade stainless steel from approved European mills. Each batch is tested for composition and hardness.') },
    { n: t('step_2', 'number', '02'), title: t('step_2', 'title', 'Die Forging'),       text: t('step_2', 'text', 'Steel blanks are heated to precise temperatures and drop-forged into shape, aligning grain structure for maximum strength.') },
    { n: t('step_3', 'number', '03'), title: t('step_3', 'title', 'Grinding & Filing'), text: t('step_3', 'text', 'CNC and hand grinding bring each instrument to final dimensions. Skilled craftsmen remove micro-burrs machines can miss.') },
    { n: t('step_4', 'number', '04'), title: t('step_4', 'title', 'Heat Treatment'),    text: t('step_4', 'text', 'Instruments are hardened and tempered to achieve the exact Rockwell hardness — hard enough to hold an edge, flexible enough not to snap.') },
    { n: t('step_5', 'number', '05'), title: t('step_5', 'title', 'Assembly & Finish'), text: t('step_5', 'text', 'Components are assembled, hinges set, and surfaces polished to a satin or mirror finish that resists corrosion.') },
    { n: t('step_6', 'number', '06'), title: t('step_6', 'title', 'Quality Testing'),   text: t('step_6', 'text', 'Every instrument is tested individually — jaw alignment, cutting performance, and autoclave endurance. Only then does it earn our mark.') },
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
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D58A5B]">{t('hero', 'eyebrow', 'Our Craftsmanship')}</span>
              <span className="h-px w-20 bg-[#A76B46]/60" />
            </div>
            <h1 className="hero-line font-display text-6xl font-medium leading-none text-[#F8F1E7] md:text-7xl lg:text-8xl" dangerouslySetInnerHTML={{ __html: t('hero', 'title', 'Six steps.<br class="hidden sm:block" /> No shortcuts.') }} />
            <p className="hero-line mt-5 max-w-sm text-sm leading-7 text-[#D7C8B8] md:text-base">
              {t('hero', 'subtitle', 'From raw steel to sterile packaging, every SurgiPro instrument passes through the same rigorous process. This is how.')}
            </p>
            <a
              href="#process"
              className="hero-line group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-7 py-3 text-sm font-medium text-[#E59A65] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white"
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
            <article key={s.n} className="step-card border-t-2 border-copper/40 pt-6">
              <p className="font-display text-5xl text-copper/60">{s.n}</p>
              <h2 className="mt-4 font-display text-2xl text-walnut">{s.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/65">{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Workshop visit */}
      <section ref={workshopRef} className="bg-cream py-20 lg:py-28">
        <div className="container-editorial grid items-center gap-12 lg:grid-cols-2">
          <div className="clip-img overflow-hidden rounded-xl2">
            <img
              src={t('workshop', 'image', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1200&auto=format&fit=crop&q=80')}
              alt="Surgical instrument manufacturing facility"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div>
            <p className="workshop-line eyebrow text-copper">{t('workshop', 'eyebrow', 'Our Facility')}</p>
            <h2 className="workshop-line mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">
              {t('workshop', 'title', 'Visit our manufacturing facility.')}
            </h2>
            <p className="workshop-line mt-5 leading-relaxed text-charcoal/65">
              {t('workshop', 'text', 'We welcome healthcare professionals and distributors to tour our facility. See the forging, grinding, and quality testing processes firsthand.')}
            </p>
            <p className="workshop-line mt-4 text-sm text-charcoal/50">
              {t('workshop', 'address', 'Industrial Area, Sialkot, Pakistan')}
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
