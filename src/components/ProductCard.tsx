import { Link } from 'react-router-dom';
import { Heart, Loader, Star } from 'lucide-react';
import { useState } from 'react';
import { formatPrice } from '@/lib/format';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useWishlist } from '@/contexts/WishlistContext';
import type { Product } from '@/lib/types';

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const { has, toggle } = useWishlist();
  const [adding, setAdding] = useState(false);
  const wished = has(product.id);
  const onSale = product.compare_at_price != null && product.compare_at_price > product.price;

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addToCart(product);
      toast(`${product.name} added to cart`);
    } finally {
      setAdding(false);
    }
  };

  return (
    <article
      className="group relative flex flex-col anim-fade-up"
      style={{ animationDelay: `${Math.min(index, 7) * 70}ms` }}
    >
      <Link
        to={`/product/${product.slug}`}
        className="relative block overflow-hidden rounded-xl2 bg-cream aspect-[4/5]"
        aria-label={product.name}
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:opacity-0"
        />
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt=""
            loading="lazy"
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
          />
        )}
        {(product.badge || onSale) && (
          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 ${
              onSale ? 'bg-copper text-white' : 'bg-forest text-ivory'
            }`}
          >
            {onSale ? 'Sale' : product.badge}
          </span>
        )}
      </Link>

      <button
        onClick={async () => {
          await toggle(product.id);
          toast(wished ? 'Removed from wishlist' : 'Saved to wishlist');
        }}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        aria-pressed={wished}
        className={`absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full backdrop-blur transition-all duration-300 ${
          wished
            ? 'bg-copper text-white opacity-100'
            : 'bg-white/85 text-walnut opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white'
        }`}
      >
        <Heart className={`h-[18px] w-[18px] ${wished ? 'fill-current' : ''}`} />
      </button>

      <div className="mt-4 flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/product/${product.slug}`} className="font-display text-lg leading-snug text-walnut hover:text-copper transition-colors">
            {product.name}
          </Link>
          <div className="text-right">
            <span className="text-[15px] font-medium text-walnut">{formatPrice(product.price)}</span>
            {onSale && (
              <span className="block text-xs text-charcoal/50 line-through">{formatPrice(product.compare_at_price!)}</span>
            )}
          </div>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-charcoal/60">{product.short_description}</p>
        <div className="mt-2 flex items-center gap-1.5">
          <Star className="h-3.5 w-3.5 fill-copper text-copper" />
          <span className="text-xs font-medium text-walnut">{product.rating}</span>
          <span className="text-xs text-charcoal/45">({product.review_count})</span>
        </div>
        <button
          onClick={handleAdd}
          disabled={adding || product.stock === 0}
          className="btn-outline mt-4 w-full !py-3 text-[13px] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 max-lg:opacity-100 max-lg:translate-y-0"
        >
          {adding ? <Loader className="h-4 w-4 animate-spin" /> : product.stock === 0 ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
