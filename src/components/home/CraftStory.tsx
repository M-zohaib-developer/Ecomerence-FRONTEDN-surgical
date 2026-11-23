import { Link } from 'react-router-dom';
import Reveal from '../Reveal';

const VALUES = [
  { stat: '100%', label: 'FSC-certified timber, traceable to forest' },
  { stat: '25 yrs', label: 'Structural guarantee on every furniture piece' },
  { stat: '0', label: 'Machine-sanded shortcuts — seven grits, by hand' },
];

export default function CraftStory() {
  return (
    <section className="relative overflow-hidden bg-ivory py-20 lg:py-32">
      <div className="container-editorial grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal variant="clip" className="relative">
          <div className="overflow-hidden rounded-xl2">
            <img
              src="https://images.pexels.com/photos/5974285/pexels-photo-5974285.jpeg?auto=compress&cs=tinysrgb&w=1000"
              alt="Craftsman shaping wood in the workshop"
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-8 -right-4 hidden w-52 overflow-hidden rounded-xl2 border-4 border-ivory shadow-lifted sm:block lg:-right-10 lg:w-64">
            <img
              src="https://images.pexels.com/photos/6790088/pexels-photo-6790088.jpeg?auto=compress&cs=tinysrgb&w=600"
              alt="Wood grain detail"
              loading="lazy"
              className="aspect-square w-full object-cover"
            />
          </div>
        </Reveal>

        <div>
          <Reveal>
            <p className="eyebrow text-copper">Our Craft</p>
            <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-walnut sm:text-5xl lg:text-[3.4rem]">
              Slow made, in a fast world.
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="mt-6 text-base leading-relaxed text-charcoal/70">
              Every Pingint3 piece begins as a single board, air-dried for eighteen months in our
              yard. It is cut, joined and finished by a small team of makers who sign the underside
              of their work — a quiet promise that what you bring home will outlive its trends.
            </p>
          </Reveal>
          <Reveal delay={220}>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              {VALUES.map((v) => (
                <div key={v.stat}>
                  <p className="font-display text-3xl text-copper">{v.stat}</p>
                  <p className="mt-2 text-[13px] leading-relaxed text-charcoal/60">{v.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={300}>
            <Link to="/craftsmanship" className="btn-primary mt-10">
              Inside the Workshop
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
