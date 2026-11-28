import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useProducts } from '@/lib/useProducts';
import { useContent } from '@/lib/useContent';
import { api } from '@/lib/api';
import ProductCard from '@/components/ProductCard';

interface CollectionItem {
  id: string;
  name: string;
  slug: string;
  note: string | null;
  image: string | null;
  sortOrder: number;
}

export default function Collections() {
  const { t } = useContent('shop');
  const { products } = useProducts();
  const [collections, setCollections] = useState<CollectionItem[]>([]);
  const heroRef      = useRef<HTMLElement>(null);
  const reduced      = useReducedMotion();

  useEffect(() => {
    api.get<CollectionItem[]>('/collections')
      .then(setCollections)
      .catch(() => {});
  }, []);

  /* ── Hero entrance ── */
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(hero.querySelectorAll('.hero-line'), {
        opacity: 0, y: 36,
        duration: 0.85, stagger: 0.13, ease: 'power3.out',
      });
    }, hero);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <>
      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative flex min-h-[380px] items-center overflow-hidden bg-[#1C0E07] md:min-h-[420px]"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${t('collections_hero', 'image', 'https://images.unsplash.com/photo-1578496781985-452d4a934d50?w=1600&auto=format&fit=crop&q=80')}')` }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #1C0E07 0%, rgba(28,14,7,0.92) 38%, rgba(28,14,7,0.55) 62%, rgba(28,14,7,0.0) 100%)' }} />
        <div className="relative z-10 px-6 py-20 md:px-12 lg:px-20">
          <div className="max-w-xl">
            <div className="hero-line mb-5 flex items-center gap-5">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D58A5B]">{t('collections_hero', 'eyebrow', 'Collections')}</span>
              <span className="h-px w-20 bg-[#A76B46]/60" />
            </div>
            <h1 className="hero-line font-display text-6xl font-medium leading-none text-[#F8F1E7] md:text-7xl lg:text-8xl" dangerouslySetInnerHTML={{ __html: t('collections_hero', 'title', 'Three sets<br class="hidden sm:block" /> of precision.') }} />
            <p className="hero-line mt-5 max-w-sm text-sm leading-7 text-[#D7C8B8] md:text-base">
              {t('collections_hero', 'subtitle', 'Each collection is curated for a specific surgical discipline. These are ours.')}
            </p>
            <a
              href="#collections"
              className="hero-line group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-7 py-3 text-sm font-medium text-[#E59A65] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white"
            >
              Explore Collections
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* ── Collection rows ── */}
      {collections.map((col, ci) => (
        <CollectionRow
          key={col.id}
          col={col}
          ci={ci}
          products={products}
          reduced={reduced}
        />
      ))}
    </>
  );
}

/* ── Individual collection row ── */
function CollectionRow({
  col,
  ci,
  products,
  reduced,
}: {
  col: CollectionItem;
  ci: number;
  products: ReturnType<typeof useProducts>['products'];
  reduced: boolean;
}) {
  const rowRef      = useRef<HTMLElement>(null);
  const imageRef    = useRef<HTMLDivElement>(null);
  const textRef     = useRef<HTMLDivElement>(null);
  const gridRef     = useRef<HTMLDivElement>(null);

  const items = products.filter((p) => p.collection === col.name);

  useEffect(() => {
    const row   = rowRef.current;
    const image = imageRef.current;
    const text  = textRef.current;
    const grid  = gridRef.current;
    if (!row || !image || !text || reduced) return;

    const ctx = gsap.context(() => {
      gsap.from(image, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 1.2,
        ease: 'power4.inOut',
        scrollTrigger: { trigger: image, start: 'top 82%' },
      });

      const img = image.querySelector('img') as HTMLElement;
      if (img) {
        gsap.to(img, {
          y: -40,
          ease: 'none',
          scrollTrigger: {
            trigger: row,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1.2,
          },
        });
      }

      gsap.from(text.children, {
        opacity: 0, y: 32,
        duration: 0.8, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: text, start: 'top 85%' },
      });

      if (grid) {
        const cards = grid.querySelectorAll('.product-card-wrap');
        ScrollTrigger.batch(cards, {
          onEnter: (batch) => {
            gsap.from(batch, {
              opacity: 0, y: 48,
              duration: 0.8, stagger: 0.1, ease: 'power3.out',
            });
          },
          start: 'top 90%',
          once: true,
        });
      }
    }, row);

    return () => ctx.revert();
  }, [reduced, items.length]);

  return (
    <section
      ref={rowRef}
      className={ci % 2 === 1 ? 'bg-cream' : 'bg-ivory'}
    >
      <div className="container-editorial grid gap-10 py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-20">

        {/* Image */}
        <div
          ref={imageRef}
          className="overflow-hidden rounded-xl2"
          style={{ clipPath: 'inset(0 0 100% 0)' }}
        >
          <img
            src={col.image || 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=1100&auto=format&fit=crop&q=80'}
            alt={col.name}
            loading="lazy"
            className="aspect-[4/3] h-full w-full object-cover transition duration-700 hover:scale-105"
          />
        </div>

        {/* Text + products */}
        <div>
          <div ref={textRef} className="flex flex-col gap-0">
            <p className="eyebrow text-copper">0{ci + 1}</p>
            <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">
              {col.name}
            </h2>
            <p className="mt-3 max-w-md text-charcoal/65">{col.note}</p>
          </div>

          {items.length > 0 ? (
            <div
              ref={gridRef}
              className="mt-8 grid grid-cols-2 gap-x-5 gap-y-8"
            >
              {items.slice(0, 4).map((p, i) => (
                <div key={p.id} className="product-card-wrap">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
            </div>
          ) : (
            <Link
              to={`/shop?collection=${encodeURIComponent(col.name)}`}
              className="btn-outline mt-8 self-start inline-flex"
            >
              Explore {col.name} <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
