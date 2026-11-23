import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { formatPrice } from '@/lib/format';
import Reveal from '@/components/Reveal';

export default function Cart() {
  const { lines, count, subtotal, updateQuantity, removeLine, loading } = useCart();
  const shipping = subtotal >= 150 || subtotal === 0 ? 0 : 12;

  return (
    <section className="container-editorial py-14 lg:py-20">
      <Reveal>
        <p className="eyebrow text-copper">Your Selection</p>
        <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">Shopping Cart <span className="text-2xl text-charcoal/45">({count})</span></h1>
      </Reveal>

      {loading ? (
        <div className="mt-10 space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl2 bg-cream" />
          ))}
        </div>
      ) : lines.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center anim-fade-up">
          <div className="relative grid h-32 w-32 place-items-center rounded-full bg-cream">
            <ShoppingBag className="h-14 w-14 text-walnut/35" strokeWidth={1.1} />
            <span className="absolute -right-1 top-2 h-6 w-6 rounded-full border-4 border-ivory bg-copper" />
          </div>
          <p className="mt-6 font-display text-2xl text-walnut">Your cart is empty</p>
          <p className="mt-2 max-w-xs text-sm text-charcoal/55">Fill it with pieces shaped by hand, built to last generations.</p>
          <Link to="/shop" className="btn-primary mt-6">Explore the Shop</Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
          <ul className="divide-y divide-walnut/10">
            {lines.map((line) => (
              <li key={line.id} className="flex gap-5 py-6 anim-fade-up">
                <Link to={`/product/${line.product.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-cream">
                  <img src={line.product.images[0]} alt={line.product.name} className="h-full w-full object-cover" loading="lazy" />
                </Link>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link to={`/product/${line.product.slug}`} className="font-display text-lg text-walnut hover:text-copper">{line.product.name}</Link>
                      {line.variant && <p className="mt-0.5 text-xs text-charcoal/50">{line.variant}</p>}
                    </div>
                    <p className="font-medium text-walnut">{formatPrice(line.product.price * line.quantity)}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <div className="flex items-center rounded-full border border-walnut/15 bg-white">
                      <button onClick={() => updateQuantity(line.id, line.quantity - 1)} className="grid h-9 w-9 place-items-center rounded-full text-walnut hover:bg-cream" aria-label="Decrease quantity"><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-7 text-center text-sm font-medium">{line.quantity}</span>
                      <button onClick={() => updateQuantity(line.id, line.quantity + 1)} className="grid h-9 w-9 place-items-center rounded-full text-walnut hover:bg-cream" aria-label="Increase quantity"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <button onClick={() => removeLine(line.id)} className="inline-flex items-center gap-1.5 text-xs text-charcoal/45 transition hover:text-copper">
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit rounded-xl2 border border-walnut/10 bg-white p-7 shadow-soft lg:sticky lg:top-28">
            <h2 className="font-display text-2xl text-walnut">Summary</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-charcoal/60">Subtotal</dt><dd className="font-medium">{formatPrice(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-charcoal/60">Shipping</dt><dd className="font-medium">{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd></div>
              <div className="flex justify-between border-t border-walnut/10 pt-3 text-base"><dt className="font-medium">Total</dt><dd className="font-display text-xl text-walnut">{formatPrice(subtotal + shipping)}</dd></div>
            </dl>
            <Link to="/checkout" className="btn-primary mt-6 w-full">Proceed to Checkout</Link>
            <p className="mt-3 text-center text-xs text-charcoal/45">Free EU shipping on orders over €150</p>
          </aside>
        </div>
      )}
    </section>
  );
}
