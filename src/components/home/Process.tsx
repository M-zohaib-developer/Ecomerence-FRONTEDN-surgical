import { useEffect, useRef, useState } from 'react';
import Reveal from '../Reveal';

const STEPS = [
  {
    n: '01',
    title: 'Selection',
    text: 'Boards are chosen by hand at the sawmill, reading grain and colour so every panel tells one story.',
    img: 'https://images.pexels.com/photos/11098241/pexels-photo-11098241.jpeg?auto=compress&cs=tinysrgb&w=1000',
  },
  {
    n: '02',
    title: 'Joinery',
    text: 'Mortise, tenon and dovetail — cut to fit without hardware. A joint that survives a century.',
    img: 'https://images.pexels.com/photos/5974285/pexels-photo-5974285.jpeg?auto=compress&cs=tinysrgb&w=1000',
  },
  {
    n: '03',
    title: 'Finishing',
    text: 'Seven grits of hand sanding, then natural oils that feed the wood and deepen with age.',
    img: 'https://images.pexels.com/photos/6790088/pexels-photo-6790088.jpeg?auto=compress&cs=tinysrgb&w=1000',
  },
];

export default function Process() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const interval = window.setInterval(() => {
              setActive((a) => (a + 1) % STEPS.length);
            }, 4000);
            timers.current.push(interval);
          } else {
            timers.current.forEach(clearInterval);
            timers.current = [];
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      timers.current.forEach(clearInterval);
    };
  }, []);

  const step = STEPS[active];

  return (
    <section ref={sectionRef} className="bg-forest py-20 text-ivory lg:py-28">
      <div className="container-editorial">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-copper-light">The Making Of</p>
          <h2 className="mt-3 font-display text-4xl font-medium sm:text-5xl">From forest floor to your floor.</h2>
        </Reveal>

        <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-3">
            {STEPS.map((s, i) => (
              <button
                key={s.n}
                onClick={() => setActive(i)}
                aria-pressed={active === i}
                className={`block w-full rounded-xl2 border p-6 text-left transition-all duration-500 ${
                  active === i
                    ? 'border-copper/60 bg-forest-dark shadow-lifted'
                    : 'border-ivory/15 hover:border-ivory/35'
                }`}
              >
                <div className="flex items-baseline gap-4">
                  <span className={`font-display text-2xl transition-colors ${active === i ? 'text-copper-light' : 'text-ivory/40'}`}>
                    {s.n}
                  </span>
                  <div>
                    <h3 className="font-display text-xl">{s.title}</h3>
                    <p className={`mt-1.5 max-w-md text-sm leading-relaxed transition-all ${active === i ? 'text-ivory/75' : 'text-ivory/45'}`}>
                      {s.text}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <div className="relative overflow-hidden rounded-xl2 bg-forest-dark">
            <img
              key={step.img}
              src={step.img}
              alt={step.title}
              loading="lazy"
              className="h-full min-h-[320px] w-full object-cover anim-fade-in"
            />
            <div className="absolute bottom-4 left-4 rounded-full bg-charcoal/60 px-4 py-1.5 text-xs uppercase tracking-widest2 backdrop-blur">
              {step.title}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
