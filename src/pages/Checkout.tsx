import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ChevronDown, CircleHelp, Loader, Lock, Package, ShoppingBag } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAuth } from '@/contexts/AuthContext';
import { lineIssue } from '@/lib/stock';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];
const SAVED_KEY = 'checkout-info';

/* ── Types ───────────────────────────────────────────────── */

interface Address {
  firstName: string; lastName: string; address: string; apartment: string;
  city: string; postalCode: string; country: string; phone: string;
}
interface FormState extends Address { email: string }

interface ShippingMethod { id: string; label: string; note: string; rate: number; freeOver: number | null }
interface PaymentMethod { id: string; label: string; instructions: string }
interface CheckoutOptions { currency: string; shippingMethods: ShippingMethod[]; paymentMethods: PaymentMethod[] }

interface PlacedOrder {
  id: string; total: number; paymentMethod: PaymentMethod; email: string;
}

type Errors = Partial<Record<string, string>>;

const EMPTY_ADDRESS: Address = {
  firstName: '', lastName: '', address: '', apartment: '', city: '', postalCode: '', country: 'Germany', phone: '',
};

const COUNTRIES = [
  'Australia', 'Austria', 'Bahrain', 'Bangladesh', 'Belgium', 'Brazil', 'Canada', 'China', 'Czech Republic',
  'Denmark', 'Egypt', 'Finland', 'France', 'Germany', 'Greece', 'Hungary', 'India', 'Indonesia', 'Ireland',
  'Italy', 'Japan', 'Jordan', 'Kenya', 'Kuwait', 'Luxembourg', 'Malaysia', 'Mexico', 'Morocco', 'Netherlands',
  'New Zealand', 'Nigeria', 'Norway', 'Oman', 'Pakistan', 'Philippines', 'Poland', 'Portugal', 'Qatar',
  'Romania', 'Saudi Arabia', 'Singapore', 'South Africa', 'South Korea', 'Spain', 'Sri Lanka', 'Sweden',
  'Switzerland', 'Thailand', 'Turkey', 'United Arab Emirates', 'United Kingdom', 'United States', 'Vietnam',
];

const shippingCost = (m: ShippingMethod | undefined, subtotal: number) =>
  !m ? 0 : m.freeOver !== null && subtotal >= m.freeOver ? 0 : m.rate;

function loadSaved(): Partial<FormState> | null {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY) || 'null'); } catch { return null; }
}

/* ── Small building blocks ───────────────────────────────── */

/** Text input with a label that sits inside the field and floats up once it has a value. */
function Field({
  id, label, value, onChange, type = 'text', autoComplete, error, trailing,
}: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  type?: string; autoComplete?: string; error?: string; trailing?: ReactNode;
}) {
  return (
    <div>
      <div className="relative">
        <input
          id={id}
          type={type}
          value={value}
          placeholder=" "
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={`peer input-field h-[52px] pb-1.5 pt-5 ${trailing ? 'pr-11' : ''} ${
            error ? 'border-sale focus:border-sale focus:ring-sale/20' : ''
          }`}
        />
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-2 text-[11px] text-muted transition-all
                     peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm
                     peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px]"
        >
          {label}
        </label>
        {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-sale">{error}</p>}
    </div>
  );
}

function SelectField({
  id, label, value, onChange, options,
}: { id: string; label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="country-name"
        className="input-field h-[52px] appearance-none pb-1.5 pr-10 pt-5"
      >
        {options.map((c) => <option key={c}>{c}</option>)}
      </select>
      <label htmlFor={id} className="pointer-events-none absolute left-4 top-2 text-[11px] text-muted">{label}</label>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );
}

