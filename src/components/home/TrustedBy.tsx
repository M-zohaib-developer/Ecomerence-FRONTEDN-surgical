import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

/**
 * TrustedBy — hospital/institution logo strip.
 *
 * All strings and logo URLs come from the CMS:
 *   page='home', section='trustedBy'
 *   keys: eyebrow, title, logo_1 .. logo_6 (image type), name_1 .. name_6 (text)
 *
 * Shows text-based wordmarks by default (brand-safe + lightweight).
 * Admin can upload actual partner logos via /api/admin/content.
 */
export default function TrustedBy() {
  const { t } = useContent('home');
  const sectionRef = useRef<HTMLElement>(null);
  const reduced    = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll('.tb-item'), {
        opacity: 0, y: 24, duration: 0.7, stagger: 0.07, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 90%' },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  // Collect up to 6 partner names from CMS; fall back to defaults
  const partners = Array.from({ length: 6 }).map((_, i) => ({
    name: t('trustedBy', `name_${i + 1}`, DEFAULT_PARTNERS[i]),
    logo: t('trustedBy', `logo_${i + 1}`, ''),
  }));

  return (
    <section ref={sectionRef} className="border-y border-line bg-surface">
      <div className="container-editorial py-10 lg:py-14">
        <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
          <div className="max-w-[220px] lg:border-r lg:border-line lg:pr-10">
            <p className="eyebrow-plain">
              {t('trustedBy', 'eyebrow', 'Trusted globally')}
            </p>
            <p className="mt-2 text-[13px] text-muted leading-relaxed">
              {t('trustedBy', 'title', 'Our instruments are used daily in hospitals across 40+ countries.')}
            </p>
          </div>

          <ul className="grid grid-cols-2 items-center gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
            {partners.map((p, i) => (
              <li key={p.name + i} className="tb-item flex items-center justify-center">
                {p.logo ? (
                  <img
                    src={p.logo}
                    alt={p.name}
                    loading="lazy"
                    className="h-8 sm:h-10 w-auto max-w-[140px] object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
                  />
                ) : (
                  <span className="font-display text-[15px] sm:text-[17px] font-medium text-muted tracking-tight text-center transition hover:text-primary">
                    {p.name}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const DEFAULT_PARTNERS = [
  'Charité Berlin',
  'Mount Sinai',
  'Apollo Hospitals',
  'Kokilaben',
  'Hospital Clínic',
  'Aga Khan Univ.',
];
