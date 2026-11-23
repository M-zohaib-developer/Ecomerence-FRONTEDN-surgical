import { Link } from 'react-router-dom';
import Reveal from '@/components/Reveal';

const PILLARS = [
  { title: 'Sustainably Harvested', text: 'Every board is FSC-certified and traceable to managed European forests.', img: 'https://images.pexels.com/photos/11098241/pexels-photo-11098241.jpeg?auto=compress&cs=tinysrgb&w=900' },
  { title: 'Made by Hand', text: 'A team of eleven makers cuts, joins and finishes every piece in our workshop.', img: 'https://images.pexels.com/photos/5974285/pexels-photo-5974285.jpeg?auto=compress&cs=tinysrgb&w=900' },
  { title: 'Built to Outlive Us', text: 'Traditional joinery and natural finishes mean repairs, not replacements.', img: 'https://images.pexels.com/photos/6790088/pexels-photo-6790088.jpeg?auto=compress&cs=tinysrgb&w=900' },
];

export default function About() {
  return (
    <>
      <section className="bg-walnut py-20 text-ivory lg:py-28">
        <div className="container-editorial max-w-3xl">
          <p className="eyebrow text-copper-light anim-fade-up">About Pingint3</p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-tight sm:text-6xl anim-fade-up" style={{ animationDelay: '120ms' }}>
            A workshop before it was a brand.
          </h1>
          <p className="mt-6 leading-relaxed text-ivory/70 anim-fade-up" style={{ animationDelay: '240ms' }}>
            Pingint3 began in 2014 as a single bench in a converted barn, making tables for
            neighbours who wanted furniture with a story. Today we are eleven makers, one
            1962 lathe, and the same belief: wood deserves patience, and homes deserve honesty.
          </p>
        </div>
      </section>

      <section className="container-editorial grid gap-6 py-16 md:grid-cols-3 lg:py-24">
        {PILLARS.map((p, i) => (
          <Reveal key={p.title} delay={i * 110}>
            <article className="group overflow-hidden rounded-xl2 bg-white border border-walnut/10 shadow-soft">
              <img src={p.img} alt={p.title} loading="lazy" className="aspect-[4/3] w-full object-cover transition duration-700 group-hover:scale-105" />
              <div className="p-6">
                <h2 className="font-display text-xl text-walnut">{p.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/60">{p.text}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial text-center">
          <Reveal>
            <h2 className="mx-auto max-w-2xl font-display text-3xl font-medium text-walnut sm:text-4xl">
              “We don't count what we make. We count what still matters decades from now.”
            </h2>
            <p className="mt-4 text-sm text-charcoal/55">Petar Ingman — Founder</p>
            <Link to="/shop" className="btn-primary mt-8">Shop Our Work</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
