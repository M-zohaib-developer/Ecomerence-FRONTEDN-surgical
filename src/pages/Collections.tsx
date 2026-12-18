import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useProducts } from '@/lib/useProducts';
import { useContent } from '@/lib/useContent';
import { api } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { soldOutLast } from '@/lib/stock';
import { collectionHref } from '@/lib/useCatalog';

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
        className="relative flex min-h-[380px] items-center overflow-hidden bg-footer md:min-h-[420px]"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${t('collections_hero', 'image', '/uploads/library/theatre-teal.webp')}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-footer via-footer/90 to-transparent" />
        <div className="container-editorial relative z-10 py-20">
          <div className="max-w-xl">
            <p className="hero-line eyebrow" style={{ color: 'rgb(var(--rgb-accent))' }}>
              {t('collections_hero', 'eyebrow', 'Collections')}
            </p>
            <h1 className="hero-line mt-5 font-display text-[48px] font-medium leading-[0.98] tracking-tightest text-white sm:text-[64px] lg:text-[76px]" dangerouslySetInnerHTML={{ __html: t('collections_hero', 'title', 'Three sets<br class="hidden sm:block" /> of precision.') }} />
            <p className="hero-line mt-5 max-w-sm text-[15px] leading-relaxed text-white/70 md:text-base">
              {t('collections_hero', 'subtitle', 'Each collection is curated for a specific surgical discipline. These are ours.')}
            </p>
            <a
              href="#collections"
              className="hero-line btn-accent mt-8 inline-flex"
            >
              {t('collections_hero', 'cta', 'Explore Collections')}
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

  const items = soldOutLast(products.filter((p) => p.collection === col.name));

  useEffect(() => {
    const row   = rowRef.current;
    const image = imageRef.current;
    const text  = textRef.current;
    const grid  = gridRef.current;
    if (!row || !image || !text || reduced) return;

    const ctx = gsap.context(() => {
      /* fromTo: the image is visible by default (reduced motion / no JS) and revealed on scroll otherwise. */
      gsap.fromTo(image,
        { clipPath: 'inset(0 0 100% 0)' },
        {
          clipPath: 'inset(0 0 0% 0)',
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
      className={ci % 2 === 1 ? 'bg-surface-alt' : 'bg-surface'}
    >
      <div className="container-editorial grid gap-10 py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:py-20">

        {/* Image */}
        <div
          ref={imageRef}
          className="overflow-hidden rounded-xl2"
        >
          <img
            src={col.image || '/uploads/library/instrument-tray-gauze.webp'}
            alt={col.name}
            loading="lazy"
            className="aspect-[4/3] h-full w-full object-cover transition duration-700 hover:scale-105"
          />
        </div>

        {/* Text + products */}
        <div>
          <div ref={textRef} className="flex flex-col gap-0">
            <p className="eyebrow text-accent">0{ci + 1}</p>
            <h2 className="mt-3 font-display text-3xl font-medium text-ink sm:text-4xl">
              {col.name}
            </h2>
            <p className="mt-3 max-w-md text-muted">{col.note}</p>
          </div>

          {items.length > 0 && (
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
          )}
          <Link
            to={collectionHref(col)}
            className="btn-outline mt-8 self-start inline-flex"
          >
            {items.length > 4 ? `View all ${items.length} in ${col.name}` : `Shop ${col.name}`} <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
