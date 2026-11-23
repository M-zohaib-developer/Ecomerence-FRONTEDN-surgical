import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import Reveal from '@/components/Reveal';

const FAQS = [
  { q: 'How long does a made-to-order piece take?', a: 'Most furniture ships in 4–6 weeks. Smaller objects leave the workshop within a week. You will receive photos of your actual piece before it ships.' },
  { q: 'Where do you ship?', a: 'We ship across the EU, UK, Norway and Switzerland. Furniture over €150 ships free within the EU; smaller objects ship free over €150 everywhere we serve.' },
  { q: 'What does the 25-year guarantee cover?', a: 'Every joint, every structural element, forever repairable. Natural movement of wood — small cracks in end grain, colour deepening — is character, not defect, and is not covered.' },
  { q: 'How do I care for oiled wood?', a: 'Wipe with a damp cloth, avoid standing water, and re-oil once a year with any natural hardwax oil. It takes twenty minutes and keeps the surface feeding.' },
  { q: 'Can I return a piece?', a: 'Yes — 30 days, no questions, for standard pieces. Custom orders and bespoke finishes are made for you alone, so they are final sale.' },
  { q: 'Do you make custom sizes?', a: 'Gladly. Most pieces can be widened, shortened or finished differently. Write to us with your dimensions and we will quote within two days.' },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <>
      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial max-w-3xl">
          <Reveal>
            <p className="eyebrow text-copper">Questions</p>
            <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl lg:text-6xl">Frequently asked</h1>
          </Reveal>
        </div>
      </section>

      <section className="container-editorial max-w-3xl py-14 lg:py-20">
        <div className="divide-y divide-walnut/10 border-y border-walnut/10">
          {FAQS.map((f, i) => (
            <Reveal key={f.q} delay={i * 60}>
              <div>
                <button
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <span className="font-display text-lg text-walnut sm:text-xl">{f.q}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-copper transition-transform duration-300 ${open === i ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-400 ${open === i ? 'grid-rows-[1fr] opacity-100 pb-5' : 'grid-rows-[0fr] opacity-0'}`}>
                  <p className="overflow-hidden text-sm leading-relaxed text-charcoal/65">{f.a}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 text-center">
          <p className="text-charcoal/60">Still curious? <Link to="/contact" className="font-medium text-copper underline underline-offset-4">Write to us</Link></p>
        </Reveal>
      </section>
    </>
  );
}
