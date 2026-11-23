import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { formatPrice } from '@/lib/format';

export default function CartDrawer() {
  const { isOpen, closeCart, lines, count, subtotal, updateQuantity, removeLine } = useCart();
  const { toast } = useToast();
  const FREE_SHIPPING = 150;
  const progress = Math.min(100, (subtotal / FREE_SHIPPING) * 100);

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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <button
        className="absolute inset-0 bg-charcoal/45 backdrop-blur-[2px] anim-fade-in cursor-default"
        onClick={closeCart}
        aria-label="Close cart"
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-ivory shadow-lifted anim-slide-in-right">
        <header className="flex items-center justify-between border-b border-walnut/10 px-6 py-5">
          <h2 className="font-display text-2xl text-walnut">
            Your Cart <span className="text-base text-charcoal/50">({count})</span>
          </h2>
          <button
            onClick={closeCart}
            className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center anim-fade-up">
              <div className="relative grid h-28 w-28 place-items-center rounded-full bg-cream">
                <ShoppingBag className="h-11 w-11 text-walnut/40" strokeWidth={1.2} />
                <span className="absolute -right-1 -top-1 h-5 w-5 rounded-full border-[3px] border-ivory bg-copper" />
              </div>
              <p className="mt-6 font-display text-xl text-walnut">Your cart is empty</p>
              <p className="mt-2 max-w-[240px] text-sm text-charcoal/55">
                Fill it with pieces shaped by hand, built to last generations.
              </p>
              <Link to="/shop" onClick={closeCart} className="btn-primary mt-6">
                Explore the Shop
              </Link>
            </div>
          ) : (
            <ul className="space-y-5">
              {lines.map((line) => (
                <li key={line.id} className="flex gap-4 anim-fade-up">
                  <Link
                    to={`/product/${line.product.slug}`}
                    onClick={closeCart}
                    className="h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-cream"
                  >
                    <img src={line.product.images[0]} alt={line.product.name} className="h-full w-full object-cover" loading="lazy" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/product/${line.product.slug}`} onClick={closeCart} className="font-display text-[15px] leading-snug text-walnut hover:text-copper">
                        {line.product.name}
                      </Link>
                      <button
                        onClick={async () => {
                          await removeLine(line.id);
                          toast(`${line.product.name} removed`);
                        }}
                        className="text-charcoal/40 transition hover:text-copper"
                        aria-label={`Remove ${line.product.name} from cart`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {line.variant && <p className="mt-0.5 text-xs text-charcoal/50">{line.variant}</p>}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-walnut/15 bg-white">
                        <button
                          onClick={() => updateQuantity(line.id, line.quantity - 1)}
                          className="grid h-8 w-8 place-items-center rounded-full text-walnut transition hover:bg-cream"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-medium" aria-live="polite">{line.quantity}</span>
                        <button
                          onClick={() => updateQuantity(line.id, line.quantity + 1)}
                          className="grid h-8 w-8 place-items-center rounded-full text-walnut transition hover:bg-cream"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-walnut">{formatPrice(line.product.price * line.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <footer className="border-t border-walnut/10 bg-white px-6 py-5">
          <div className="mb-4">
            {subtotal >= FREE_SHIPPING ? (
              <p className="text-xs font-medium text-forest">You've unlocked free shipping.</p>
            ) : (
              <p className="text-xs text-charcoal/60">
                <span className="font-medium text-walnut">{formatPrice(FREE_SHIPPING - subtotal)}</span> away from free shipping
              </p>
            )}
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-cream">
              <div
                className="h-full rounded-full bg-copper transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
                role="progressbar"
                aria-valuenow={Math.round(progress)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Progress toward free shipping"
              />
            </div>
          </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-charcoal/60">Subtotal</span>
              <span className="font-display text-xl text-walnut">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-charcoal/45">Shipping and taxes calculated at checkout. Free shipping over €150.</p>
            <Link to="/checkout" onClick={closeCart} className="btn-primary mt-4 w-full">
              Proceed to Checkout
            </Link>
            <Link to="/cart" onClick={closeCart} className="mt-3 block text-center text-sm text-walnut underline underline-offset-4 hover:text-copper">
              View full cart
            </Link>
          </footer>
        )}
      </aside>
    </div>
  );
}
