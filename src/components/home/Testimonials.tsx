import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Testimonials() {
  const { content } = useContent('home');
  const sectionRef  = useRef<HTMLElement>(null);
  const headingRef  = useRef<HTMLDivElement>(null);
  const reduced     = useReducedMotion();
  const [active, setActive]       = useState(0);
  const [direction, setDirection] = useState(1);
  const dragStartX = useRef(0);

  const testimonials = [];
  for (let i = 1; i <= 10; i++) {
    const sec = content[`testimonial_${i}`];
    if (!sec) break;
    testimonials.push({
      quote: sec.quote?.value ?? '',
      name: sec.name?.value ?? '',
      location: sec.location?.value ?? '',
      rating: 5,
    });
  }
  if (testimonials.length === 0) {
    testimonials.push(
      { quote: 'Amazing quality and craftsmanship.', name: 'Customer', location: '', rating: 5 },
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
      gsap.from(heading.children, { opacity: 0, y: 32, duration: 0.85, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: heading, start: 'top 88%' } });
    }, section);
    return () => ctx.revert();
  }, [reduced]);

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <section ref={sectionRef} className="bg-ivory py-20 lg:py-28 overflow-hidden">
      <div className="container-editorial">
        <div ref={headingRef} className="text-center">
          <p className="eyebrow text-copper">Kind Words</p>
          <h2 className="mx-auto mt-3 max-w-xl font-display text-4xl font-medium text-walnut sm:text-5xl">Loved in homes worldwide</h2>
        </div>

        <div className="mt-12 hidden md:grid grid-cols-3 gap-6">
          {testimonials.slice(0, 3).map((t, i) => (
            <TestimonialCard key={t.name + i} t={t} index={i} reduced={reduced} />
          ))}
        </div>

        <div className="mt-10 md:hidden relative">
          <div className="overflow-hidden" onPointerDown={(e) => { dragStartX.current = e.clientX; }} onPointerUp={(e) => { const diff = dragStartX.current - e.clientX; if (Math.abs(diff) > 40) diff > 0 ? next() : prev(); }}>
            <AnimatePresence custom={direction} mode="wait">
              <motion.div key={active} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.42, ease: EASE_OUT }}>
                <TestimonialCard t={testimonials[active]} index={0} reduced={reduced} />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-4">
            <button onClick={prev} className="grid h-10 w-10 place-items-center rounded-full border border-walnut/20 text-walnut transition hover:bg-cream" aria-label="Previous"><ChevronLeft className="h-4 w-4" /></button>
            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button key={i} onClick={() => goTo(i, i > active ? 1 : -1)} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-6 bg-copper' : 'w-1.5 bg-walnut/20'}`} aria-label={`Go to testimonial ${i + 1}`} />
              ))}
            </div>
            <button onClick={next} className="grid h-10 w-10 place-items-center rounded-full border border-walnut/20 text-walnut transition hover:bg-cream" aria-label="Next"><ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function TestimonialCard({ t, index, reduced }: { t: { quote: string; name: string; location: string; rating: number }; index: number; reduced: boolean }) {
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const card = cardRef.current;
    if (!card || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(card, { opacity: 0, y: 44, duration: 0.85, delay: index * 0.13, ease: 'power3.out', scrollTrigger: { trigger: card, start: 'top 90%', once: true } });
    }, card);
    return () => ctx.revert();
  }, [index, reduced]);

  return (
    <figure ref={cardRef} className="card-surface flex h-full flex-col p-8 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lifted">
      <Quote className="h-7 w-7 text-copper/50" />
      <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-walnut">"{t.quote}"</blockquote>
      <figcaption className="mt-6 border-t border-walnut/10 pt-4">
        <div className="mb-2 flex gap-0.5">{Array.from({ length: t.rating }).map((_, s) => (<Star key={s} className="h-3.5 w-3.5 fill-copper text-copper" />))}</div>
        <p className="text-sm font-medium text-walnut">{t.name}</p>
        <p className="text-xs text-charcoal/50">{t.location}</p>
      </figcaption>
    </figure>
  );
}
