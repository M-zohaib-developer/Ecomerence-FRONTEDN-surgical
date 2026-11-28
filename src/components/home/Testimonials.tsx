import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

interface Testimonial {
  quote: string;
  name: string;
  location: string;
  role: string;
  rating: number;
}

/**
 * Testimonials — surgeon quote cards with avatar initials, role, hospital.
 *
 * Reads `page='home'` testimonials_1..10 from CMS. Supports optional
 * `role` key per testimonial. 3-column grid on desktop, swipe carousel
 * on mobile (same Framer Motion slide animation preserved).
 */
export default function Testimonials() {
  const { t, content } = useContent('home');
  const sectionRef  = useRef<HTMLElement>(null);
  const headingRef  = useRef<HTMLDivElement>(null);
  const reduced     = useReducedMotion();
  const [active, setActive]       = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartX = useRef(0);

  /* Collect testimonials from CMS (up to 10) */
  const testimonials: Testimonial[] = [];
  for (let i = 1; i <= 10; i++) {
    const sec = content[`testimonial_${i}`];
    if (!sec) break;
    testimonials.push({
      quote:    sec.quote?.value    ?? '',
      name:     sec.name?.value     ?? '',
      location: sec.location?.value ?? '',
      role:     sec.role?.value     ?? '',
      rating:   5,
    });
  }
  if (testimonials.length === 0) {
    testimonials.push(
      { quote: 'The balance and edge retention on these scissors is unmatched. After three years of daily use, they still perform like new.', name: 'Dr. Anna Klein',   role: 'General Surgeon', location: 'Charité, Berlin',     rating: 5 },
      { quote: "We've equipped our entire OR with SurgiPro instruments. The consistency across the set makes training residents so much easier.",      name: 'Dr. Rahul Menon', role: 'Chief of Surgery', location: 'Kokilaben Hospital, Mumbai', rating: 5 },
      { quote: 'Precision instruments at a fair price, and the lifetime warranty is honored without friction. Easy choice.', name: 'Dr. Julia Torres', role: 'Microsurgeon',     location: 'Hospital Clínic, Barcelona',  rating: 5 },
    );
  }

  const goTo = (idx: number, dir: number) => { setDirection(dir); setActive(idx); };
  const prev = () => goTo((active - 1 + testimonials.length) % testimonials.length, -1);
  const next = () => goTo((active + 1) % testimonials.length, 1);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    if (!section || !heading || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(heading.children, {
        opacity: 0, y: 32, duration: 0.85, stagger: 0.1, ease: 'power3.out',
        scrollTrigger: { trigger: heading, start: 'top 88%' },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const slideVariants = {
    enter:  (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit:   (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <section ref={sectionRef} className="bg-surface py-20 lg:py-28 overflow-hidden">
      <div className="container-editorial">
        <div ref={headingRef} className="text-center max-w-2xl mx-auto">
          <p className="eyebrow justify-center">{t('testimonials', 'eyebrow', 'Surgeon Testimonials')}</p>
          <h2 className="mt-4 font-display text-[36px] sm:text-[44px] lg:text-[52px] font-medium text-ink tracking-tightest leading-[1.05]">
            {t('testimonials', 'title', 'Trusted by professionals')}
          </h2>
          <p className="mt-3 text-[15px] text-muted leading-relaxed">
            {t('testimonials', 'subtitle', 'Hear from the surgeons who choose SurgiPro for critical procedures.')}
          </p>
        </div>

        {/* Desktop 3-col */}
        <div className="mt-14 hidden md:grid grid-cols-3 gap-6">
          {testimonials.slice(0, 3).map((item, i) => (
            <TestimonialCard key={item.name + i} t={item} index={i} reduced={reduced} />
          ))}
        </div>

        {/* Mobile swipe carousel */}
        <div className="mt-10 md:hidden relative">
          <div
            className="overflow-hidden"
            onPointerDown={(e) => { dragStartX.current = e.clientX; }}
            onPointerUp={(e) => {
              const diff = dragStartX.current - e.clientX;
              if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
            }}
          >
            <AnimatePresence custom={direction} mode="wait">
              <motion.div
                key={active}
                custom={direction}
                variants={slideVariants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.42, ease: EASE_OUT }}
              >
                <TestimonialCard t={testimonials[active]} index={0} reduced={reduced} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              onClick={prev}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink transition hover:border-primary hover:bg-surface-alt"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i, i > active ? 1 : -1)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === active ? 'w-6 bg-accent' : 'w-1.5 bg-line-strong'
                  }`}
                  aria-label={`Go to testimonial ${i + 1}`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink transition hover:border-primary hover:bg-surface-alt"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({
  t, index, reduced,
}: { t: Testimonial; index: number; reduced: boolean }) {
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const card = cardRef.current;
    if (!card || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(card, {
        opacity: 0, y: 44, duration: 0.85, delay: index * 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: card, start: 'top 90%', once: true },
      });
    }, card);
    return () => ctx.revert();
  }, [index, reduced]);

  const initials = t.name
    .split(' ')
    .filter(Boolean)
    .filter((w) => !/^Dr\.?$/i.test(w))
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '—';

  return (
    <figure
      ref={cardRef}
      className="card-surface flex h-full flex-col p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-lifted"
    >
      <Quote className="h-7 w-7 text-accent" />
      <blockquote className="mt-5 flex-1 font-display text-[17px] leading-[1.55] text-ink italic">
        "{t.quote}"
      </blockquote>
      <figcaption className="mt-6 pt-5 border-t border-line flex items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary font-semibold text-[14px]">
          {initials}
        </span>
        <div>
          <div className="mb-1.5 flex gap-0.5">
            {Array.from({ length: t.rating }).map((_, s) => (
              <Star key={s} className="h-3 w-3 fill-[rgb(var(--rgb-warning))] text-[rgb(var(--rgb-warning))]" />
            ))}
          </div>
          <p className="text-[14px] font-semibold text-ink leading-tight">{t.name}</p>
          <p className="text-[12px] text-muted font-mono tracking-wide">
            {t.role}{t.role && t.location ? ' · ' : ''}{t.location}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}
