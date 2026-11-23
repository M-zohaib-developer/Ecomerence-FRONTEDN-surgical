import Reveal from '../Reveal';

const GALLERY = [
  {
    img: 'https://images.pexels.com/photos/7180275/pexels-photo-7180275.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Dining setting on an Oslo table',
    span: 'row-span-2',
  },
  {
    img: 'https://images.pexels.com/photos/12277130/pexels-photo-12277130.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Bedside corner with Luna table',
    span: '',
  },
  {
    img: 'https://images.pexels.com/photos/10877168/pexels-photo-10877168.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Outdoor setting in the garden',
    span: '',
  },
  {
    img: 'https://images.pexels.com/photos/13657161/pexels-photo-13657161.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Classic wooden interior',
    span: '',
  },
  {
    img: 'https://images.pexels.com/photos/8589124/pexels-photo-8589124.jpeg?auto=compress&cs=tinysrgb&w=800',
    alt: 'Cabinet in warm light',
    span: '',
  },
];

export default function LifestyleGallery() {
  return (
    <section className="bg-cream py-20 lg:py-28">
      <div className="container-editorial">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-copper">In Your Homes</p>
          <h2 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">
            Pingint3, lived in.
          </h2>
        </Reveal>
      </div>
      <div className="container-editorial mt-10 grid h-[420px] grid-cols-2 gap-4 sm:h-[520px] lg:grid-cols-4 lg:gap-5">
        {GALLERY.map((g, i) => (
          <Reveal key={g.img} delay={i * 90} variant="clip" className={`overflow-hidden rounded-xl2 ${g.span} ${i === 3 ? 'hidden lg:block' : ''}`}>
            <img
              src={g.img}
              alt={g.alt}
              loading="lazy"
              className="h-full w-full object-cover transition duration-700 hover:scale-105"
            />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
