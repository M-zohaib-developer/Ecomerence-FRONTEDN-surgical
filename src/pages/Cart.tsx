import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { formatPrice } from '@/lib/format';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { lineIssue, lineIssueText } from '@/lib/stock';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Cart() {
  const { lines, count, subtotal, updateQuantity, removeLine, loading } = useCart();
  const { settings } = useStoreSettings();
  const FREE_SHIP = settings.freeShippingThreshold;
  const shipping  = (FREE_SHIP > 0 && subtotal >= FREE_SHIP) || subtotal === 0 ? 0 : 12;
  const blocked   = lines.some((l) => lineIssue(l) !== null);
  const pageRef   = useRef<HTMLElement>(null);
  const reduced   = useReducedMotion();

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

  return (
    <section ref={pageRef} className="container-editorial py-14 lg:py-20">
      <p className="page-line eyebrow text-accent">Your Selection</p>
      <h1 className="page-line mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
        Shopping Cart{' '}
        <span className="text-2xl text-subtle">({count})</span>
      </h1>

      {loading ? (
        <div className="mt-10 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl2 bg-surface-alt" />
          ))}
        </div>
      ) : lines.length === 0 ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="mt-12 flex flex-col items-center text-center"
        >
          <div className="relative grid h-32 w-32 place-items-center rounded-full bg-surface-alt">
            <ShoppingBag className="h-14 w-14 text-ink/35" strokeWidth={1.1} />
            <span className="absolute -right-1 top-2 h-6 w-6 rounded-full border-4 border-white bg-accent" />
          </div>
          <p className="mt-6 font-display text-2xl text-ink">Your cart is empty</p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Precision surgical instruments, forged for the operating room.
          </p>
          <Link to="/shop" className="btn-primary mt-6">Explore the Shop</Link>
        </motion.div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          {/* Line items */}
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {lines.map((line) => (
                <motion.li
                  key={line.id}
                  layout
                  initial={reduced ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  transition={{ duration: 0.38, ease: EASE_OUT }}
                  className="flex gap-5 py-6 overflow-hidden"
                >
                  <Link
                    to={`/product/${line.product.slug}`}
                    className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-surface-alt"
                  >
                    <img
                      src={line.product.images[0]}
                      alt={line.product.name}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      loading="lazy"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/product/${line.product.slug}`}
                          className="font-display text-lg text-ink hover:text-accent transition-colors truncate block"
                        >
                          {line.product.name}
                        </Link>
                        {line.variant && (
                          <p className="mt-0.5 text-xs text-muted">{line.variant}</p>
                        )}
                        {lineIssue(line) && (
                          <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[rgb(var(--rgb-sale))]">
                            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
                            {lineIssueText(line)}
                          </p>
                        )}
                      </div>
                      <p className="shrink-0 font-medium text-ink">
                        {formatPrice(line.product.price * line.quantity)}
                      </p>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      {/* Qty */}
                      <div className="flex items-center rounded-full border border-line-strong/15 bg-surface">
                        <motion.button
                          whileTap={reduced ? {} : { scale: 0.85 }}
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-surface-alt transition"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </motion.button>
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span
                            key={line.quantity}
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 5 }}
                            transition={{ duration: 0.18 }}
                            className="w-7 text-center text-sm font-medium tabular-nums"
                          >
                            {line.quantity}
                          </motion.span>
                        </AnimatePresence>
                        <motion.button
                          whileTap={reduced ? {} : { scale: 0.85 }}
                          onClick={() => updateQuantity(line.id, line.quantity + 1)}
                          disabled={line.quantity >= (line.product.stock ?? Infinity)}
                          className="grid h-9 w-9 place-items-center rounded-full text-ink hover:bg-surface-alt transition disabled:opacity-30 disabled:cursor-not-allowed"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </motion.button>
                      </div>
                      {/* Remove */}
                      <button
                        onClick={() => removeLine(line.id)}
                        className="inline-flex items-center gap-1.5 text-xs text-subtle transition hover:text-accent"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          {/* Summary */}
          <aside className="h-fit rounded-xl2 border border-line bg-surface p-7 shadow-soft lg:sticky lg:top-28">
            <h2 className="font-display text-2xl text-ink">Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="font-medium">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="font-medium">{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base">
                <dt className="font-medium">Total</dt>
                <dd className="font-display text-xl text-ink">
                  {formatPrice(subtotal + shipping)}
                </dd>
              </div>
            </dl>
            {blocked ? (
              <>
                <button disabled className="btn-primary mt-6 w-full cursor-not-allowed opacity-60">
                  Proceed to Checkout
                </button>
                <p className="mt-2 text-center text-xs text-[rgb(var(--rgb-sale))]">
                  Some items are no longer available. Update your cart to continue.
                </p>
              </>
            ) : (
              <Link to="/checkout" className="btn-primary mt-6 w-full">
                Proceed to Checkout
              </Link>
            )}
            <p className="mt-3 text-center text-xs text-subtle">
              Free shipping on orders over {formatPrice(FREE_SHIP)}
            </p>
          </aside>
        </div>
      )}
    </section>
  );
}
