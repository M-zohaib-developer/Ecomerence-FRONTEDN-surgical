import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';
import Reveal from '@/components/Reveal';
import type { OrderSummary } from '@/lib/types';

export default function Orders() {
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    supabase
      .from('orders')
      .select('*, items:order_items(id, product_name, unit_price, quantity, variant)')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err || !data) setError(true);
        else setOrders(data as OrderSummary[]);
        setLoading(false);
      });
  }, []);

  return (
    <section className="container-editorial py-14 lg:py-20">
      <Reveal>
        <p className="eyebrow text-copper">Your Orders</p>
        <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">Order History</h1>
      </Reveal>

      {loading ? (
        <div className="mt-10 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl2 bg-cream" />)}
        </div>
      ) : error ? (
        <p className="mt-10 text-sm text-copper-dark">We couldn't load your orders. Please refresh.</p>
      ) : orders.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center anim-fade-up">
          <div className="grid h-28 w-28 place-items-center rounded-full bg-cream">
            <Package className="h-12 w-12 text-walnut/30" strokeWidth={1.1} />
          </div>
          <p className="mt-6 font-display text-2xl text-walnut">No orders yet</p>
          <p className="mt-2 max-w-xs text-sm text-charcoal/55">Orders placed on this device will appear here.</p>
          <Link to="/shop" className="btn-primary mt-6">Start Shopping</Link>
        </div>
      ) : (
        <ul className="mt-10 max-w-3xl space-y-5">
          {orders.map((o) => (
            <li key={o.id} className="card-surface overflow-hidden anim-fade-up">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-walnut/10 bg-cream/50 px-6 py-4 text-sm">
                <span className="font-medium text-walnut">#{o.id.slice(0, 8).toUpperCase()}</span>
                <span className="text-charcoal/55">{new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <span className="rounded-full bg-forest px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 text-ivory">{o.status}</span>
              </div>
              <div className="space-y-2 px-6 py-4 text-sm">
                {(o.items ?? []).map((item) => (
                  <p key={item.id} className="flex justify-between gap-3 text-charcoal/70">
                    <span>{item.quantity} × {item.product_name}{item.variant ? ` — ${item.variant}` : ''}</span>
                    <span>{formatPrice(item.unit_price * item.quantity)}</span>
                  </p>
                ))}
                <p className="flex justify-between border-t border-walnut/10 pt-3 font-medium text-walnut">
                  <span>Total (incl. {o.shipping === 0 ? 'free' : formatPrice(o.shipping)} shipping)</span>
                  <span className="font-display text-lg">{formatPrice(o.total)}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
