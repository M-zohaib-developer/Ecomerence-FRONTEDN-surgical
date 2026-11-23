import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';
import Reveal from '@/components/Reveal';

interface FormState {
  email: string;
  fullName: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  phone: string;
}

const INITIAL: FormState = { email: '', fullName: '', address: '', city: '', postalCode: '', country: 'Germany', phone: '' };

export default function Checkout() {
  const { lines, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(INITIAL);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderId, setOrderId] = useState<string | null>(null);

  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 12;
  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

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
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          email: form.email,
          full_name: form.fullName,
          address: form.address,
          city: form.city,
          postal_code: form.postalCode,
          country: form.country,
          phone: form.phone || null,
          subtotal,
          shipping,
          total: subtotal + shipping,
        })
        .select('id')
        .single();
      if (orderError) throw orderError;

      const { error: itemsError } = await supabase.from('order_items').insert(
        lines.map((l) => ({
          order_id: order.id,
          product_id: l.product.id,
          product_name: l.product.name,
          unit_price: l.product.price,
          quantity: l.quantity,
          variant: l.variant,
        }))
      );
      if (itemsError) throw itemsError;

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
        <span className="grid h-20 w-20 place-items-center rounded-full bg-forest anim-scale-in">
          <CheckCircle2 className="h-10 w-10 text-ivory" />
        </span>
        <h1 className="mt-6 font-display text-4xl font-medium text-walnut">Thank you.</h1>
        <p className="mt-3 max-w-sm text-charcoal/60">
          Your order <span className="font-medium text-walnut">#{orderId.slice(0, 8).toUpperCase()}</span> is confirmed.
          Our makers have been notified — you'll receive a shipping note by email.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/orders" className="btn-primary">View Order History</Link>
          <Link to="/shop" className="btn-outline">Continue Shopping</Link>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="container-editorial py-24 text-center">
        <h1 className="font-display text-3xl text-walnut">Nothing to check out</h1>
        <p className="mt-3 text-charcoal/60">Add a piece to your cart first.</p>
        <Link to="/shop" className="btn-primary mt-6">Explore the Shop</Link>
      </section>
    );
  }

  return (
    <section className="container-editorial py-14 lg:py-20">
      <Reveal>
        <p className="eyebrow text-copper">Almost There</p>
        <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">Checkout</h1>
      </Reveal>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <form onSubmit={submit} noValidate className="space-y-6">
          <fieldset className="card-surface space-y-4 p-7">
            <legend className="eyebrow px-1 text-copper">Contact</legend>
            <div>
              <label htmlFor="co-email" className="mb-1.5 block text-sm text-charcoal/70">Email</label>
              <input id="co-email" type="email" className="input-field" value={form.email} onChange={set('email')} autoComplete="email" />
            </div>
            <div>
              <label htmlFor="co-phone" className="mb-1.5 block text-sm text-charcoal/70">Phone (optional)</label>
              <input id="co-phone" type="tel" className="input-field" value={form.phone} onChange={set('phone')} autoComplete="tel" />
            </div>
          </fieldset>

          <fieldset className="card-surface space-y-4 p-7">
            <legend className="eyebrow px-1 text-copper">Delivery Address</legend>
            <div>
              <label htmlFor="co-name" className="mb-1.5 block text-sm text-charcoal/70">Full Name</label>
              <input id="co-name" className="input-field" value={form.fullName} onChange={set('fullName')} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="co-address" className="mb-1.5 block text-sm text-charcoal/70">Street Address</label>
              <input id="co-address" className="input-field" value={form.address} onChange={set('address')} autoComplete="street-address" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="co-city" className="mb-1.5 block text-sm text-charcoal/70">City</label>
                <input id="co-city" className="input-field" value={form.city} onChange={set('city')} autoComplete="address-level2" />
              </div>
              <div>
                <label htmlFor="co-zip" className="mb-1.5 block text-sm text-charcoal/70">Postal Code</label>
                <input id="co-zip" className="input-field" value={form.postalCode} onChange={set('postalCode')} autoComplete="postal-code" />
              </div>
              <div>
                <label htmlFor="co-country" className="mb-1.5 block text-sm text-charcoal/70">Country</label>
                <select id="co-country" className="input-field" value={form.country} onChange={set('country')}>
                  {['Germany', 'Austria', 'Switzerland', 'Netherlands', 'Denmark', 'Sweden', 'France', 'Ireland'].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>

          <fieldset className="card-surface p-7">
            <legend className="eyebrow px-1 text-copper">Payment</legend>
            <p className="mt-2 text-sm text-charcoal/60">This storefront is a design preview — payment is collected on delivery or by invoice.</p>
          </fieldset>

          {error && (
            <p role="alert" className="rounded-xl border border-copper/40 bg-copper/10 px-4 py-3 text-sm text-copper-dark">{error}</p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
            {submitting ? <Loader className="h-4 w-4 animate-spin" /> : `Place Order — ${formatPrice(subtotal + shipping)}`}
          </button>
        </form>

        <aside className="h-fit rounded-xl2 border border-walnut/10 bg-white p-7 shadow-soft lg:sticky lg:top-28">
          <h2 className="font-display text-2xl text-walnut">Your Order</h2>
          <ul className="mt-5 space-y-4">
            {lines.map((l) => (
              <li key={l.id} className="flex justify-between gap-3 text-sm">
                <span className="text-charcoal/70">{l.quantity} × {l.product.name}</span>
                <span className="shrink-0 font-medium">{formatPrice(l.product.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-3 border-t border-walnut/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-charcoal/60">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-charcoal/60">Shipping</dt><dd className="font-medium">{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
            <div className="flex justify-between border-t border-walnut/10 pt-3 text-base"><dt className="font-medium">Total</dt><dd className="font-display text-xl text-walnut">{formatPrice(subtotal + shipping)}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
