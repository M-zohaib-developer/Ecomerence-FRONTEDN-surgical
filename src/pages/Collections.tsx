import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useProducts } from '@/lib/useProducts';
import Reveal from '@/components/Reveal';
import ProductCard from '@/components/ProductCard';

const COLLECTIONS = [
  {
    name: 'Nordlys Collection',
    note: 'Scandinavian clarity in pale oak. Clean lines, quiet proportions, rooms that breathe.',
    img: 'https://images.pexels.com/photos/3773579/pexels-photo-3773579.png?auto=compress&cs=tinysrgb&w=1100',
    filter: (c: string) => c === 'Nordlys Collection',
  },
  {
    name: 'Hearth Collection',
    note: 'Deep comfort for slow evenings — linen, low lines and warm timber.',
    img: 'https://images.pexels.com/photos/7670336/pexels-photo-7670336.jpeg?auto=compress&cs=tinysrgb&w=1100',
    filter: (c: string) => c === 'Hearth Collection',
  },
  {
    name: 'Terra Collection',
    note: 'Objects and boards for daily ritual, cut from the workshop\u2019s own offcuts.',
    img: 'https://images.pexels.com/photos/7195739/pexels-photo-7195739.jpeg?auto=compress&cs=tinysrgb&w=1100',
    filter: (c: string) => c === 'Terra Collection',
  },
];

export default function Collections() {
  const { products } = useProducts();

  return (
    <>
      <section className="bg-walnut py-20 text-ivory lg:py-28">
        <div className="container-editorial max-w-3xl">
          <p className="eyebrow text-copper-light anim-fade-up">Collections</p>
          <h1 className="mt-4 font-display text-4xl font-medium leading-tight sm:text-6xl anim-fade-up" style={{ animationDelay: '120ms' }}>
            Three stories in wood.
          </h1>
        </div>
      </section>

      {COLLECTIONS.map((col, ci) => {
        const items = products.filter((p) => col.filter(p.collection ?? ''));
        return (
          <section key={col.name} className={ci % 2 === 1 ? 'bg-cream' : 'bg-ivory'}>
            <div className="container-editorial grid gap-10 py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-20">
              <Reveal variant="clip" className="overflow-hidden rounded-xl2">
                <img src={col.img} alt={col.name} loading="lazy" className="aspect-[4/3] h-full w-full object-cover transition duration-700 hover:scale-105" />
              </Reveal>
              <div>
                <Reveal>
                  <p className="eyebrow text-copper">0{ci + 1}</p>
                  <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">{col.name}</h2>
                  <p className="mt-3 max-w-md text-charcoal/65">{col.note}</p>
                </Reveal>
                {items.length > 0 ? (
                  <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8">
                    {items.slice(0, 4).map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
                  </div>
                ) : (
                  <Link to={`/shop?collection=${encodeURIComponent(col.name)}`} className="btn-outline mt-8">
                    Explore {col.name} <ArrowUpRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </>
  );
}
