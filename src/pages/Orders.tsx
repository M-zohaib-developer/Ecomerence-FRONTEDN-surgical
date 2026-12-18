import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Package, Truck } from 'lucide-react';
import { api } from '@/lib/api';
import { formatPrice } from '@/lib/format';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useAuth } from '@/contexts/AuthContext';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

// MySQL DECIMAL columns arrive as strings ("0.00"), so money fields are number | string
// and always go through Number() before maths or comparisons.
type Money = number | string;

interface OrderItem {
  id: string;
  productName: string;
  unitPrice: Money;
  quantity: number;
  variant: string | null;
}

interface StatusEvent {
  status: string;
  createdAt: string;
}

interface OrderRow {
  id: string;
  email: string;
  fullName: string;
  subtotal: Money;
  shipping: Money;
  total: Money;
  status: string;
  paymentMethod?: string;
  paymentStatus?: string;
  trackingNumber?: string | null;
  trackingCarrier?: string | null;
  createdAt: string;
  items?: OrderItem[];
  statusEvents?: StatusEvent[];
}

const fmtDate = (d: string) =>
  new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function Orders() {
  const [orders, setOrders]   = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(false);
  const pageRef               = useRef<HTMLElement>(null);
  const reduced               = useReducedMotion();
  const { user }              = useAuth();

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }
    api.get<OrderRow[]>('/orders')
      .then(setOrders)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [user]);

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
      <p className="page-line eyebrow text-accent">Your Orders</p>
      <h1 className="page-line mt-3 font-display text-4xl font-medium text-ink sm:text-5xl">
        Order History
      </h1>

      {loading ? (
        <div className="mt-10 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl2 bg-surface-alt" />
          ))}
        </div>
      ) : error ? (
        <p className="mt-10 text-sm text-sale">
          We couldn't load your orders. Please refresh the page.
        </p>
      ) : !user ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="mt-12 flex flex-col items-center text-center"
        >
          <div className="grid h-28 w-28 place-items-center rounded-full bg-surface-alt">
            <Package className="h-12 w-12 text-ink/30" strokeWidth={1.1} />
          </div>
          <p className="mt-6 font-display text-2xl text-ink">Please log in</p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            Log in to your account to see your order history.
          </p>
          <Link to="/login" className="btn-primary mt-6">Log In</Link>
        </motion.div>
      ) : orders.length === 0 ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="mt-12 flex flex-col items-center text-center"
        >
          <div className="grid h-28 w-28 place-items-center rounded-full bg-surface-alt">
            <Package className="h-12 w-12 text-ink/30" strokeWidth={1.1} />
          </div>
          <p className="mt-6 font-display text-2xl text-ink">No orders yet</p>
          <p className="mt-2 max-w-xs text-sm text-muted">
            When you place an order, it will appear here.
          </p>
          <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
        </motion.div>
      ) : (
        <AnimatePresence>
          <ul className="mt-10 max-w-3xl space-y-5">
            {orders.map((o, i) => (
              <motion.li
                key={o.id}
                initial={reduced ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: i * 0.08, ease: EASE_OUT }}
                className="card-surface overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-alt/50 px-6 py-4 text-sm">
                  <span className="font-medium text-ink">
                    #{o.id.slice(0, 8).toUpperCase()}
                  </span>
                  <span className="text-muted">
                    {fmtDate(o.createdAt)}
                  </span>
                  <span className="rounded-full bg-accent px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 text-white">
                    {o.status}
                  </span>
                </div>

                <div className="space-y-2 px-6 py-4 text-sm">
                  {(o.items ?? []).map((item) => (
                    <p key={item.id} className="flex justify-between gap-3 text-ink">
                      <span>
                        {item.quantity} × {item.productName}
                        {item.variant ? ` — ${item.variant}` : ''}
                      </span>
                      <span>{formatPrice(Number(item.unitPrice) * item.quantity)}</span>
                    </p>
                  ))}
                  <p className="flex justify-between border-t border-line pt-3 font-medium text-ink">
                    <span>
                      Total (incl.{' '}
                      {Number(o.shipping) === 0 ? 'free' : formatPrice(Number(o.shipping))} shipping)
                    </span>
                    <span className="font-display text-lg">{formatPrice(Number(o.total))}</span>
                  </p>
                  <p className="text-xs text-muted">
                    {o.paymentMethod === 'bank_transfer' ? 'Bank Transfer' : 'Cash on Delivery'}
                    {' · '}
                    <span className="capitalize">{o.paymentStatus ?? 'unpaid'}</span>
                  </p>
                </div>

                {(o.trackingNumber || (o.statusEvents?.length ?? 0) > 0) && (
                  <div className="space-y-3 border-t border-line px-6 py-4 text-sm">
                    {o.trackingNumber && (
                      <p className="flex items-center gap-2 text-ink">
                        <Truck className="h-4 w-4 text-accent" strokeWidth={1.6} />
                        <span>
                          Tracking: <span className="font-medium">{o.trackingNumber}</span>
                          {o.trackingCarrier ? ` (${o.trackingCarrier})` : ''}
                        </span>
                      </p>
                    )}
                    {(o.statusEvents?.length ?? 0) > 0 && (
                      <ol className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted" aria-label="Order timeline">
                        {o.statusEvents!.map((ev, k) => (
                          <li key={k}>
                            <span className="font-medium capitalize text-ink">
                              {ev.status === 'pending' ? 'Placed' : ev.status}
                            </span>{' '}
                            {fmtDate(ev.createdAt)}
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
              </motion.li>
            ))}
          </ul>
        </AnimatePresence>
      )}
    </section>
  );
}
