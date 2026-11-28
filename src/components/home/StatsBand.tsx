import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

/**
 * StatsBand — large editorial numerals on primary bg.
 *
 * CMS keys (page='home', section='statsBand'):
 *   eyebrow, title
 *   stat_1_number, stat_1_label, stat_1_suffix ... stat_4_*
 */
export default function StatsBand() {
  const { t } = useContent('home');
  const sectionRef = useRef<HTMLElement>(null);
  const reduced    = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll('.sb-item'), {
        opacity: 0, y: 36, duration: 0.85, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 85%' },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const stats = [
    { n: t('statsBand', 'stat_1_number', '40'),    s: t('statsBand', 'stat_1_suffix', '+'),   l: t('statsBand', 'stat_1_label', 'Countries served worldwide') },
    { n: t('statsBand', 'stat_2_number', '1,200'), s: t('statsBand', 'stat_2_suffix', '+'),   l: t('statsBand', 'stat_2_label', 'Instrument types in catalogue') },
    { n: t('statsBand', 'stat_3_number', '10k'),   s: t('statsBand', 'stat_3_suffix', '/mo'), l: t('statsBand', 'stat_3_label', 'Instruments shipped') },
    { n: t('statsBand', 'stat_4_number', '25'),    s: t('statsBand', 'stat_4_suffix', 'yr'),  l: t('statsBand', 'stat_4_label', 'Warranty on every instrument') },
  ];

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden"
      style={{ background: 'rgb(var(--rgb-primary))', color: 'rgb(255 255 255)' }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(900px 400px at 85% 100%, rgb(var(--rgb-accent) / 0.16), transparent 55%)',
        }}
      />
      <div className="relative container-editorial py-16 lg:py-24">
        <div className="max-w-2xl mb-12">
          <p className="eyebrow-plain" style={{ color: 'rgb(var(--rgb-accent))' }}>
            {t('statsBand', 'eyebrow', 'By the numbers')}
          </p>
          <h2 className="mt-4 font-display text-[32px] sm:text-[42px] font-medium text-white tracking-tightest leading-[1.05]">
            {t('statsBand', 'title', 'A measure of our standards.')}
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y divide-white/10 lg:divide-y-0 lg:divide-x lg:divide-white/10 -mx-2">
          {stats.map((st) => (
            <div key={st.l} className="sb-item px-6 py-6 lg:py-0">
              <div className="font-display text-[56px] sm:text-[72px] lg:text-[84px] leading-none font-medium text-white tracking-tightest">
                {st.n}
                <span className="text-accent font-normal" style={{ fontSize: '0.5em', marginLeft: '0.08em' }}>
                  {st.s}
                </span>
              </div>
              <div className="mt-3 font-mono text-[11px] uppercase tracking-widest2 text-white/60 max-w-[200px]">
                {st.l}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
