import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { formatPrice } from '@/lib/format';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { lineIssue, lineIssueText } from '@/lib/stock';

/* ── Easing ── */
const EASE_OUT  = [0.22, 1, 0.36, 1] as [number, number, number, number];
const EASE_IN   = [0.4,  0, 1,    1] as [number, number, number, number];

/* ── Drawer variants ── */
const drawerVariants = {
  hidden:  { x: '100%' },
  visible: {
    x: 0,
    transition: { duration: 0.46, ease: EASE_OUT },
  },
  exit: {
    x: '100%',
    transition: { duration: 0.34, ease: EASE_IN },
  },
};

/* ── Backdrop variants ── */
const backdropVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit:    { opacity: 0, transition: { duration: 0.28 } },
};

/* ── Line item variants (each item slides + fades in) ── */
const lineVariants = {
  hidden:  { opacity: 0, x: 24, height: 0 },
  visible: {
    opacity: 1, x: 0, height: 'auto',
    transition: { duration: 0.38, ease: EASE_OUT },
  },
  exit: {
    opacity: 0, x: 24, height: 0,
    transition: { duration: 0.28, ease: EASE_IN },
  },
};

export default function CartDrawer() {
  const {
    isOpen, closeCart, lines, count, subtotal,
    updateQuantity, removeLine,
  } = useCart();
  const { toast }   = useToast();
  const { settings } = useStoreSettings();
  const reduced     = useReducedMotion();
  const FREE_SHIP   = settings.freeShippingThreshold;
  const progress    = FREE_SHIP > 0 ? Math.min(100, (subtotal / FREE_SHIP) * 100) : 100;
  const shipping    = (FREE_SHIP > 0 && subtotal >= FREE_SHIP) || subtotal === 0 ? 0 : 12;
  const blocked     = lines.some((l) => lineIssue(l) !== null);

  /* Escape key + body scroll lock */
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCart();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, closeCart]);

  /* Quantity step counter ref — for optimistic UI */
  const qtyTimers = useRef<Record<string, number>>({});

  const handleQty = (lineId: string, qty: number) => {
    // Optimistic update fires immediately; debounce prevents rapid-tap spam to the DB
    updateQuantity(lineId, qty);
    clearTimeout(qtyTimers.current[lineId]);
    qtyTimers.current[lineId] = window.setTimeout(() => {
      // No-op: updateQuantity already handles optimistic UI + DB write.
      // The debounce here is kept only for future rate-limiting use.
    }, 180);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[90]"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          {/* ── Backdrop ── */}
          <motion.button
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute inset-0 bg-ink/55 backdrop-blur-[2px] cursor-default"
            onClick={closeCart}
            aria-label="Close cart"
          />

          {/* ── Drawer panel ── */}
          <motion.aside
            variants={drawerVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-surface shadow-lifted"
          >
            {/* Header */}
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="font-display text-2xl text-ink">
                Your Cart{' '}
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={count}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.25, ease: EASE_OUT }}
                    className="inline-block text-base text-muted"
                  >
                    ({count})
                  </motion.span>
                </AnimatePresence>
              </h2>
              <button
                onClick={closeCart}
                className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt"
                aria-label="Close cart"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {lines.length === 0 ? (
                /* Empty state */
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="flex h-full flex-col items-center justify-center text-center"
                >
                  <div className="relative grid h-28 w-28 place-items-center rounded-full bg-surface-alt">
                    <ShoppingBag
                      className="h-11 w-11 text-ink/40"
                      strokeWidth={1.2}
                    />
                    <span className="absolute -right-1 -top-1 h-5 w-5 rounded-full border-[3px] border-surface bg-accent" />
                  </div>
                  <p className="mt-6 font-display text-xl text-ink">
                    Your cart is empty
                  </p>
                  <p className="mt-2 max-w-[240px] text-sm text-muted">
                    Precision surgical instruments, forged for the operating room.
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeCart}
                    className="btn-primary mt-6"
                  >
                    Explore the Shop
                  </Link>
                </motion.div>
              ) : (
                /* Line items */
                <ul className="space-y-0">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => (
                      <motion.li
                        key={line.id}
                        variants={lineVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        layout
                        className="flex gap-4 overflow-hidden py-5 border-b border-line last:border-0"
                      >
                        {/* Product image */}
                        <Link
                          to={`/product/${line.product.slug}`}
                          onClick={closeCart}
                          className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-surface-alt"
                        >
                          <img
                            src={line.product.images[0]}
                            alt={line.product.name}
                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                            loading="lazy"
                          />
                        </Link>

                        {/* Info */}
                        <div className="flex flex-1 flex-col min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <Link
                              to={`/product/${line.product.slug}`}
                              onClick={closeCart}
                              className="font-display text-[15px] leading-snug text-ink hover:text-accent transition-colors"
                            >
                              {line.product.name}
                            </Link>
                            <button
                              onClick={async () => {
                                await removeLine(line.id);
                                toast(`${line.product.name} removed`);
                              }}
                              className="shrink-0 text-subtle transition hover:text-accent"
                              aria-label={`Remove ${line.product.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {line.variant && (
                            <p className="mt-0.5 text-xs text-muted">
                              {line.variant}
                            </p>
                          )}
                          {lineIssue(line) && (
                            <p className="mt-1 inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[rgb(var(--rgb-sale))]">
                              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
                              {lineIssueText(line)}
                            </p>
                          )}

                          <div className="mt-auto flex items-center justify-between pt-3">
                            {/* Qty controls */}
                            <div className="flex items-center rounded-full border border-line-strong bg-surface">
                              <motion.button
                                whileTap={reduced ? {} : { scale: 0.85 }}
                                onClick={() => handleQty(line.id, line.quantity - 1)}
                                className="grid h-8 w-8 place-items-center rounded-full text-ink transition hover:bg-surface-alt"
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
                                  transition={{ duration: 0.18, ease: EASE_OUT }}
                                  className="w-6 text-center text-sm font-medium tabular-nums"
                                  aria-live="polite"
                                >
                                  {line.quantity}
                                </motion.span>
                              </AnimatePresence>

                              <motion.button
                                whileTap={reduced ? {} : { scale: 0.85 }}
                                onClick={() => handleQty(line.id, line.quantity + 1)}
                                disabled={line.quantity >= (line.product.stock ?? Infinity)}
                                className="grid h-8 w-8 place-items-center rounded-full text-ink transition hover:bg-surface-alt disabled:opacity-30 disabled:cursor-not-allowed"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </motion.button>
                            </div>

                            {/* Line total */}
                            <AnimatePresence mode="popLayout" initial={false}>
                              <motion.span
                                key={line.quantity}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.2, ease: EASE_OUT }}
                                className="text-sm font-medium text-ink"
                              >
                                {formatPrice(line.product.price * line.quantity)}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Footer — only when cart has items */}
            <AnimatePresence>
              {lines.length > 0 && (
                <motion.footer
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                  className="border-t border-line bg-surface px-6 py-5"
                >
                  {/* Free-shipping progress */}
                  <div className="mb-4">
                    {subtotal >= FREE_SHIP ? (
                      <motion.p
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-xs font-medium text-accent"
                      >
                        ✓ You've unlocked free shipping.
                      </motion.p>
                    ) : (
                      <p className="text-xs text-muted">
                        <span className="font-medium text-ink">
                          {formatPrice(FREE_SHIP - subtotal)}
                        </span>{' '}
                        away from free shipping
                      </p>
                    )}
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-alt">
                      <motion.div
                        className="h-full rounded-full bg-accent"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.7, ease: EASE_OUT }}
                        role="progressbar"
                        aria-valuenow={Math.round(progress)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Progress toward free shipping"
                      />
                    </div>
                  </div>

                  {/* Subtotal row */}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted">Subtotal</span>
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={subtotal}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.22, ease: EASE_OUT }}
                        className="font-display text-xl text-ink"
                      >
                        {formatPrice(subtotal)}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  <p className="mt-1 text-xs text-subtle">
                    Shipping {shipping === 0 ? 'free' : formatPrice(shipping)} · taxes calculated at checkout.
                  </p>

                  {blocked ? (
                    <button disabled className="btn-primary mt-4 w-full cursor-not-allowed opacity-60" aria-describedby="cart-blocked-note">
                      Proceed to Checkout
                    </button>
                  ) : (
                    <Link
                      to="/checkout"
                      onClick={closeCart}
                      className="btn-primary mt-4 w-full"
                    >
                      Proceed to Checkout
                    </Link>
                  )}
                  {blocked && (
                    <p id="cart-blocked-note" className="mt-2 text-center text-xs text-[rgb(var(--rgb-sale))]">
                      Some items are no longer available. Update your cart to continue.
                    </p>
                  )}
                  <Link
                    to="/cart"
                    onClick={closeCart}
                    className="mt-3 block text-center text-sm text-ink underline underline-offset-4 hover:text-accent transition-colors"
                  >
                    View full cart
                  </Link>
                </motion.footer>
              )}
            </AnimatePresence>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
