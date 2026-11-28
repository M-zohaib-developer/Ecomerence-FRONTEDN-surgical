import { useEffect, useRef, useState } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

export default function Process() {
  const { t } = useContent('home');
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stepsRef   = useRef<HTMLDivElement>(null);
  const imageRef   = useRef<HTMLDivElement>(null);
  const intervalRef = useRef<number>(0);
  const reduced     = useReducedMotion();

  const STEPS = [
    { n: t('process', 'step01_number', '01'), title: t('process', 'step01_title', 'Material Selection'), text: t('process', 'step01_text', 'Only certified medical-grade stainless steel passes our intake inspection.'), img: t('process', 'step01_image', 'https://images.unsplash.com/photo-1583912267550-d6c2b51d0bb0?w=1000&auto=format') },
    { n: t('process', 'step02_number', '02'), title: t('process', 'step02_title', 'Forging & Grinding'), text: t('process', 'step02_text', 'Drop-forged blanks are CNC-ground, then hand-finished to remove micro-burrs.'), img: t('process', 'step02_image', 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=1000&auto=format') },
    { n: t('process', 'step03_number', '03'), title: t('process', 'step03_title', 'Quality Assurance'), text: t('process', 'step03_text', 'Every instrument is tested for hardness, alignment, and autoclave resistance.'), img: t('process', 'step03_image', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=1000&auto=format') },
  ];

  useEffect(() => {
    if (reduced) return;
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          intervalRef.current = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), 4000);
        } else { clearInterval(intervalRef.current); }
      });
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => { observer.disconnect(); clearInterval(intervalRef.current); };
  }, [reduced, STEPS.length]);

  useEffect(() => {
    const img = imageRef.current?.querySelector('img');
    if (!img || reduced) return;
    gsap.fromTo(img, { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.65, ease: 'power2.out' });
  }, [active, reduced]);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const steps   = stepsRef.current;
    if (!section || !heading || !steps) return;
    if (reduced) { gsap.set([heading.children, steps.children], { opacity: 1, y: 0 }); return; }
    const ctx = gsap.context(() => {
      gsap.fromTo(heading.children, { opacity: 0, y: 32 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 88%' } });
      gsap.fromTo(steps.children, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.75, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: steps, start: 'top 86%' } });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const step = STEPS[active];

  return (
    <section ref={sectionRef} className="bg-forest py-20 text-ivory lg:py-28">
      <div className="container-editorial">
        <div ref={headingRef}>
          <p className="eyebrow text-copper-light">The Making Of</p>
          <h2 className="mt-3 font-display text-4xl font-medium sm:text-5xl max-w-2xl">From raw steel to the OR.</h2>
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div ref={stepsRef} className="space-y-3">
            {STEPS.map((s, i) => (
              <button key={s.n} onClick={() => setActive(i)} aria-pressed={active === i} className={`block w-full rounded-xl2 border p-6 text-left transition-all duration-500 ${active === i ? 'border-copper/60 bg-forest-dark shadow-lifted' : 'border-ivory/15 hover:border-ivory/35'}`}>
                <div className="flex items-baseline gap-4">
                  <span className={`font-display text-2xl transition-colors duration-300 ${active === i ? 'text-copper-light' : 'text-ivory/40'}`}>{s.n}</span>
                  <div>
                    <h3 className="font-display text-xl">{s.title}</h3>
                    <p className={`mt-1.5 max-w-md text-sm leading-relaxed transition-all duration-300 ${active === i ? 'text-ivory/75' : 'text-ivory/45'}`}>{s.text}</p>
                  </div>
                </div>
                {active === i && !reduced && (
                  <div className="mt-4 h-0.5 w-full overflow-hidden rounded-full bg-ivory/15">
                    <div className="h-full rounded-full bg-copper" style={{ animation: 'progressBar 4s linear forwards' }} />
                  </div>
                )}
              </button>
            ))}
          </div>
          <div ref={imageRef} className="relative overflow-hidden rounded-xl2 bg-forest-dark">
            <img key={step.img} src={step.img} alt={step.title} loading="lazy" className="h-full min-h-[320px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/60 to-transparent" />
            <div className="absolute bottom-4 left-4 rounded-full bg-charcoal/60 px-4 py-1.5 text-xs uppercase tracking-widest2 backdrop-blur">{step.title}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
