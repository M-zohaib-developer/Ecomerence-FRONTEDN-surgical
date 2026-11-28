import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext';
import { useProducts } from '@/lib/useProducts';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import ProductCard from '@/components/ProductCard';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Wishlist() {
  const { productIds }        = useWishlist();
  const { products, loading } = useProducts();
  const saved                 = products.filter((p) => productIds.has(p.id));
  const pageRef               = useRef<HTMLElement>(null);
  const gridRef               = useRef<HTMLDivElement>(null);
  const reduced               = useReducedMotion();

  /* Heading entrance */
  useEffect(() => {
    const page = pageRef.current;
    if (!page || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        page.querySelectorAll('.page-line'),
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }
      );
    }, page);
    return () => ctx.revert();
  }, [reduced]);

  /* Grid stagger */
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || reduced || loading || saved.length === 0) return;
    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll('.product-card-wrap');
      ScrollTrigger.batch(cards, {
        onEnter: (batch) => {
          gsap.fromTo(batch,
            { opacity: 0, y: 44 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }
          );
        },
        start: 'top 90%',
        once: true,
      });
    }, grid);
    return () => ctx.revert();
  }, [reduced, loading, saved.length]);

  return (
    <section ref={pageRef} className="container-editorial py-14 lg:py-20">
      <p className="page-line eyebrow text-accent">Saved Instruments</p>
      <h1 className="page-line mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
        Wishlist
      </h1>

      {loading ? (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[4/5] rounded-xl2 bg-surface-alt" />
            </div>
          ))}
        </div>
      ) : saved.length === 0 ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="mt-12 flex flex-col items-center text-center"
        >
          <div className="grid h-32 w-32 place-items-center rounded-full bg-surface-alt">
            <Heart className="h-14 w-14 text-ink/30" strokeWidth={1.1} />
          </div>
          <p className="mt-6 font-display text-2xl text-ink">No saved instruments yet</p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Tap the heart on any product to keep it here for later.
          </p>
          <Link to="/shop" className="btn-primary mt-6">Discover the Shop</Link>
        </motion.div>
      ) : (
        <div
          ref={gridRef}
          className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4"
        >
          {saved.map((p, i) => (
            <div key={p.id} className="product-card-wrap">
              <ProductCard product={p} index={i} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
