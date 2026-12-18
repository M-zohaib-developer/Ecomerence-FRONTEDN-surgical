import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Eye, Heart, ShoppingBag, Star } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Product } from '@/lib/types';
import { isSoldOut, stockStatus } from '@/lib/stock';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

type CartState = 'idle' | 'adding' | 'added';

/**
 * Premium product card for SurgiPro surgical instruments catalog.
 *
 * Layout: clean 1:1 image on surface-alt, hover reveals quick-action strip
 * (Add + Quick view). Card body uses typography hierarchy:
 *   category (mono eyebrow) → name (sans) → short_description → footer: price + rating
 *
 * Preserves ALL existing behaviour: cart, wishlist, hover image swap,
 * reduced-motion respect, dark variant for use on primary-colored sections.
 */
export default function ProductCard({
  product,
  index = 0,
  dark = false,
  premium = false,
}: {
  product: Product;
  index?: number;
  dark?: boolean;
  /** Homepage "premium" look: deeper rounded frame with a soft shadow, teal price. */
  premium?: boolean;
}) {
  const { addToCart }   = useCart();
  const { toast }       = useToast();
  const { has, toggle } = useWishlist();
  const reduced         = useReducedMotion();
  const navigate        = useNavigate();

  const [cartState, setCartState] = useState<CartState>('idle');
  const [wishPulse, setWishPulse] = useState(false);
  const [imgIndex, setImgIndex]   = useState(0);
  const timeoutRef                = useRef<number>(0);

  const wished    = has(product.id);
  const onSale    = product.compare_at_price != null && product.compare_at_price > product.price;
  const hasHover  = !!product.images[1];
  const outOfStock = isSoldOut(product);
  const lowStock   = stockStatus(product) === 'low';

  useEffect(() => {
    if (cartState === 'added') {
      timeoutRef.current = window.setTimeout(() => setCartState('idle'), 2200);
    }
    return () => clearTimeout(timeoutRef.current);
  }, [cartState]);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (cartState !== 'idle' || outOfStock) return;
    setCartState('adding');
    try {
      if (!(await addToCart(product))) { setCartState('idle'); return; }   // waiting for sign-in
      setCartState('added');
      toast(`${product.name} added to cart`);
    } catch (err) {
      setCartState('idle');
      toast(err instanceof Error && err.message ? err.message : 'Could not add to cart. Please try again.');
    }
  };

  const handleWish = async (e: React.MouseEvent) => {
    e.preventDefault();
    setWishPulse(true);
    setTimeout(() => setWishPulse(false), 500);
    await toggle(product.id);
    toast(wished ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  const onMouseEnter = () => { if (hasHover) setImgIndex(1); };
  const onMouseLeave = () => { if (hasHover) setImgIndex(0); };

  /* Theme-aware text variants (dark variant used on primary-bg sections) */
  const tName    = dark ? 'text-white' : 'text-ink';
  const tNameHv  = dark ? 'group-hover:text-accent' : 'group-hover:text-primary dark:group-hover:text-accent';
  const tMuted   = dark ? 'text-white/55' : 'text-muted';
  const tMuted2  = dark ? 'text-white/70' : 'text-muted';
  const tBorder  = dark ? 'border-white/15' : 'border-line';

  return (
    <article className="group relative flex flex-col">

      {/* ─── Image frame ─── */}
      <Link
        to={`/product/${product.slug}`}
        className={`relative block overflow-hidden aspect-[4/5] bg-surface-alt surgical-img-adjust ${
          premium
            ? 'rounded-[18px] shadow-[0_22px_48px_-28px_rgba(9,44,64,0.55)] hover:-translate-y-1 hover:shadow-[0_30px_60px_-28px_rgba(9,44,64,0.7)]'
            : `rounded-xl2 border ${tBorder}`
        }`}
        aria-label={product.name}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        style={{ transition: 'box-shadow .4s cubic-bezier(0.16, 1, 0.3, 1), transform .4s cubic-bezier(0.16, 1, 0.3, 1)' }}
      >
        {/* Primary image */}
        <motion.img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          animate={{ opacity: imgIndex === 0 ? 1 : 0, scale: imgIndex === 0 ? 1 : 1.06 }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE_OUT }}
          className={`absolute inset-0 h-full w-full object-cover ${outOfStock ? 'grayscale-[45%] opacity-80' : ''}`}
        />

        {/* Hover image */}
        {hasHover && (
          <motion.img
            src={product.images[1]}
            alt=""
            aria-hidden
            loading="lazy"
            animate={{ opacity: imgIndex === 1 ? 1 : 0, scale: imgIndex === 1 ? 1 : 1.06 }}
            transition={{ duration: reduced ? 0 : 0.6, ease: EASE_OUT }}
            className={`absolute inset-0 h-full w-full object-cover ${outOfStock ? 'grayscale-[45%] opacity-80' : ''}`}
          />
        )}

        {/* ─── Badges (top-left stack) ─── */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 z-10">
          {outOfStock && (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[rgb(var(--rgb-footer))] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest2 text-white shadow-soft">
              <span className="h-1.5 w-1.5 rounded-full bg-[rgb(var(--rgb-sale))]" aria-hidden />
              Sold Out
            </span>
          )}
          {!outOfStock && onSale && (
            <span className="rounded-md bg-[rgb(var(--rgb-sale))] dark:bg-[rgb(220_38_38)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest2 text-white">
              −{Math.round(100 - (product.price / (product.compare_at_price || 1)) * 100)}%
            </span>
          )}
          {!outOfStock && !onSale && product.badge && (
            <span className={`rounded-md px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest2 ${premium ? 'bg-[#0B5A55] text-white' : 'bg-accent text-on-accent'}`}>
              {product.badge}
            </span>
          )}
        </div>

        {/* ─── Wishlist (top-right) ─── */}
        <motion.button
          onClick={handleWish}
          animate={wishPulse && !reduced ? { scale: [1, 1.3, 1] } : { scale: 1 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={wished}
          className={`absolute right-3 top-3 z-20 grid h-10 w-10 place-items-center rounded-full backdrop-blur-sm transition-all duration-200
            ${wished
              ? 'bg-accent text-on-accent opacity-100 shadow-soft'
              : 'bg-surface/90 text-ink opacity-0 group-hover:opacity-100 focus-visible:opacity-100 shadow-xs hover:shadow-medium'
            }`}
        >
          <Heart className={`h-[18px] w-[18px] ${wished ? 'fill-current' : ''}`} />
        </motion.button>

        {/* ─── Quick-actions strip (slides up on hover, desktop only) ─── */}
        <div
          className="absolute inset-x-0 bottom-0 z-10 hidden lg:flex translate-y-full gap-0 transition-transform duration-300 ease-premium group-hover:translate-y-0"
          onClick={(e) => e.preventDefault()}
        >
          <button
            onClick={handleAdd}
            disabled={cartState === 'adding' || outOfStock}
            aria-label={outOfStock ? `${product.name} is sold out` : `Add ${product.name} to cart`}
            className={`flex-1 backdrop-blur-md py-3.5 text-[12.5px] font-medium transition flex items-center justify-center gap-2 ${
              outOfStock
                ? 'bg-surface/95 text-muted cursor-not-allowed'
                : 'bg-primary/95 text-on-primary hover:bg-primary disabled:opacity-60'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {cartState === 'adding' && (
                <motion.span
                  key="spin"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin"
                />
              )}
              {cartState === 'added' && (
                <motion.span
                  key="added"
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="flex items-center gap-1.5"
                >
                  <Check className="h-4 w-4" /> Added
                </motion.span>
              )}
              {cartState === 'idle' && (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="flex items-center gap-1.5"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {outOfStock ? 'Sold Out' : 'Add to cart'}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <button
            onClick={(e) => { e.preventDefault(); navigate(`/product/${product.slug}`); }}
            aria-label={`Quick view ${product.name}`}
            className="grid w-14 place-items-center bg-accent/95 backdrop-blur-md text-on-accent transition hover:bg-accent-hover"
          >
            <Eye className="h-[18px] w-[18px]" />
          </button>
        </div>
      </Link>

      {/* ─── Info ─── */}
      <div className="mt-4 flex flex-1 flex-col px-0.5">
        {/* Category meta */}
        <div className={`font-mono text-[10.5px] font-medium uppercase tracking-widest2 ${premium ? 'text-[#0B7A72] dark:text-[#7FD6CC]' : 'text-accent'} mb-1.5`}>
          {product.category}
        </div>

        {/* Name */}
        <Link
          to={`/product/${product.slug}`}
          className={`font-display text-[17px] leading-tight font-medium transition-colors ${tName} ${tNameHv}`}
          style={{ letterSpacing: '-0.012em' }}
        >
          {product.name}
        </Link>

        {/* Short description */}
        {product.short_description && (
          <p className={`mt-1.5 line-clamp-2 text-[13px] leading-relaxed ${tMuted2}`}>
            {product.short_description}
          </p>
        )}

        {/* Rating */}
        <div className="mt-3 flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-[rgb(var(--rgb-warning))] text-[rgb(var(--rgb-warning))]" />
          <span className={`text-[12px] font-semibold ${tName}`}>
            {product.rating.toFixed(1)}
          </span>
          <span className={`text-[12px] ${tMuted}`}>
            ({product.review_count} reviews)
          </span>
        </div>

        {/* Footer: price + mobile add */}
        <div className={`mt-3 pt-3 border-t ${tBorder} flex items-baseline justify-between gap-2`}>
          <div className="flex items-baseline gap-2">
            <span className={`font-display text-[20px] font-semibold ${outOfStock ? tMuted : dark ? 'text-white' : premium ? 'text-[#0B4F4A] dark:text-white' : 'text-primary dark:text-ink'}`} style={{ letterSpacing: '-0.015em' }}>
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className={`text-[13px] line-through ${tMuted}`}>
                {formatPrice(product.compare_at_price!)}
              </span>
            )}
          </div>

          {outOfStock && (
            <span className={`font-mono text-[10px] font-semibold uppercase tracking-widest2 ${dark ? 'text-white/60' : 'text-muted'}`}>
              Sold out
            </span>
          )}
          {!outOfStock && lowStock && (
            <span className="hidden lg:inline font-mono text-[10px] font-semibold uppercase tracking-widest2 text-[rgb(var(--rgb-sale))]">
              Only {product.stock} left
            </span>
          )}

          {/* Mobile-only add-to-cart circle button */}
          {!outOfStock && <button
            onClick={handleAdd}
            disabled={cartState === 'adding' || outOfStock}
            aria-label={outOfStock ? 'Sold out' : `Add ${product.name} to cart`}
            className={`lg:hidden grid h-10 w-10 place-items-center rounded-full transition-all duration-200 disabled:opacity-60 ${
              cartState === 'added'
                ? 'bg-[rgb(var(--rgb-success))] text-white'
                : 'bg-primary text-on-primary hover:bg-primary-hover hover:scale-105'
            }`}
          >
            {cartState === 'adding' ? (
              <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            ) : cartState === 'added' ? (
              <Check className="h-[18px] w-[18px]" />
            ) : (
              <ShoppingBag className="h-[18px] w-[18px]" />
            )}
          </button>}
        </div>
      </div>
    </article>
  );
}
