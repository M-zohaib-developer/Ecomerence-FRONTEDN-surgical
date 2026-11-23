import { Quote, Star } from 'lucide-react';
import Reveal from '../Reveal';

const TESTIMONIALS = [
  {
    quote: 'Our Oslo table is the heart of every dinner party. Four years in, it looks better than the day it arrived.',
    name: 'Marianne K.',
    location: 'Copenhagen',
  },
  {
    quote: 'You can feel the hand of a person in every surface. Nothing from a factory comes close to this weight and warmth.',
    name: 'Jonas B.',
    location: 'Berlin',
  },
  {
    quote: 'The Bjork chairs survived two children, a renovation and a hundred dinners. The paper cord seats just keep getting better.',
    name: 'Sofia L.',
    location: 'Stockholm',
  },
];

export default function Testimonials() {
  return (
    <section className="bg-ivory py-20 lg:py-28">
      <div className="container-editorial">
        <Reveal className="text-center">
          <p className="eyebrow text-copper">Kind Words</p>
          <h2 className="mx-auto mt-3 max-w-xl font-display text-4xl font-medium text-walnut sm:text-5xl">
            Loved in homes worldwide
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 120}>
              <figure className="card-surface flex h-full flex-col p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-lifted">
                <Quote className="h-7 w-7 text-copper/50" />
                <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-walnut">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-walnut/10 pt-4">
                  <div className="mb-2 flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-copper text-copper" />
                    ))}
                  </div>
                  <p className="text-sm font-medium text-walnut">{t.name}</p>
                  <p className="text-xs text-charcoal/50">{t.location}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
