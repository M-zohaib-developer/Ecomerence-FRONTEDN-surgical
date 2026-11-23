import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '../Reveal';
import ProductCard from '../ProductCard';
import type { Product } from '@/lib/types';

interface Props {
  title: string;
  eyebrow: string;
  products: Product[];
  viewAllTo?: string;
  dark?: boolean;
}

export default function ProductSection({ title, eyebrow, products, viewAllTo = '/shop', dark = false }: Props) {
  if (products.length === 0) return null;

  return (
    <section className={dark ? 'bg-walnut py-20 lg:py-28' : 'bg-cream py-20 lg:py-28'}>
      <div className="container-editorial">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Reveal>
            <p className={`eyebrow ${dark ? 'text-copper-light' : 'text-copper'}`}>{eyebrow}</p>
            <h2 className={`mt-3 font-display text-4xl font-medium sm:text-5xl ${dark ? 'text-ivory' : 'text-walnut'}`}>
              {title}
            </h2>
          </Reveal>
          <Reveal delay={150}>
            <Link
              to={viewAllTo}
              className={`group inline-flex items-center gap-2 text-sm font-medium transition ${
                dark ? 'text-ivory hover:text-copper-light' : 'text-walnut hover:text-copper'
              }`}
            >
              View all
              <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {products.slice(0, 4).map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
