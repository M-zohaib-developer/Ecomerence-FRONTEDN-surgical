import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check, ChevronLeft, ChevronRight, ChevronRight as BreadCrumbChevron,
  Heart, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useProduct, useProducts } from '@/lib/useProducts';
import { formatPrice } from '@/lib/format';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { recordRecentlyViewed } from '@/lib/useRecentlyViewed';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import ProductCard from '@/components/ProductCard';

/* ─── Types ─────────────────────────────────────────────────────── */
interface ReviewRow {
  id: string;
  author: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: string;
}

type CartState = 'idle' | 'adding' | 'added';

const VARIANTS = ['Satin Finish', 'Mirror Polish', 'Gold-Plated (TC)'];
const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

/* ─── Main component ─────────────────────────────────────────────── */
export default function ProductDetail() {
  const { slug }            = useParams<{ slug: string }>();
  const { product, loading } = useProduct(slug);
  const { products }        = useProducts();
  const { addToCart }       = useCart();
  const { has, toggle }     = useWishlist();
  const { toast }           = useToast();
  const reduced             = useReducedMotion();

  const [imgIndex, setImgIndex]         = useState(0);
  const [variant, setVariant]           = useState(VARIANTS[0]);
  const [qty, setQty]                   = useState(1);
  const [cartState, setCartState]       = useState<CartState>('idle');
  const [wishPulse, setWishPulse]       = useState(false);
  const [reviews, setReviews]           = useState<ReviewRow[]>([]);
  const [reviewPage, setReviewPage]     = useState(0);
  const REVIEWS_PER_PAGE                = 3;

  /* refs for GSAP */
  const pageRef         = useRef<HTMLDivElement>(null);
  const heroRef         = useRef<HTMLDivElement>(null);
  const infoRef         = useRef<HTMLDivElement>(null);
  const relatedRef      = useRef<HTMLDivElement>(null);
  const recentRef       = useRef<HTMLDivElement>(null);
  const addedTimeout    = useRef<number>(0);

  /* ── Reset on slug change ── */
  useEffect(() => {
    setImgIndex(0);
    setQty(1);
    setCartState('idle');
    if (product) recordRecentlyViewed(product.id);
  }, [product]);

  /* ── Fetch reviews ── */
  useEffect(() => {
    if (!product) return;
    let alive = true;
    api.get<ReviewRow[]>(`/products/${product.id}/reviews`)
      .then((data) => { if (alive) setReviews(data); })
      .catch(() => {});
    return () => { alive = false; };
  }, [product]);

  /* ── Added-state auto-reset ── */
  useEffect(() => {
    if (cartState === 'added') {
      addedTimeout.current = window.setTimeout(() => setCartState('idle'), 2500);
    }
    return () => clearTimeout(addedTimeout.current);
  }, [cartState]);

  /* ── Page entrance GSAP ── */
  useEffect(() => {
    const page  = pageRef.current;
    const hero  = heroRef.current;
    const info  = infoRef.current;
    if (!page || !hero || !info || reduced || !product) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from(hero, { opacity: 0, x: -30, duration: 0.75 }, 0)
        .from(info.children, {
          opacity: 0, y: 28, stagger: 0.1, duration: 0.7,
        }, 0.15);
    }, page);

    return () => ctx.revert();
  }, [product, reduced]);

  /* ── Related + recent scroll animations ── */
  useEffect(() => {
    const related = relatedRef.current;
    const recent  = recentRef.current;
    if (reduced) return;

    const ctx = gsap.context(() => {
      [related, recent].forEach((section) => {
        if (!section) return;
        const cards = section.querySelectorAll('.product-card-wrap');
        ScrollTrigger.batch(cards, {
          onEnter: (batch) => {
            gsap.from(batch, {
              opacity: 0, y: 48, duration: 0.8, stagger: 0.1, ease: 'power3.out',
            });
          },
          start: 'top 90%',
          once: true,
        });
      });
    });

    return () => ctx.revert();
  }, [reduced, reviews]);

  /* ── Derived ── */
  const related = useMemo(
    () => product
      ? products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4)
      : [],
    [products, product]
  );

  const recent = useMemo(() => {
    try {
      const raw  = localStorage.getItem('surgipro-recent');
      const ids: string[] = raw ? JSON.parse(raw) : [];
      return ids
        .filter((id) => id !== product?.id)
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4) as typeof products;
    } catch { return []; }
  }, [products, product]);

  const pagedReviews = reviews.slice(
    reviewPage * REVIEWS_PER_PAGE,
    (reviewPage + 1) * REVIEWS_PER_PAGE
  );
  const totalPages = Math.ceil(reviews.length / REVIEWS_PER_PAGE);

  /* ── Derived (moved above handlers so wished is available in handleWish) ── */
  const wished  = has(product?.id ?? '');

  /* ── Handlers ── */
  const handleAdd = async () => {
    if (cartState !== 'idle') return;
    setCartState('adding');
    try {
      await addToCart(product!, variant, qty);
      setCartState('added');
      toast(`${product!.name} added to cart`);
    } catch {
      setCartState('idle');
    }
  };

  const handleWish = async () => {
    setWishPulse(true);
    setTimeout(() => setWishPulse(false), 500);
    await toggle(product!.id);
    toast(wished ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const changeQty = (delta: number) => {
    setQty((q) => Math.max(1, Math.min(product?.stock ?? 1, q + delta)));
  };

  /* ── Loading skeleton ── */
  if (loading) {
    const skeletonWidths = ['w-2/3', 'w-1/3', 'w-full', 'w-2/3', 'w-1/3'];
    return (
      <div className="container-editorial grid gap-10 py-16 lg:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse rounded-xl2 bg-cream" />
        <div className="space-y-4 py-6">
          {skeletonWidths.map((w, i) => (
            <div key={i} className={`h-5 ${w} animate-pulse rounded bg-cream`} />
          ))}
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-editorial py-28 text-center">
        <p className="font-display text-3xl text-walnut">Piece not found</p>
        <p className="mt-3 text-charcoal/60">It may have sold out or moved.</p>
        <Link to="/shop" className="btn-primary mt-6">Back to the Shop</Link>
      </div>
    );
  }

  const onSale  = product.compare_at_price != null && product.compare_at_price > product.price;
  const images  = product.images.length ? product.images : [''];

  return (
    <div ref={pageRef}>
      {/* ── Breadcrumb ── */}
      <nav
        className="container-editorial flex items-center gap-1.5 pt-6 text-xs text-charcoal/50"
        aria-label="Breadcrumb"
      >
        <Link to="/" className="hover:text-walnut transition-colors">Home</Link>
        <BreadCrumbChevron className="h-3 w-3" />
        <Link to="/shop" className="hover:text-walnut transition-colors">Shop</Link>
        <BreadCrumbChevron className="h-3 w-3" />
        <span className="text-walnut">{product.name}</span>
      </nav>

      {/* ── Main grid ── */}
      <section className="container-editorial grid gap-10 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">

        {/* ── Gallery ── */}
        <div ref={heroRef}>
          {/* Main image with AnimatePresence crossfade */}
          <div className="relative overflow-hidden rounded-xl2 bg-cream">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={images[imgIndex]}
                src={images[imgIndex]}
                alt={product.name}
                initial={{ opacity: 0, scale: reduced ? 1 : 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
                transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT }}
                className="aspect-[4/5] w-full object-cover"
              />
            </AnimatePresence>

            {onSale && (
              <span className="absolute left-4 top-4 rounded-full bg-copper px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 text-white">
                Sale
              </span>
            )}

            {/* Prev / next arrows (desktop) */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImgIndex((i) => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-white/80 backdrop-blur text-walnut shadow-soft transition hover:bg-white hover:scale-105"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setImgIndex((i) => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-white/80 backdrop-blur text-walnut shadow-soft transition hover:bg-white hover:scale-105"
                  aria-label="Next image"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setImgIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={imgIndex === i}
                  className="relative h-20 w-16 overflow-hidden rounded-lg sm:h-24 sm:w-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-copper"
                >
                  <img
                    src={img}
                    alt=""
                    className={`h-full w-full object-cover transition-all duration-300 ${
                      imgIndex === i ? 'scale-105' : 'opacity-55 hover:opacity-85'
                    }`}
                    loading="lazy"
                  />
                  {/* Active indicator with layoutId */}
                  {imgIndex === i && (
                    <motion.div
                      layoutId="thumb-ring"
                      className="absolute inset-0 rounded-lg border-2 border-copper"
                      transition={{ duration: 0.3, ease: EASE_OUT }}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Product info ── */}
        <div ref={infoRef} className="lg:py-4 flex flex-col gap-0">

          {/* Collection / category eyebrow */}
          <p className="eyebrow text-copper">{product.collection ?? product.category}</p>

          {/* Title */}
          <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-3 flex items-center gap-2">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s < Math.round(product.rating) ? 'fill-copper text-copper' : 'text-walnut/25'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-charcoal/55">
              {product.rating} · {product.review_count} reviews
            </span>
          </div>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-3xl text-walnut">
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className="text-lg text-charcoal/45 line-through">
                {formatPrice(product.compare_at_price!)}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="mt-5 leading-relaxed text-charcoal/70">{product.description}</p>

          {/* Variant selector */}
          <div className="mt-7">
            <p className="eyebrow text-charcoal/60">Finish</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {VARIANTS.map((v) => (
                <motion.button
                  key={v}
                  onClick={() => setVariant(v)}
                  aria-pressed={variant === v}
                  whileTap={reduced ? {} : { scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className={`rounded-full border px-5 py-2.5 text-sm transition-all duration-300 ${
                    variant === v
                      ? 'border-walnut bg-walnut text-ivory shadow-soft'
                      : 'border-walnut/25 text-walnut hover:border-walnut'
                  }`}
                >
                  {v}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Qty + Add to cart */}
          <div className="mt-7 flex flex-wrap items-center gap-4">

            {/* Quantity selector */}
            <div className="flex items-center rounded-full border border-walnut/20 bg-white">
              <motion.button
                onClick={() => changeQty(-1)}
                whileTap={reduced ? {} : { scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 600, damping: 20 }}
                className="grid h-11 w-11 place-items-center rounded-full text-walnut transition hover:bg-cream"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </motion.button>

              <motion.span
                key={qty}
                initial={reduced ? {} : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="w-8 text-center font-medium tabular-nums"
                aria-live="polite"
              >
                {qty}
              </motion.span>

              <motion.button
                onClick={() => changeQty(1)}
                whileTap={reduced ? {} : { scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 600, damping: 20 }}
                className="grid h-11 w-11 place-items-center rounded-full text-walnut transition hover:bg-cream"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Add to cart */}
            <button
              onClick={handleAdd}
              disabled={cartState === 'adding' || product.stock === 0}
              className="btn-primary flex-1 min-w-[200px] relative overflow-hidden disabled:opacity-70"
            >
              <AnimatePresence mode="wait" initial={false}>
                {cartState === 'adding' && (
                  <motion.span
                    key="spin"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <span className="h-4 w-4 rounded-full border-2 border-ivory/30 border-t-ivory animate-spin" />
                    Adding…
                  </motion.span>
                )}
                {cartState === 'added' && (
                  <motion.span
                    key="added"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <Check className="h-4 w-4" /> Added to Cart
                  </motion.span>
                )}
                {cartState === 'idle' && (
                  <motion.span
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {product.stock === 0
                      ? 'Sold Out'
                      : `Add to Cart — ${formatPrice(product.price * qty)}`}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            {/* Wishlist */}
            <motion.button
              onClick={handleWish}
              animate={wishPulse && !reduced ? { scale: [1, 1.3, 1] } : { scale: 1 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={wished}
              className={`grid h-12 w-12 place-items-center rounded-full border transition ${
                wished
                  ? 'border-copper bg-copper text-white'
                  : 'border-walnut/25 text-walnut hover:border-walnut'
              }`}
            >
              <Heart className={`h-5 w-5 ${wished ? 'fill-current' : ''}`} />
            </motion.button>
          </div>

          {/* Specs */}
          <dl className="mt-9 space-y-3 rounded-xl2 border border-walnut/10 bg-white p-6 text-sm">
            {[
              ['Material',   product.material],
              ['Dimensions', product.dimensions],
              ['Finish',     product.finish],
              ['Care',       product.care],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4">
                <dt className="w-24 shrink-0 text-charcoal/50">{k}</dt>
                <dd className="text-charcoal/80">{v}</dd>
              </div>
            ))}
          </dl>

          {/* Delivery promises */}
          <div className="mt-6 grid gap-3 text-sm text-charcoal/65 sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <Truck       className="h-4 w-4 text-copper shrink-0" /> Free EU shipping €150+
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-copper shrink-0" /> 25-year guarantee
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw   className="h-4 w-4 text-copper shrink-0" /> 30-day returns
            </p>
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      {reviews.length > 0 && (
        <section className="container-editorial py-14 lg:py-20">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-3 mb-10">
            <div>
              <p className="eyebrow text-copper">Reviews</p>
              <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">
                What owners say
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s < Math.round(product.rating) ? 'fill-copper text-copper' : 'text-walnut/25'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-charcoal/55">
                {product.rating} from {product.review_count} owners
              </span>
            </div>
          </div>

          {/* Cards */}
          <AnimatePresence mode="wait">
            <motion.div
              key={reviewPage}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EASE_OUT }}
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {pagedReviews.map((r) => (
                <figure
                  key={r.id}
                  className="card-surface flex h-full flex-col p-6"
                >
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s < r.rating ? 'fill-copper text-copper' : 'text-walnut/25'
                        }`}
                      />
                    ))}
                  </div>
                  {r.title && (
                    <p className="mt-3 font-display text-lg text-walnut">{r.title}</p>
                  )}
                  <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/65">
                    {r.body}
                  </blockquote>
                  <figcaption className="mt-4 border-t border-walnut/10 pt-3 text-xs text-charcoal/50">
                    {r.author} ·{' '}
                    {new Date(r.createdAt).toLocaleDateString('en-GB', {
                      month: 'short', year: 'numeric',
                    })}
                  </figcaption>
                </figure>
              ))}
            </motion.div>
          </AnimatePresence>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                onClick={() => setReviewPage((p) => Math.max(0, p - 1))}
                disabled={reviewPage === 0}
                className="grid h-10 w-10 place-items-center rounded-full border border-walnut/20 text-walnut transition hover:bg-cream disabled:opacity-30"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm text-charcoal/60">
                {reviewPage + 1} / {totalPages}
              </span>
              <button
                onClick={() => setReviewPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={reviewPage === totalPages - 1}
                className="grid h-10 w-10 place-items-center rounded-full border border-walnut/20 text-walnut transition hover:bg-cream disabled:opacity-30"
                aria-label="Next reviews"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ── Related products ── */}
      {related.length > 0 && (
        <div ref={relatedRef} className="bg-cream py-16 lg:py-20">
          <div className="container-editorial">
            <p className="eyebrow text-copper">More Like This</p>
            <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">
              You may also like
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
              {related.map((p, i) => (
                <div key={p.id} className="product-card-wrap">
                  <ProductCard product={p} index={i} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Recently viewed ── */}
      {recent.length > 0 && (
        <div ref={recentRef} className="container-editorial py-16 lg:py-20">
          <p className="eyebrow text-copper">Your Journey</p>
          <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">
            Recently viewed
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {recent.map((p, i) => (
              <div key={p.id} className="product-card-wrap">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
