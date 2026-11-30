import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

interface FormState {
  email: string; fullName: string; address: string;
  city: string; postalCode: string; country: string; phone: string;
}
const INITIAL: FormState = {
  email: '', fullName: '', address: '', city: '', postalCode: '', country: 'Germany', phone: '',
};

export default function Checkout() {
  const { lines, subtotal, clearCart } = useCart();
  const navigate    = useNavigate();
  const reduced     = useReducedMotion();
  const pageRef     = useRef<HTMLElement>(null);

  const [form, setForm]           = useState<FormState>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [orderId, setOrderId]     = useState<string | null>(null);

  const { settings } = useStoreSettings();
  const FREE_SHIP = settings.freeShippingThreshold;
  const shipping = (FREE_SHIP > 0 && subtotal >= FREE_SHIP) || subtotal === 0 ? 0 : 12;
  const set = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  /* Page entrance */
  useEffect(() => {
    const page = pageRef.current;
    if (!page || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        page.querySelectorAll('.page-line'),
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }
      );
      gsap.fromTo(
        page.querySelectorAll('fieldset'),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 0.2 }
      );
    }, page);
    return () => ctx.revert();
  }, [reduced]);

  const validate = (): string | null => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Please enter a valid email address.';
    if (!form.fullName.trim()) return 'Please enter your full name.';
    if (!form.address.trim()) return 'Please enter your street address.';
    if (!form.city.trim()) return 'Please enter your city.';
    if (!form.postalCode.trim()) return 'Please enter your postal code.';
    return null;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validate();
    if (problem) { setError(problem); return; }
    setError(null);
    setSubmitting(true);
    try {
      const order = await api.post<{ id: string }>('/orders', {
        email: form.email, fullName: form.fullName, address: form.address,
        city: form.city, postalCode: form.postalCode, country: form.country,
        phone: form.phone || null,
        items: lines.map((l) => ({
          productId: l.product.id, productName: l.product.name,
          unitPrice: l.product.price, quantity: l.quantity, variant: l.variant,
        })),
      });

      await clearCart();
      setOrderId(order.id);
    } catch {
      setError('We could not place your order. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (orderId) {
    return (
      <section className="container-editorial flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <motion.span
          initial={reduced ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
          className="grid h-20 w-20 place-items-center rounded-full bg-accent"
        >
          <CheckCircle2 className="h-10 w-10 text-white" />
        </motion.span>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT }}
        >
          <h1 className="mt-6 font-display text-4xl font-medium text-ink">Thank you.</h1>
          <p className="mt-3 max-w-sm text-muted">
            Your order{' '}
            <span className="font-medium text-ink">
              #{orderId.slice(0, 8).toUpperCase()}
            </span>{' '}
            is confirmed. Our team is preparing your order — you'll receive a shipping confirmation by email.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/orders" className="btn-primary">View Order History</Link>
            <Link to="/shop" className="btn-outline">Continue Shopping</Link>
          </div>
        </motion.div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="container-editorial py-24 text-center">
        <h1 className="font-display text-3xl text-ink">Nothing to check out</h1>
        <p className="mt-3 text-muted">Add an item to your cart first.</p>
        <Link to="/shop" className="btn-primary mt-6">Explore the Shop</Link>
      </section>
    );
  }

  return (
    <section ref={pageRef} className="container-editorial py-14 lg:py-20">
      <p className="page-line eyebrow text-accent">Almost There</p>
      <h1 className="page-line mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
        Checkout
      </h1>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} noValidate className="space-y-6">

          <fieldset className="card-surface space-y-4 p-7">
            <legend className="eyebrow px-1 text-accent">Contact</legend>
            <div>
              <label htmlFor="co-email" className="mb-1.5 block text-sm text-ink">Email</label>
              <input id="co-email" type="email" className="input-field" value={form.email} onChange={set('email')} autoComplete="email" />
            </div>
            <div>
              <label htmlFor="co-phone" className="mb-1.5 block text-sm text-ink">Phone (optional)</label>
              <input id="co-phone" type="tel" className="input-field" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            </div>
          </fieldset>

          <fieldset className="card-surface space-y-4 p-7">
            <legend className="eyebrow px-1 text-accent">Delivery Address</legend>
            <div>
              <label htmlFor="co-name" className="mb-1.5 block text-sm text-ink">Full Name</label>
              <input id="co-name" className="input-field" value={form.fullName} onChange={set('fullName')} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="co-address" className="mb-1.5 block text-sm text-ink">Street Address</label>
              <input id="co-address" className="input-field" value={form.address} onChange={set('address')} autoComplete="street-address" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="co-city" className="mb-1.5 block text-sm text-ink">City</label>
                <input id="co-city" className="input-field" value={form.city} onChange={set('city')} autoComplete="address-level2" />
              </div>
              <div>
                <label htmlFor="co-zip" className="mb-1.5 block text-sm text-ink">Postal Code</label>
                <input id="co-zip" className="input-field" value={form.postalCode} onChange={set('postalCode')} autoComplete="postal-code" />
              </div>
              <div>
                <label htmlFor="co-country" className="mb-1.5 block text-sm text-ink">Country</label>
                <select id="co-country" className="input-field" value={form.country} onChange={set('country')}>
                  {['Germany','Austria','Switzerland','Netherlands','Denmark','Sweden','France','Ireland'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset className="card-surface p-7">
            <legend className="eyebrow px-1 text-accent">Payment</legend>
            <p className="mt-2 text-sm text-muted">
              This storefront is a design preview — payment is collected on delivery or by invoice.
            </p>
          </fieldset>

          <AnimatePresence>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
                className="rounded-xl border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale"
              >
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
            {submitting
              ? <Loader className="h-4 w-4 animate-spin" />
              : `Place Order — ${formatPrice(subtotal + shipping)}`
            }
          </button>
        </form>

        {/* Order summary */}
        <aside className="h-fit rounded-xl2 border border-line bg-surface p-7 shadow-soft lg:sticky lg:top-28">
          <h2 className="font-display text-2xl text-ink">Your Order</h2>
          <ul className="mt-5 space-y-4">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3 text-sm">
                <span className="text-ink">{l.quantity} × {l.product.name}</span>
                <span className="shrink-0 font-medium">{formatPrice(l.product.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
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
              <dd className="font-display text-xl text-ink">{formatPrice(subtotal + shipping)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
