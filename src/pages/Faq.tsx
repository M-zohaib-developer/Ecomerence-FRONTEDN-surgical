import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

const DEFAULT_FAQS = [
  { q: 'What materials are your instruments made from?', a: 'All our instruments are made from AISI 420 or AISI 410 medical-grade German stainless steel, with tungsten carbide inserts on premium needle holders and scissors.' },
  { q: 'Where do you ship?', a: 'We ship worldwide to over 40 countries. Orders over $100 ship free. Express and air freight options are available for urgent orders.' },
  { q: 'Are your instruments autoclavable?', a: 'Yes. All our stainless steel instruments are fully autoclavable at 134°C (273°F). We recommend lubricating hinged instruments after each autoclave cycle.' },
  { q: 'Do you offer bulk/institutional pricing?', a: 'Yes. We offer tiered pricing for hospitals, clinics, and distributors. Contact us with your requirements for a custom quote.' },
  { q: 'What certifications do you have?', a: 'All instruments carry CE marking and are manufactured under ISO 13485 quality management. We also comply with FDA registration requirements.' },
  { q: 'What is your warranty policy?', a: 'All instruments come with a lifetime warranty against manufacturing defects. We also offer a free sharpening service for the first year.' },
];

export default function Faq() {
  const { t, content } = useContent('faq');
  const [open, setOpen]  = useState<number | null>(0);
  const heroRef          = useRef<HTMLElement>(null);
  const listRef          = useRef<HTMLElement>(null);
  const reduced          = useReducedMotion();

  const faqs: { q: string; a: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const sec = content[`faq_${i}`];
    if (!sec) break;
    faqs.push({
      q: sec.question?.value ?? sec.q?.value ?? '',
      a: sec.answer?.value ?? sec.a?.value ?? '',
    });
  }
  if (faqs.length === 0) {
    faqs.push(...DEFAULT_FAQS);
  }

  useEffect(() => {
    const hero = heroRef.current;
    const list = listRef.current;
    if (!hero || !list) return;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        hero.querySelectorAll('.hero-line'),
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out' }
      );
      gsap.fromTo(
        list.querySelectorAll('.faq-item'),
        { opacity: 0, y: 24 },
        {
          opacity: 1, y: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out',
          scrollTrigger: { trigger: list, start: 'top 85%' },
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
          style={{ backgroundImage: `url('${t('hero', 'image', 'https://images.unsplash.com/photo-1667320389078-7fa6e59c6a26?w=1600&auto=format&fit=crop&q=80')}')` }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #1C0E07 0%, rgba(28,14,7,0.92) 38%, rgba(28,14,7,0.55) 62%, rgba(28,14,7,0.0) 100%)' }} />
        <div className="relative z-10 px-6 py-20 md:px-12 lg:px-20">
          <div className="max-w-xl">
            <div className="hero-line mb-5 flex items-center gap-5">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D58A5B]">{t('hero', 'eyebrow', 'Questions')}</span>
              <span className="h-px w-20 bg-[#A76B46]/60" />
            </div>
            <h1 className="hero-line font-display text-6xl font-medium leading-none text-[#F8F1E7] md:text-7xl lg:text-8xl" dangerouslySetInnerHTML={{ __html: t('hero', 'title', 'Frequently<br class="hidden sm:block" /> asked.') }} />
            <p className="hero-line mt-5 max-w-sm text-sm leading-7 text-[#D7C8B8] md:text-base">
              {t('hero', 'subtitle', 'Everything you need to know about ordering, shipping, materials and care.')}
            </p>
            <a
              href="#faq-list"
              className="hero-line group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-7 py-3 text-sm font-medium text-[#E59A65] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white"
            >
              {t('hero', 'cta', 'Browse Questions')}
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* FAQ list */}
      <section ref={listRef} className="container-editorial max-w-3xl py-14 lg:py-20">
        <div className="divide-y divide-walnut/10 border-y border-walnut/10">
          {faqs.map((f, i) => (
            <div key={f.q} className="faq-item">
              <button
                onClick={() => setOpen(open === i ? null : i)}
                aria-expanded={open === i}
                className="flex w-full items-center justify-between gap-6 py-6 text-left group"
              >
                <span className={`font-display text-lg sm:text-xl transition-colors duration-200 ${
                  open === i ? 'text-copper' : 'text-walnut group-hover:text-copper'
                }`}>
                  {f.q}
                </span>
                <motion.span
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  className="shrink-0"
                >
                  <ChevronDown className={`h-5 w-5 transition-colors ${
                    open === i ? 'text-copper' : 'text-walnut/50'
                  }`} />
                </motion.span>
              </button>

              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div
                    key="answer"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.38, ease: EASE_OUT }}
                    className="overflow-hidden"
                  >
                    <p className="pb-6 text-sm leading-relaxed text-charcoal/65 max-w-2xl">
                      {f.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-charcoal/60">
            Still curious?{' '}
            <Link
              to="/contact"
              className="font-medium text-copper underline underline-offset-4 hover:text-copper-dark transition-colors"
            >
              Write to us
            </Link>
          </p>
        </div>
      </section>
    </>
  );
}
