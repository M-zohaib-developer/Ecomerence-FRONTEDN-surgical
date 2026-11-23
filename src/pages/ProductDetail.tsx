import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Heart, Loader, Minus, Plus, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useProduct, useProducts } from '@/lib/useProducts';
import { formatPrice } from '@/lib/format';
import { useCart } from '@/contexts/CartContext';
import { useToast } from '@/contexts/ToastContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { recordRecentlyViewed } from '@/lib/useRecentlyViewed';
import ProductCard from '@/components/ProductCard';
import Reveal from '@/components/Reveal';

interface ReviewRow {
  id: string;
  author: string;
  rating: number;
  title: string | null;
  body: string;
  created_at: string;
}

const VARIANTS = ['Natural Oak', 'Smoked Oak', 'Walnut Stain'];

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { product, loading } = useProduct(slug);
  const { products } = useProducts();
  const { addToCart } = useCart();
  const { has, toggle } = useWishlist();

  const [imgIndex, setImgIndex] = useState(0);
  const [variant, setVariant] = useState(VARIANTS[0]);
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setImgIndex(0);
    setQty(1);
    setAdded(false);
    if (product) recordRecentlyViewed(product.id);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    let alive = true;
    supabase
      .from('reviews')
      .select('*')
      .eq('product_id', product.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (alive && data) setReviews(data as ReviewRow[]);
      });
    return () => {
      alive = false;
    };
  }, [product]);

  const related = useMemo(
    () =>
      product
        ? products.filter((p) => p.id !== product.id && p.category === product.category).slice(0, 4)
        : [],
    [products, product]
  );

  const recent = useMemo(() => {
    try {
      const raw = localStorage.getItem('pingint3-recent');
      const ids: string[] = raw ? JSON.parse(raw) : [];
      return ids
        .filter((id) => id !== product?.id)
        .map((id) => products.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4) as typeof products;
    } catch {
      return [];
    }
  }, [products, product]);

  if (loading) {
    return (
      <div className="container-editorial grid gap-10 py-16 lg:grid-cols-2">
        <div className="aspect-[4/5] animate-pulse rounded-xl2 bg-cream" />
        <div className="space-y-4 py-6">
          <div className="h-8 w-2/3 animate-pulse rounded bg-cream" />
          <div className="h-5 w-1/4 animate-pulse rounded bg-cream" />
          <div className="h-24 w-full animate-pulse rounded bg-cream" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-editorial py-28 text-center">
        <p className="font-display text-3xl text-walnut">Piece not found</p>
        <p className="mt-3 text-charcoal/60">It may have sold out or moved.</p>
        <Link to="/shop" className="btn-primary mt-6">Back to the Shop</Link>
      </div>
    );
  }

  const wished = has(product.id);
  const onSale = product.compare_at_price != null && product.compare_at_price > product.price;
  const images = product.images.length ? product.images : [''];

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addToCart(product, variant, qty);
      setAdded(true);
      toast(`${product.name} added to cart`);
      setTimeout(() => setAdded(false), 2200);
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <nav className="container-editorial flex items-center gap-1.5 pt-6 text-xs text-charcoal/50" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-walnut">Home</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/shop" className="hover:text-walnut">Shop</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-walnut">{product.name}</span>
      </nav>

      <section className="container-editorial grid gap-10 py-8 lg:grid-cols-2 lg:gap-16 lg:py-12">
        <div>
          <div className="relative overflow-hidden rounded-xl2 bg-cream">
            <img
              key={images[imgIndex]}
              src={images[imgIndex]}
              alt={product.name}
              className="aspect-[4/5] w-full object-cover anim-fade-in"
            />
            {onSale && (
              <span className="absolute left-4 top-4 rounded-full bg-copper px-3 py-1 text-[11px] font-medium uppercase tracking-widest2 text-white">
                Sale
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3">
              {images.map((img, i) => (
                <button
                  key={img}
                  onClick={() => setImgIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={imgIndex === i}
                  className={`h-20 w-16 overflow-hidden rounded-lg border-2 transition sm:h-24 sm:w-20 ${
                    imgIndex === i ? 'border-copper' : 'border-transparent opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:py-4">
          <p className="eyebrow text-copper">{product.collection ?? product.category}</p>
          <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, s) => (
                <Star key={s} className={`h-4 w-4 ${s < Math.round(product.rating) ? 'fill-copper text-copper' : 'text-walnut/25'}`} />
              ))}
            </div>
            <span className="text-sm text-charcoal/55">{product.rating} · {product.review_count} reviews</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-3xl text-walnut">{formatPrice(product.price)}</span>
            {onSale && <span className="text-lg text-charcoal/45 line-through">{formatPrice(product.compare_at_price!)}</span>}
          </div>

          <p className="mt-5 leading-relaxed text-charcoal/70">{product.description}</p>

          <div className="mt-7">
            <p className="eyebrow text-charcoal/60">Wood Finish</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {VARIANTS.map((v) => (
                <button
                  key={v}
                  onClick={() => setVariant(v)}
                  aria-pressed={variant === v}
                  className={`rounded-full border px-5 py-2.5 text-sm transition-all duration-300 ${
                    variant === v
                      ? 'border-walnut bg-walnut text-ivory'
                      : 'border-walnut/25 text-walnut hover:border-walnut'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-walnut/20 bg-white">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-11 w-11 place-items-center rounded-full text-walnut transition hover:bg-cream" aria-label="Decrease quantity">
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-medium" aria-live="polite">{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="grid h-11 w-11 place-items-center rounded-full text-walnut transition hover:bg-cream" aria-label="Increase quantity">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button onClick={handleAdd} disabled={adding || product.stock === 0} className="btn-primary flex-1 min-w-[200px]">
              {adding ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : added ? (
                <>
                  <ShoppingBag className="h-4 w-4" /> Added to Cart
                </>
              ) : product.stock === 0 ? (
                'Sold Out'
              ) : (
                `Add to Cart — ${formatPrice(product.price * qty)}`
              )}
            </button>
            <button
              onClick={() => toggle(product.id)}
              aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
              aria-pressed={wished}
              className={`grid h-12 w-12 place-items-center rounded-full border transition ${
                wished ? 'border-copper bg-copper text-white' : 'border-walnut/25 text-walnut hover:border-walnut'
              }`}
            >
              <Heart className={`h-5 w-5 ${wished ? 'fill-current' : ''}`} />
            </button>
          </div>

          <dl className="mt-9 space-y-3 rounded-xl2 border border-walnut/10 bg-white p-6 text-sm">
            {[
              ['Material', product.material],
              ['Dimensions', product.dimensions],
              ['Finish', product.finish],
              ['Care', product.care],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4">
                <dt className="w-24 shrink-0 text-charcoal/50">{k}</dt>
                <dd className="text-charcoal/80">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 grid gap-3 text-sm text-charcoal/65 sm:grid-cols-3">
            <p className="flex items-center gap-2"><Truck className="h-4 w-4 text-copper" /> Free EU shipping €150+</p>
            <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-copper" /> 25-year guarantee</p>
            <p className="flex items-center gap-2"><RotateCcw className="h-4 w-4 text-copper" /> 30-day returns</p>
          </div>
        </div>
      </section>

      {reviews.length > 0 && (
        <section className="container-editorial py-14 lg:py-20">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow text-copper">Reviews</p>
                <h2 className="mt-3 font-display text-3xl font-medium text-walnut sm:text-4xl">What owners say</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={`h-4 w-4 ${s < Math.round(product.rating) ? 'fill-copper text-copper' : 'text-walnut/25'}`} />
                  ))}
                </div>
                <span className="text-sm text-charcoal/55">{product.rating} from {product.review_count} owners</span>
              </div>
            </div>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 90}>
                <figure className="card-surface flex h-full flex-col p-6">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star key={s} className={`h-3.5 w-3.5 ${s < r.rating ? 'fill-copper text-copper' : 'text-walnut/25'}`} />
                    ))}
                  </div>
                  {r.title && <p className="mt-3 font-display text-lg text-walnut">{r.title}</p>}
                  <blockquote className="mt-2 flex-1 text-sm leading-relaxed text-charcoal/65">{r.body}</blockquote>
                  <figcaption className="mt-4 border-t border-walnut/10 pt-3 text-xs text-charcoal/50">
                    {r.author} · {new Date(r.created_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="bg-cream py-16 lg:py-20">
          <div className="container-editorial">
            <Reveal>
              <h2 className="font-display text-3xl font-medium text-walnut sm:text-4xl">You may also like</h2>
            </Reveal>
            <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
              {related.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
            </div>
          </div>
        </section>
      )}

      {recent.length > 0 && (
        <section className="container-editorial py-16 lg:py-20">
          <Reveal>
            <h2 className="font-display text-3xl font-medium text-walnut sm:text-4xl">Recently viewed</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {recent.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
          </div>
        </section>
      )}
    </>
  );
}
