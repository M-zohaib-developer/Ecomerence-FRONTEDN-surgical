import Reveal from '@/components/Reveal';

const STEPS = [
  { n: '01', title: 'Sourcing', text: 'We buy whole logs at auction, never bulk lumber. Each trunk is chosen at the sawmill for grain, colour and character.' },
  { n: '02', title: 'Air Drying', text: 'Boards rest eighteen months in the open yard until moisture content matches the homes they will live in.' },
  { n: '03', title: 'Joinery', text: 'Mortise-and-tenon, dovetails and steam bending — cut by hand to tolerances machines still miss.' },
  { n: '04', title: 'Surface', text: 'Seven grits of hand sanding, from 80 to 400, until the surface feels like river stone.' },
  { n: '05', title: 'Oil & Wax', text: 'Natural hardwax oils and beeswax feed the wood instead of sealing it under plastic.' },
  { n: '06', title: 'Signing', text: 'The maker signs the underside. It is a quiet promise, and a repair ticket that never expires.' },
];

export default function Craftsmanship() {
  return (
    <>
      <section className="bg-forest py-20 text-ivory lg:py-28">
        <div className="container-editorial max-w-3xl">
          <p className="eyebrow text-copper-light anim-fade-up">Our Craftsmanship</p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-tight sm:text-6xl anim-fade-up" style={{ animationDelay: '120ms' }}>
            Six steps. No shortcuts.
          </h1>
          <p className="mt-6 leading-relaxed text-ivory/70 anim-fade-up" style={{ animationDelay: '240ms' }}>
            From forest to front door, every Pingint3 piece passes through the same patient hands.
            This is how.
          </p>
        </div>
      </section>

      <section className="container-editorial py-16 lg:py-24">
        <div className="grid gap-x-14 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <Reveal key={s.n} delay={(i % 3) * 100}>
              <article className="border-t-2 border-copper/50 pt-6">
                <p className="font-display text-4xl text-copper">{s.n}</p>
                <h2 className="mt-3 font-display text-2xl text-walnut">{s.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-charcoal/65">{s.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial grid items-center gap-12 lg:grid-cols-2">
          <Reveal variant="clip" className="overflow-hidden rounded-xl2">
            <img src="https://images.pexels.com/photos/6790088/pexels-photo-6790088.jpeg?auto=compress&cs=tinysrgb&w=1100" alt="Hands shaping wood with a hand plane" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </Reveal>
          <Reveal>
            <p className="eyebrow text-copper">The Workshop</p>
            <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">Visit us in Ljubljana.</h2>
            <p className="mt-4 leading-relaxed text-charcoal/65">
              We open the doors every first Saturday of the month. Watch the lathe spin, smell the
              shavings, and take home an offcut of the piece you fell for.
            </p>
          </Reveal>
        </div>
      </section>
    </>
  );
}
