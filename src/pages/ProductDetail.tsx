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
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { recordRecentlyViewed } from '@/lib/useRecentlyViewed';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import ProductCard from '@/components/ProductCard';
import { isSoldOut, soldOutLast, stockStatus } from '@/lib/stock';
import { useCatalog, categoryHref, collectionHref } from '@/lib/useCatalog';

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
  const { settings: storeSettings } = useStoreSettings();
  const freeShipFrom = storeSettings.freeShippingThreshold;
  const { product, loading } = useProduct(slug);
  const { products }        = useProducts();
  const { addToCart }       = useCart();
  const { has, toggle }     = useWishlist();
  const { toast }           = useToast();
  const reduced             = useReducedMotion();
  const { categories, collections } = useCatalog();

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
      ? soldOutLast(products.filter((p) => p.id !== product.id && p.category === product.category)).slice(0, 4)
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
    if (cartState !== 'idle' || !product || isSoldOut(product)) return;
    setCartState('adding');
    try {
      if (!(await addToCart(product, variant, qty))) { setCartState('idle'); return; }   // waiting for sign-in
      setCartState('added');
      toast(`${product.name} added to cart`);
    } catch (err) {
      setCartState('idle');
      toast(err instanceof Error && err.message ? err.message : 'Could not add to cart. Please try again.');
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
        <div className="aspect-[4/5] animate-pulse rounded-xl2 bg-surface-alt" />
        <div className="space-y-4 py-6">
          {skeletonWidths.map((w, i) => (
            <div key={i} className={`h-5 ${w} animate-pulse rounded bg-surface-alt`} />
          ))}
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-editorial py-28 text-center">
        <p className="font-display text-3xl text-ink">Instrument not found</p>
        <p className="mt-3 text-muted">It may have sold out or moved.</p>
        <Link to="/shop" className="btn-primary mt-6">Back to the Shop</Link>
      </div>
    );
  }

  const onSale  = product.compare_at_price != null && product.compare_at_price > product.price;
  const images  = product.images.length ? product.images : [''];
  const soldOut = isSoldOut(product);
  const status  = stockStatus(product);
  const categoryItem   = categories.find((c) => c.name === product.category);
  const collectionItem = collections.find((c) => c.name === product.collection);

  return (
    <div ref={pageRef}>
      {/* ── Breadcrumb ── */}
      <nav
        className="container-editorial flex items-center gap-1.5 pt-5 pb-2 text-[11px] text-muted"
        aria-label="Breadcrumb"
      >
        <Link to="/" className="hover:text-ink transition-colors">Home</Link>
        <BreadCrumbChevron className="h-3 w-3" />
        <Link to="/shop" className="hover:text-ink transition-colors">Shop</Link>
        {product.category && (
          <>
            <BreadCrumbChevron className="h-3 w-3" />
            <Link
              to={categoryItem ? categoryHref(categoryItem) : `/shop?category=${encodeURIComponent(product.category)}`}
              className="hover:text-ink transition-colors whitespace-nowrap"
            >
              {product.category}
            </Link>
          </>
        )}
        <BreadCrumbChevron className="h-3 w-3" />
        <span className="text-ink truncate">{product.name}</span>
      </nav>

      {/* ── Main grid ── */}
      <section className="container-editorial grid gap-8 py-5 lg:grid-cols-2 lg:gap-12 lg:py-8">

        {/* ── Gallery ── */}
        <div ref={heroRef}>
          {/* Main image with AnimatePresence crossfade */}
          <div className="relative overflow-hidden rounded-xl2 bg-surface-alt">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={images[imgIndex]}
                src={images[imgIndex]}
                alt={product.name}
                initial={{ opacity: 0, scale: reduced ? 1 : 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
                transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT }}
                className={`aspect-[4/5] w-full object-cover ${soldOut ? 'grayscale-[45%] opacity-85' : ''}`}
              />
            </AnimatePresence>

            {soldOut && (
              <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[rgb(var(--rgb-footer))] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-widest2 text-white shadow-soft">
                <span className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--rgb-sale))]" aria-hidden />
                Sold Out
              </span>
            )}

            {!soldOut && onSale && (
              <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 text-white">
                Sale
              </span>
            )}

            {/* Prev / next arrows (desktop) */}
            {images.length > 1 && (
              <>
                <button
                  onClick={() => setImgIndex((i) => (i - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-surface/80 backdrop-blur text-ink shadow-soft transition hover:bg-surface hover:scale-105"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setImgIndex((i) => (i + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 grid h-9 w-9 place-items-center rounded-full bg-surface/80 backdrop-blur text-ink shadow-soft transition hover:bg-surface hover:scale-105"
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
                  className="relative h-20 w-16 overflow-hidden rounded-lg sm:h-24 sm:w-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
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
                      className="absolute inset-0 rounded-lg border-2 border-accent"
                      transition={{ duration: 0.3, ease: EASE_OUT }}
                    />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Product info ── */}
        <div ref={infoRef} className="lg:py-2 flex flex-col gap-0">

          {/* Collection / category eyebrow */}
          {collectionItem ? (
            <Link to={collectionHref(collectionItem)} className="eyebrow text-accent hover:text-accent-hover transition-colors self-start">
              {product.collection}
            </Link>
          ) : (
            <p className="eyebrow text-accent">{product.collection ?? product.category}</p>
          )}

          {/* Title */}
          <h1 className="mt-2.5 font-display text-[32px] font-medium text-ink leading-[1.1] sm:text-[40px]">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="mt-2.5 flex items-center gap-2">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, s) => (
                <Star
                  key={s}
                  className={`h-4 w-4 ${
                    s < Math.round(product.rating) ? 'fill-accent text-accent' : 'text-ink/25'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-muted">
              {product.rating} · {product.review_count} reviews
            </span>
          </div>

          {/* Price */}
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-display text-[28px] text-ink leading-none">
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className="text-base text-subtle line-through">
                {formatPrice(product.compare_at_price!)}
              </span>
            )}
          </div>

          {/* Availability */}
          <p className="mt-3 flex items-center gap-2 text-[13px]" aria-live="polite">
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'sold_out' ? 'bg-[rgb(var(--rgb-sale))]'
                : status === 'low' ? 'bg-[rgb(var(--rgb-warning))]'
                : 'bg-[rgb(var(--rgb-success))]'
              }`}
              aria-hidden
            />
            {status === 'sold_out' ? (
              <span className="text-ink">
                <span className="font-semibold">Sold out</span>
                <span className="text-muted"> — currently unavailable. </span>
                <Link to="/contact" className="font-medium text-accent hover:underline">Ask about restock</Link>
              </span>
            ) : status === 'low' ? (
              <span className="text-ink"><span className="font-semibold">Only {product.stock} left</span><span className="text-muted"> — order soon</span></span>
            ) : (
              <span className="text-ink"><span className="font-semibold">In stock</span><span className="text-muted"> — ready to ship</span></span>
            )}
          </p>

          {/* Description */}
          <p className="mt-4 leading-relaxed text-[14.5px] text-ink">{product.description}</p>

          {/* Variant selector */}
          <div className="mt-6">
            <p className="eyebrow text-muted">Finish</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {VARIANTS.map((v) => (
                <motion.button
                  key={v}
                  onClick={() => setVariant(v)}
                  aria-pressed={variant === v}
                  whileTap={reduced ? {} : { scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className={`rounded-full border px-4 py-2 text-[13px] transition-all duration-300 ${
                    variant === v
                      ? 'border-line-strong bg-primary text-white shadow-soft'
                      : 'border-line-strong text-ink hover:border-line-strong'
                  }`}
                >
                  {v}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Qty + Add to cart */}
          <div className="mt-6 flex flex-wrap items-center gap-3">

            {/* Quantity selector */}
            <div className={`flex items-center rounded-full border border-line bg-surface ${soldOut ? 'pointer-events-none opacity-40' : ''}`} aria-disabled={soldOut}>
              <motion.button
                onClick={() => changeQty(-1)}
                whileTap={reduced ? {} : { scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 600, damping: 20 }}
                className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </motion.button>

              <motion.span
                key={qty}
                initial={reduced ? {} : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: EASE_OUT }}
                className="w-7 text-center text-[14px] font-medium tabular-nums"
                aria-live="polite"
              >
                {qty}
              </motion.span>

              <motion.button
                onClick={() => changeQty(1)}
                whileTap={reduced ? {} : { scale: 0.85 }}
                transition={{ type: 'spring', stiffness: 600, damping: 20 }}
                className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </motion.button>
            </div>

            {/* Add to cart */}
            <button
              onClick={handleAdd}
              disabled={cartState === 'adding' || soldOut}
              aria-disabled={soldOut}
              className={`btn-primary flex-1 min-w-[180px] relative overflow-hidden disabled:opacity-70 ${soldOut ? 'cursor-not-allowed !bg-surface-deep !text-muted !shadow-none' : ''}`}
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
                    <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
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
                    {soldOut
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
              className={`grid h-10 w-10 place-items-center rounded-full border transition ${
                wished
                  ? 'border-accent bg-accent text-white'
                  : 'border-line-strong text-ink hover:border-line-strong'
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${wished ? 'fill-current' : ''}`} style={{ width: 18, height: 18 }} />
            </motion.button>
          </div>

          {/* Specs */}
          <dl className="mt-7 space-y-2.5 rounded-xl2 border border-line bg-surface p-5 text-[13px]">
            {[
              ['Material',   product.material],
              ['Dimensions', product.dimensions],
              ['Finish',     product.finish],
              ['Care',       product.care],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-3">
                <dt className="w-20 shrink-0 text-muted">{k}</dt>
                <dd className="text-ink">{v}</dd>
              </div>
            ))}
          </dl>

          {/* Delivery promises */}
          <div className="mt-5 grid gap-2.5 text-[13px] text-muted sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <Truck       className="h-4 w-4 text-accent shrink-0" /> Free shipping {formatPrice(freeShipFrom)}+
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-accent shrink-0" /> 25-year guarantee
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw   className="h-4 w-4 text-accent shrink-0" /> 30-day returns
            </p>
          </div>
        </div>
      </section>

      {/* ── Reviews ── */}
      {reviews.length > 0 && (
        <section className="container-editorial py-12 lg:py-16">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-3 mb-8">
            <div>
              <p className="eyebrow text-accent">Reviews</p>
              <h2 className="mt-2 font-display text-[26px] font-medium text-ink sm:text-3xl">
                Surgeon reviews
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s < Math.round(product.rating) ? 'fill-accent text-accent' : 'text-ink/25'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-muted">
                {product.rating} from {product.review_count} surgeons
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
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
            >
              {pagedReviews.map((r) => (
                <figure
                  key={r.id}
                  className="card-surface flex h-full flex-col p-5"
                >
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s < r.rating ? 'fill-accent text-accent' : 'text-ink/25'
                        }`}
                      />
                    ))}
                  </div>
                  {r.title && (
                    <p className="mt-2.5 font-display text-base text-ink">{r.title}</p>
                  )}
                  <blockquote className="mt-2 flex-1 text-[13px] leading-relaxed text-muted">
                    {r.body}
                  </blockquote>
                  <figcaption className="mt-4 border-t border-line pt-3 text-xs text-muted">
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
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition hover:bg-surface-alt disabled:opacity-30"
                aria-label="Previous reviews"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-sm text-muted">
                {reviewPage + 1} / {totalPages}
              </span>
              <button
                onClick={() => setReviewPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={reviewPage === totalPages - 1}
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink transition hover:bg-surface-alt disabled:opacity-30"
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
        <div ref={relatedRef} className="bg-surface-alt py-12 lg:py-16">
          <div className="container-editorial">
            <p className="eyebrow text-accent">More Like This</p>
            <h2 className="mt-2 font-display text-[26px] font-medium text-ink sm:text-3xl">
              You may also like
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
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
        <div ref={recentRef} className="container-editorial py-12 lg:py-16">
          <p className="eyebrow text-accent">Recently Viewed</p>
          <h2 className="mt-2 font-display text-[26px] font-medium text-ink sm:text-3xl">
            Recently viewed
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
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
