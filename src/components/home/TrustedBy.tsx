import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import { ShieldCheck } from 'lucide-react';

/**
 * TrustedBy — hospital/institution logo strip.
 *
 * All strings and logo URLs come from the CMS:
 *   page='home', section='trustedBy'
 *   keys: eyebrow, title, logo_1 .. logo_6 (image type), name_1 .. name_6 (text),
 *         cert_1 .. cert_4 (text — certification badges, empty = hidden)
 *
 * Partner names and certifications are shown only when entered in the admin
 * (no hardcoded hospital names). With neither, the strip is not rendered.
 *
 * Shows text-based wordmarks by default (brand-safe + lightweight).
 * Admin can upload actual partner logos via /api/admin/content.
 */
export default function TrustedBy() {
  const { t } = useContent('home');
  const sectionRef = useRef<HTMLElement>(null);
  const reduced    = useReducedMotion();

  // Up to 6 partners and 4 certifications, exactly as entered in the CMS
  const partners = Array.from({ length: 6 })
    .map((_, i) => ({
      name: t('trustedBy', `name_${i + 1}`, '').trim(),
      logo: t('trustedBy', `logo_${i + 1}`, '').trim(),
    }))
    .filter((p) => p.name || p.logo);
  const certs = Array.from({ length: 4 })
    .map((_, i) => t('trustedBy', `cert_${i + 1}`, '').trim())
    .filter(Boolean);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll('.tb-item'), {
        opacity: 0, y: 24, duration: 0.7, stagger: 0.07, ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 90%', once: true },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced, partners.length, certs.length]);

  if (partners.length === 0 && certs.length === 0) return null;

  return (
    <section ref={sectionRef} className="border-y border-line bg-surface">
      <div className="container-editorial py-8 lg:py-10">
        <div className="grid items-center gap-8 lg:grid-cols-[auto_1fr] lg:gap-14">
          <div className="max-w-[220px] lg:border-r lg:border-line lg:pr-10">
            <p className="eyebrow-plain">
              {t('trustedBy', 'eyebrow', 'Trusted globally')}
            </p>
            <p className="mt-2 text-[13px] text-muted leading-relaxed">
              {t('trustedBy', 'title', 'Our instruments are used daily in hospitals across 40+ countries.')}
            </p>
          </div>

          <div className="space-y-6">
          {partners.length > 0 && (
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
                  <span className="font-display text-[15px] sm:text-[17px] font-medium text-muted tracking-tight text-center transition hover:text-primary dark:hover:text-accent">
                    {p.name}
                  </span>
                )}
              </li>
            ))}
          </ul>
          )}

          {certs.length > 0 && (
            <ul
              aria-label="Certifications"
              className={`flex flex-wrap items-center gap-2.5 ${partners.length > 0 ? 'border-t border-line pt-5 lg:justify-center' : ''}`}
            >
              {certs.map((c, i) => (
                <li
                  key={c + i}
                  className="tb-item inline-flex items-center gap-2 rounded-full border border-accent/25 bg-accent/[0.06] px-3.5 py-1.5 text-[12px] font-medium text-ink"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  {c}
                </li>
              ))}
            </ul>
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
