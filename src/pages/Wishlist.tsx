import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext';
import { useProducts } from '@/lib/useProducts';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';

export default function Wishlist() {
  const { productIds } = useWishlist();
  const { products, loading } = useProducts();
  const saved = products.filter((p) => productIds.has(p.id));

  return (
    <section className="container-editorial py-14 lg:py-20">
      <Reveal>
        <p className="eyebrow text-copper">Saved Pieces</p>
        <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">Wishlist</h1>
      </Reveal>

      {loading ? (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse"><div className="aspect-[4/5] rounded-xl2 bg-cream" /></div>
          ))}
        </div>
      ) : saved.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center anim-fade-up">
          <div className="grid h-32 w-32 place-items-center rounded-full bg-cream">
            <Heart className="h-14 w-14 text-walnut/30" strokeWidth={1.1} />
          </div>
          <p className="mt-6 font-display text-2xl text-walnut">No saved pieces yet</p>
          <p className="mt-2 max-w-xs text-sm text-charcoal/55">Tap the heart on any product to keep it here for later.</p>
          <Link to="/shop" className="btn-primary mt-6">Discover the Shop</Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {saved.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
        </div>
      )}
    </section>
  );
}
