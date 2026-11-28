import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, ShoppingBag, Star } from 'lucide-react';
import { formatPrice } from '@/lib/format';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import type { Product } from '@/lib/types';

/* ── Framer Motion easing tuple ── */
const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

/* ── Add-to-cart button states ── */
type CartState = 'idle' | 'adding' | 'added';

export default function ProductCard({
  product,
  index = 0,
  dark = false,
}: {
  product: Product;
  index?: number;
  dark?: boolean;
}) {
  const { addToCart }       = useCart();
  const { toast }           = useToast();
  const { has, toggle }     = useWishlist();
  const reduced             = useReducedMotion();

  const [cartState, setCartState]       = useState<CartState>('idle');
  const [wishPulse, setWishPulse]       = useState(false);
  const [imgIndex, setImgIndex]         = useState(0); // 0 = primary, 1 = hover
  const timeoutRef                      = useRef<number>(0);

  const wished  = has(product.id);
  const onSale  = product.compare_at_price != null && product.compare_at_price > product.price;
  const hasHover = !!product.images[1];

  /* Reset added state after 2.2 s */
  useEffect(() => {
    if (cartState === 'added') {
      timeoutRef.current = window.setTimeout(() => setCartState('idle'), 2200);
    }
    return () => clearTimeout(timeoutRef.current);
  }, [cartState]);

  /* ── Add to cart ── */
  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (cartState !== 'idle' || product.stock === 0) return;
    setCartState('adding');
    try {
      await addToCart(product);
      setCartState('added');
      toast(`${product.name} added to cart`);
    } catch {
      setCartState('idle');
    }
  };

  /* ── Wishlist toggle ── */
  const handleWish = async (e: React.MouseEvent) => {
    e.preventDefault();
    setWishPulse(true);
    setTimeout(() => setWishPulse(false), 500);
    await toggle(product.id);
    toast(wished ? 'Removed from wishlist' : 'Saved to wishlist');
  };

  /* ── Image hover swap ── */
  const handleMouseEnter = () => { if (hasHover) setImgIndex(1); };
  const handleMouseLeave = () => { if (hasHover) setImgIndex(0); };

  return (
    <article className="group relative flex flex-col">

      {/* ── Image container ── */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden rounded-xl2 bg-cream aspect-[4/5]"
        aria-label={product.name}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* Primary image */}
        <motion.img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          animate={{ opacity: imgIndex === 0 ? 1 : 0, scale: imgIndex === 0 ? 1 : 1.06 }}
          transition={{ duration: reduced ? 0 : 0.6, ease: EASE_OUT }}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Secondary / hover image */}
        {hasHover && (
          <motion.img
            src={product.images[1]}
            alt=""
            loading="lazy"
            aria-hidden
            animate={{ opacity: imgIndex === 1 ? 1 : 0, scale: imgIndex === 1 ? 1 : 1.06 }}
            transition={{ duration: reduced ? 0 : 0.6, ease: EASE_OUT }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        {/* Badge */}
        {(product.badge || onSale) && (
          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 ${
              onSale ? 'bg-copper text-white' : 'bg-forest text-ivory'
            }`}
          >
            {onSale ? 'Sale' : product.badge}
          </span>
        )}

        {/* Quick-add overlay strip — appears on hover */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0">
          <button
            onClick={handleAdd}
            disabled={cartState === 'adding' || product.stock === 0}
            className="w-full bg-walnut/90 backdrop-blur-sm py-3 text-[13px] font-medium text-ivory transition hover:bg-walnut disabled:opacity-60 flex items-center justify-center gap-2"
            aria-label={`Add ${product.name} to cart`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {cartState === 'adding' && (
                <motion.span
                  key="spin"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.2 }}
                  className="h-4 w-4 rounded-full border-2 border-ivory/30 border-t-ivory animate-spin"
                />
              )}
              {cartState === 'added' && (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  className="flex items-center gap-1.5"
                >
                  <Check className="h-4 w-4" /> Added
                </motion.span>
              )}
              {cartState === 'idle' && (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center gap-1.5"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {product.stock === 0 ? 'Sold out' : 'Add to cart'}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </Link>

      {/* ── Wishlist button ── */}
      <motion.button
        onClick={handleWish}
        animate={wishPulse && !reduced ? { scale: [1, 1.35, 1] } : { scale: 1 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={wished}
        className={`absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full backdrop-blur transition-all duration-300 ${
          wished
            ? 'bg-copper text-white opacity-100'
            : 'bg-white/85 text-walnut opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white'
        }`}
      >
        <Heart className={`h-[18px] w-[18px] ${wished ? 'fill-current' : ''}`} />
      </motion.button>

      {/* ── Info ── */}
      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <Link
            to={`/product/${product.slug}`}
            className={`font-display text-lg leading-snug transition-colors ${
              dark
                ? 'text-ivory hover:text-copper-light'
                : 'text-walnut hover:text-copper'
            }`}
          >
            {product.name}
          </Link>
          <div className="text-right shrink-0">
            <span className={`text-[15px] font-medium ${dark ? 'text-ivory' : 'text-walnut'}`}>
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className={`block text-xs line-through ${dark ? 'text-ivory/45' : 'text-charcoal/50'}`}>
                {formatPrice(product.compare_at_price!)}
              </span>
            )}
          </div>
        </div>

        <p className={`mt-1 line-clamp-2 text-sm ${dark ? 'text-ivory/60' : 'text-charcoal/60'}`}>
          {product.short_description}
        </p>

        <div className="mt-2 flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-copper text-copper" />
          <span className={`text-xs font-medium ${dark ? 'text-ivory' : 'text-walnut'}`}>
            {product.rating}
          </span>
          <span className={`text-xs ${dark ? 'text-ivory/45' : 'text-charcoal/45'}`}>
            ({product.review_count})
          </span>
        </div>

        {/* Mobile add-to-cart */}
        <button
          onClick={handleAdd}
          disabled={cartState === 'adding' || product.stock === 0}
          className={`mt-4 w-full !py-3 text-[13px] lg:hidden flex items-center justify-center gap-2 disabled:opacity-60 rounded-full border transition-all duration-300 ${
            dark
              ? 'border-ivory/30 text-ivory hover:border-ivory hover:bg-ivory/10'
              : 'border-walnut/30 text-walnut hover:border-walnut hover:bg-walnut hover:text-ivory'
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {cartState === 'adding' && (
              <motion.span key="spin2"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="h-4 w-4 rounded-full border-2 border-walnut/30 border-t-walnut animate-spin"
              />
            )}
            {cartState === 'added' && (
              <motion.span key="check2"
                initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className="flex items-center gap-1.5"
              >
                <Check className="h-4 w-4 text-forest" /> Added
              </motion.span>
            )}
            {cartState === 'idle' && (
              <motion.span key="idle2"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              >
                {product.stock === 0 ? 'Sold out' : 'Add to cart'}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </article>
  );
}
