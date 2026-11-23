import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '../Reveal';

const CATEGORIES = [
  {
    name: 'Furniture',
    to: '/shop?category=Furniture',
    img: 'https://images.pexels.com/photos/12277129/pexels-photo-12277129.jpeg?auto=compress&cs=tinysrgb&w=900',
    count: '4 pieces',
  },
  {
    name: 'Seating',
    to: '/shop?category=Seating',
    img: 'https://images.pexels.com/photos/11591259/pexels-photo-11591259.jpeg?auto=compress&cs=tinysrgb&w=900',
    count: '2 pieces',
  },
  {
    name: 'Storage',
    to: '/shop?category=Storage',
    img: 'https://images.pexels.com/photos/11643074/pexels-photo-11643074.jpeg?auto=compress&cs=tinysrgb&w=900',
    count: '2 pieces',
  },
  {
    name: 'Outdoor',
    to: '/shop?category=Outdoor',
    img: 'https://images.pexels.com/photos/10165388/pexels-photo-10165388.jpeg?auto=compress&cs=tinysrgb&w=900',
    count: '1 piece',
  },
  {
    name: 'Kitchen & Decor',
    to: '/shop?category=Kitchen',
    img: 'https://images.pexels.com/photos/7195739/pexels-photo-7195739.jpeg?auto=compress&cs=tinysrgb&w=900',
    count: '3 pieces',
  },
];

export default function Categories() {
  return (
    <section className="container-editorial py-20 lg:py-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Reveal>
          <p className="eyebrow text-copper">Shop by Category</p>
          <h2 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">
            Every room, every ritual
          </h2>
        </Reveal>
        <Reveal delay={150}>
          <Link to="/shop" className="group inline-flex items-center gap-2 text-sm font-medium text-walnut transition hover:text-copper">
            View all products
            <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </Reveal>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:grid-rows-2">
        {CATEGORIES.map((cat, i) => (
          <Reveal
            key={cat.name}
            delay={i * 90}
            className={
              i === 0
                ? 'col-span-2 row-span-2 lg:col-span-2'
                : i === 4
                ? 'col-span-2 lg:col-span-2'
                : ''
            }
          >
            <Link
              to={cat.to}
              className={`group relative block w-full overflow-hidden rounded-xl2 bg-cream ${
                i === 0 ? 'aspect-square lg:aspect-auto lg:h-full lg:min-h-[560px]' : 'aspect-[4/3]'
              }`}
            >
              <img
                src={cat.img}
                alt={cat.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/65 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-ivory">
                <div>
                  <h3 className="font-display text-2xl">{cat.name}</h3>
                  <p className="mt-1 text-xs uppercase tracking-widest2 text-ivory/70">{cat.count}</p>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-ivory/15 backdrop-blur transition duration-300 group-hover:bg-copper">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