function HelpTip({ text }: { text: string }) {
  const id = useId();
  return (
    <span className="group relative inline-flex">
      <button type="button" aria-label="More information" aria-describedby={id} className="text-muted hover:text-ink focus:text-ink focus:outline-none">
        <CircleHelp className="h-[18px] w-[18px]" strokeWidth={1.6} />
      </button>
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute bottom-full right-0 z-10 mb-2 w-56 rounded-lg bg-ink px-3 py-2 text-xs
                   leading-snug text-surface opacity-0 shadow-medium transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

/** One option in a bordered radio group (shipping, payment, billing). */
function RadioRow({
  name, value, checked, onChange, title, note, right, children, first, last,
}: {
  name: string; value: string; checked: boolean; onChange: () => void; title: string;
  note?: string; right?: ReactNode; children?: ReactNode; first?: boolean; last?: boolean;
}) {
  return (
    <div
      className={`border transition-colors ${checked ? 'relative z-[1] border-accent bg-accent/5' : 'border-line'}
        ${first ? 'rounded-t-xl' : '-mt-px'} ${last ? 'rounded-b-xl' : ''} overflow-hidden`}
    >
      <label className="flex cursor-pointer items-center gap-3 px-4 py-4">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          className="h-[18px] w-[18px] shrink-0 accent-[rgb(var(--rgb-accent))]"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-ink">{title}</span>
          {note && <span className="mt-0.5 block text-xs text-muted">{note}</span>}
        </span>
        {right && <span className="shrink-0 text-sm font-medium text-ink">{right}</span>}
      </label>
      <AnimatePresence initial={false}>
        {checked && children && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE_OUT }}
            className="overflow-hidden border-t border-line bg-surface-alt"
          >
            <div className="px-4 py-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Country, name, address, city/postal, phone — used for shipping and billing. */
function AddressFields({
  prefix, value, onChange, errors, withPhoneHelp,
}: {
  prefix: string; value: Address; onChange: (k: keyof Address, v: string) => void;
  errors: Errors; withPhoneHelp?: boolean;
}) {
  const ac = prefix === 'bill' ? 'billing ' : 'shipping ';
  return (
    <div className="space-y-3">
      <SelectField id={`${prefix}-country`} label="Country/Region" value={value.country}
        onChange={(v) => onChange('country', v)} options={COUNTRIES} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${prefix}-first`} label="First name (optional)" value={value.firstName}
          onChange={(v) => onChange('firstName', v)} autoComplete={`${ac}given-name`} />
        <Field id={`${prefix}-last`} label="Last name" value={value.lastName}
          onChange={(v) => onChange('lastName', v)} autoComplete={`${ac}family-name`} error={errors[`${prefix}.lastName`]} />
      </div>
      <Field id={`${prefix}-address`} label="Address" value={value.address}
        onChange={(v) => onChange('address', v)} autoComplete={`${ac}address-line1`} error={errors[`${prefix}.address`]} />
      <Field id={`${prefix}-apt`} label="Apartment, suite, etc. (optional)" value={value.apartment}
        onChange={(v) => onChange('apartment', v)} autoComplete={`${ac}address-line2`} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${prefix}-city`} label="City" value={value.city}
          onChange={(v) => onChange('city', v)} autoComplete={`${ac}address-level2`} error={errors[`${prefix}.city`]} />
        <Field id={`${prefix}-zip`} label="Postal code" value={value.postalCode}
          onChange={(v) => onChange('postalCode', v)} autoComplete={`${ac}postal-code`} error={errors[`${prefix}.postalCode`]} />
      </div>
      <Field id={`${prefix}-phone`} label={withPhoneHelp ? 'Phone' : 'Phone (optional)'} type="tel" value={value.phone}
        onChange={(v) => onChange('phone', v)} autoComplete={`${ac}tel`} error={errors[`${prefix}.phone`]}
        trailing={withPhoneHelp ? <HelpTip text="In case we need to contact you about your order or delivery." /> : undefined} />
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────── */

export default function Checkout() {
  const { lines, subtotal, clearCart } = useCart();
  const { user }    = useAuth();
  const { settings } = useStoreSettings();
  const navigate    = useNavigate();
  const reduced     = useReducedMotion();
  const pageRef     = useRef<HTMLElement>(null);

  const saved = useMemo(loadSaved, []);
  const [form, setForm] = useState<FormState>({ email: '', ...EMPTY_ADDRESS, ...(saved || {}) });
  const [saveInfo, setSaveInfo]       = useState(!!saved);
  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling]         = useState<Address>({ ...EMPTY_ADDRESS, country: form.country });
  const [options, setOptions]         = useState<CheckoutOptions | null>(null);
  const [optionsError, setOptionsError] = useState(false);
  const [shipId, setShipId] = useState('standard');
  const [payId, setPayId]   = useState('cod');
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError]   = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  // Prefill from the account when nothing was saved.
  useEffect(() => {
    if (!user) return;
    setForm((f) => {
      const [first, ...rest] = (user.name || '').split(' ');
      return {
        ...f,
        email: f.email || user.email || '',
        firstName: f.firstName || (rest.length ? first : ''),
        lastName: f.lastName || (rest.length ? rest.join(' ') : first || ''),
      };
    });
  }, [user]);

  // Shipping + payment methods come from the server (Admin → Store Settings).
  useEffect(() => {
    api.get<CheckoutOptions>('/orders/checkout-options')
      .then((o) => {
        setOptions(o);
        setShipId((id) => (o.shippingMethods.some((m) => m.id === id) ? id : o.shippingMethods[0]?.id ?? 'standard'));
        setPayId((id) => (o.paymentMethods.some((m) => m.id === id) ? id : o.paymentMethods[0]?.id ?? ''));
      })
      .catch(() => setOptionsError(true));
  }, []);

  const shipMethod = options?.shippingMethods.find((m) => m.id === shipId);
  const payMethod  = options?.paymentMethods.find((m) => m.id === payId);
  const shipping   = shippingCost(shipMethod, subtotal);
  const total      = subtotal + shipping;
  const currency   = options?.currency || settings.storeCurrency;
  const itemCount  = lines.reduce((n, l) => n + l.quantity, 0);

  const setField = (k: keyof FormState, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [`ship.${k}`]: undefined, [k]: undefined }));
    setError(null);
  };
  const setBillField = (k: keyof Address, v: string) => {
    setBilling((b) => ({ ...b, [k]: v }));
    setErrors((e) => ({ ...e, [`bill.${k}`]: undefined }));
    setError(null);
  };

  /* Page entrance */
  useEffect(() => {
    const page = pageRef.current;
    if (!page || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        page.querySelectorAll('.co-block'),
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' }
      );
    }, page);
    return () => ctx.revert();
  }, [reduced]);

  const validate = (): Errors => {
    const e: Errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address';
    const check = (p: string, a: Address, phoneRequired: boolean) => {
      if (!a.lastName.trim()) e[`${p}.lastName`] = 'Enter a last name';
      if (!a.address.trim()) e[`${p}.address`] = 'Enter an address';
      if (!a.city.trim()) e[`${p}.city`] = 'Enter a city';
      if (!a.postalCode.trim()) e[`${p}.postalCode`] = 'Enter a postal code';
      if (phoneRequired && !/^[+()\d\s-]{6,}$/.test(a.phone.trim())) e[`${p}.phone`] = 'Enter a phone number';
    };
    // Phone is required for delivery: couriers call before delivering, and COD needs it.
    check('ship', form, true);
    if (!billingSame) check('bill', billing, false);
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const unavailable = lines.filter((l) => lineIssue(l) !== null);
    if (unavailable.length) {
      setError(`${unavailable.map((l) => l.product.name).join(', ')} ${unavailable.length === 1 ? 'is' : 'are'} no longer available in that quantity. Please update your cart.`);
      return;
    }
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) {
      setError('Please check the highlighted fields.');
      const firstKey = Object.keys(found)[0];
      const id = firstKey === 'email' ? 'co-email' : `${firstKey.split('.')[0]}-${({
        lastName: 'last', address: 'address', city: 'city', postalCode: 'zip', phone: 'phone',
      } as Record<string, string>)[firstKey.split('.')[1]]}`;
      document.getElementById(id)?.focus();
      return;
    }
    if (!payMethod) { setError('No payment method is available right now. Please contact us.'); return; }
    setError(null);
    setSubmitting(true);
    try {
      const { email, ...ship } = form;
      const order = await api.post<{ id: string; total: number | string }>('/orders', {
        email, ...ship,
        shippingMethod: shipId,
        paymentMethod: payId,
        billingSameAsShipping: billingSame,
        billing: billingSame ? undefined : billing,
        items: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity, variant: l.variant })),
      });

      if (saveInfo) localStorage.setItem(SAVED_KEY, JSON.stringify(form));
      else localStorage.removeItem(SAVED_KEY);

      await clearCart();
      setPlaced({ id: order.id, total: Number(order.total), paymentMethod: payMethod, email });
      window.scrollTo({ top: 0 });
    } catch (err) {
      // 409 = not enough stock, 400 = a method is no longer offered: the server explains.
      const e = err as Error & { status?: number };
      setError((e.status === 409 || e.status === 400) && e.message
        ? `${e.message}${e.status === 409 ? ' Please update your cart and try again.' : ''}`
        : 'We could not place your order. Please try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Order placed ── */
  if (placed) {
    const ref = `#${placed.id.slice(0, 8).toUpperCase()}`;
    return (
      <section className="container-editorial flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <motion.span
          initial={reduced ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        >
          <CheckCircle2 className="h-16 w-16 text-accent" strokeWidth={1.2} />
        </motion.span>
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASE_OUT }}
          className="flex flex-col items-center"
        >
          <h1 className="mt-6 font-display text-4xl font-medium text-ink">Thank you.</h1>
          <p className="mt-3 max-w-md text-muted">
            Your order <span className="font-medium text-ink">{ref}</span> has been received.
            A confirmation will be sent to <span className="text-ink">{placed.email}</span>.
          </p>

          <div className="mt-8 w-full max-w-md rounded-xl2 border border-line bg-surface-alt p-6 text-left">
            <p className="eyebrow text-accent">Payment</p>
            <p className="mt-2 font-medium text-ink">{placed.paymentMethod.label}</p>
            {placed.paymentMethod.id === 'cod' ? (
              <p className="mt-1.5 text-sm text-muted">
                Please have <span className="font-medium text-ink">{formatPrice(placed.total)}</span> ready
                in cash when your order is delivered.
              </p>
            ) : (
              <>
                <p className="mt-1.5 text-sm text-muted">
                  Transfer <span className="font-medium text-ink">{formatPrice(placed.total)}</span> to the account
                  below and use <span className="font-medium text-ink">{ref}</span> as the payment reference.
                  We ship once the payment arrives.
                </p>
                <p className="mt-3 whitespace-pre-line rounded-lg border border-line bg-surface p-3 text-sm text-ink">
                  {placed.paymentMethod.instructions}
                </p>
              </>
            )}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {user ? (
              <>
                <Link to="/orders" className="btn-primary">View Order History</Link>
                <Link to="/shop" className="btn-outline">Continue Shopping</Link>
              </>
            ) : (
              <Link to="/shop" className="btn-primary">Continue Shopping</Link>
            )}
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

  /* ── Order summary (right column on desktop, collapsible bar on mobile) ── */
  const summary = (
    <div className="space-y-5">
      <ul className="space-y-4">
        {lines.map((l) => (
          <li key={l.id} className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div className="h-16 w-16 overflow-hidden rounded-xl border border-line bg-surface">
                {l.product.images?.[0] ? (
                  <img src={l.product.images[0]} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                ) : (
                  <Package className="m-auto h-full w-6 text-subtle" strokeWidth={1.4} />
                )}
              </div>
              <span className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-[11px] font-semibold text-surface">
                {l.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-ink">{l.product.name}</p>
              {l.variant && <p className="text-xs text-muted">{l.variant}</p>}
            </div>
            <p className="shrink-0 text-sm text-ink">{formatPrice(l.product.price * l.quantity)}</p>
          </li>
        ))}
      </ul>
      <dl className="space-y-2.5 text-sm">
        <div className="flex justify-between">
          <dt className="text-ink">Subtotal · {itemCount} {itemCount === 1 ? 'item' : 'items'}</dt>
          <dd className="text-ink">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="flex items-center gap-1.5 text-ink">
            Shipping
            <HelpTip text={shipMethod?.freeOver
              ? `Free ${shipMethod.label.toLowerCase()} shipping on orders over ${formatPrice(shipMethod.freeOver)}.`
              : 'Based on the shipping method you choose.'} />
          </dt>
          <dd className="text-ink">{!options ? '—' : shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
        </div>
        <div className="flex items-baseline justify-between pt-2">
          <dt className="text-lg font-semibold text-ink">Total</dt>
          <dd className="flex items-baseline gap-2">
            <span className="text-xs text-muted">{currency}</span>
            <span className="text-xl font-semibold text-ink">{formatPrice(total)}</span>
          </dd>
        </div>
      </dl>
    </div>
  );

  return (
    <section ref={pageRef} className="pb-16">
      {/* Mobile summary bar */}
      <div className="border-b border-line bg-surface-alt lg:hidden">
        <button
          type="button"
          onClick={() => setSummaryOpen((o) => !o)}
          aria-expanded={summaryOpen}
          className="container-editorial flex w-full items-center justify-between py-4 text-sm"
        >
          <span className="flex items-center gap-2 text-accent">
            <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
            {summaryOpen ? 'Hide' : 'Show'} order summary
            <ChevronDown className={`h-4 w-4 transition-transform ${summaryOpen ? 'rotate-180' : ''}`} />
          </span>
          <span className="text-base font-semibold text-ink">{formatPrice(total)}</span>
        </button>
        <AnimatePresence initial={false}>
          {summaryOpen && (
            <motion.div
              initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT }}
              className="overflow-hidden"
            >
              <div className="container-editorial pb-6 pt-3">{summary}</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="container-editorial grid gap-10 pt-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:pt-14">
        <form onSubmit={submit} noValidate className="mx-auto w-full max-w-[560px] space-y-10 lg:mx-0 lg:justify-self-end">

          {/* Contact */}
          <div className="co-block space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="text-xl font-semibold text-ink">Contact</h2>
              {!user && (
                <button type="button" onClick={() => navigate('/login')} className="text-sm text-accent underline-offset-4 hover:underline">
                  Log in
                </button>
              )}
            </div>
            <Field id="co-email" label="Email" type="email" value={form.email}
              onChange={(v) => setField('email', v)} autoComplete="email" error={errors.email} />
          </div>

          {/* Delivery */}
          <div className="co-block space-y-3">
            <h2 className="text-xl font-semibold text-ink">Delivery</h2>
            <AddressFields prefix="ship" value={form} errors={errors} withPhoneHelp
              onChange={(k, v) => setField(k, v)} />
            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-ink">
              <input type="checkbox" checked={saveInfo} onChange={(e) => setSaveInfo(e.target.checked)}
                className="h-4 w-4 rounded accent-[rgb(var(--rgb-accent))]" />
              Save this information for next time
            </label>
          </div>

          {/* Shipping method */}
          <div className="co-block space-y-3">
            <h2 className="text-lg font-semibold text-ink">Shipping method</h2>
            {!options ? (
              optionsError
                ? <p className="rounded-xl border border-line bg-surface-alt px-4 py-4 text-sm text-muted">Could not load shipping options. Please refresh the page.</p>
                : <div className="h-[58px] animate-pulse rounded-xl bg-surface-alt" />
            ) : (
              <div role="radiogroup" aria-label="Shipping method">
                {options.shippingMethods.map((m, i, all) => {
                  const cost = shippingCost(m, subtotal);
                  return (
                    <RadioRow key={m.id} name="shipping" value={m.id} checked={shipId === m.id}
                      onChange={() => setShipId(m.id)} title={m.label} note={m.note}
                      right={cost === 0 ? 'Free' : formatPrice(cost)}
                      first={i === 0} last={i === all.length - 1} />
                  );
                })}
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="co-block space-y-3">
            <div>
              <h2 className="text-xl font-semibold text-ink">Payment</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <Lock className="h-3.5 w-3.5" strokeWidth={1.8} /> All transactions are secure and encrypted.
              </p>
            </div>
            {!options ? (
              optionsError ? null : <div className="h-[110px] animate-pulse rounded-xl bg-surface-alt" />
            ) : options.paymentMethods.length === 0 ? (
              <p className="rounded-xl border border-line bg-surface-alt px-4 py-4 text-sm text-muted">
                No payment method is available right now. Please contact us to order.
              </p>
            ) : (
              <div role="radiogroup" aria-label="Payment method">
                {options.paymentMethods.map((m, i, all) => (
                  <RadioRow key={m.id} name="payment" value={m.id} checked={payId === m.id}
                    onChange={() => setPayId(m.id)} title={m.label}
                    first={i === 0} last={i === all.length - 1}>
                    {m.id === 'cod' ? (
                      <p className="text-center text-sm text-ink">{m.instructions}</p>
                    ) : (
                      <div className="space-y-2 text-sm">
                        <p className="text-muted">
                          After placing your order, transfer the total to this account and use your order
                          number as the reference. We ship once the payment arrives.
                        </p>
                        <p className="whitespace-pre-line rounded-lg border border-line bg-surface p-3 text-ink">{m.instructions}</p>
                      </div>
                    )}
                  </RadioRow>
                ))}
              </div>
            )}
          </div>

          {/* Billing address */}
          <div className="co-block space-y-3">
            <h2 className="text-lg font-semibold text-ink">Billing address</h2>
            <div role="radiogroup" aria-label="Billing address">
              <RadioRow name="billing" value="same" checked={billingSame} onChange={() => setBillingSame(true)}
                title="Same as shipping address" first />
              <RadioRow name="billing" value="different" checked={!billingSame} onChange={() => {
                  setBillingSame(false);
                  // Start the billing form in the shipping country unless the customer already filled it in.
                  setBilling((b) => (b.address || b.lastName ? b : { ...b, country: form.country }));
                }}
                title="Use a different billing address" last>
                <AddressFields prefix="bill" value={billing} errors={errors} onChange={setBillField} />
              </RadioRow>
            </div>
          </div>

          <div className="co-block space-y-4">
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

            {lines.some((l) => lineIssue(l) !== null) && (
              <p role="alert" className="rounded-xl border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale">
                Some items in your cart are sold out or exceed available stock.{' '}
                <Link to="/cart" className="font-semibold underline underline-offset-4">Update your cart</Link> to continue.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !options || !payMethod || lines.some((l) => lineIssue(l) !== null)}
              className="btn-primary h-14 w-full text-base disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <Loader className="h-5 w-5 animate-spin" /> : 'Complete order'}
            </button>

            <nav aria-label="Policies" className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 text-xs">
              <Link to="/return-policy" className="text-accent underline underline-offset-4">Refund policy</Link>
              <Link to="/shipping-policy" className="text-accent underline underline-offset-4">Shipping policy</Link>
              <Link to="/privacy-policy" className="text-accent underline underline-offset-4">Privacy policy</Link>
              <Link to="/terms" className="text-accent underline underline-offset-4">Terms and policies</Link>
            </nav>
          </div>
        </form>

        {/* Desktop summary */}
        <aside className="hidden lg:block">
          <div className="sticky top-28 rounded-xl2 border border-line bg-surface-alt p-8">
            {summary}
          </div>
        </aside>
      </div>
    </section>
  );
}
