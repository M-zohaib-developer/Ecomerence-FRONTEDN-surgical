import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useScrolled } from '@/lib/motion';
import SearchOverlay from './SearchOverlay';

const SHOP_MENU: { label: string; items: { label: string; to: string; note: string }[] }[] = [
  {
    label: 'By Category',
    items: [
      { label: 'Furniture', to: '/shop?category=Furniture', note: 'Tables, sideboards, bedsides' },
      { label: 'Seating', to: '/shop?category=Seating', note: 'Chairs & lounge pieces' },
      { label: 'Storage', to: '/shop?category=Storage', note: 'Cabinets & shelving' },
      { label: 'Outdoor', to: '/shop?category=Outdoor', note: 'Weather-ready acacia' },
      { label: 'Kitchen', to: '/shop?category=Kitchen', note: 'Boards & serving' },
      { label: 'Decor', to: '/shop?category=Decor', note: 'Shelves & objects' },
    ],
  },
  {
    label: 'By Collection',
    items: [
      { label: 'Nordlys Collection', to: '/collections', note: 'Scandinavian clarity in oak' },
      { label: 'Hearth Collection', to: '/collections', note: 'Warm, quiet comfort' },
      { label: 'Terra Collection', to: '/collections', note: 'Objects for daily ritual' },
      { label: 'Shop All', to: '/shop', note: 'The complete catalogue' },
    ],
  },
];

export default function Header() {
  const { count, openCart } = useCart();
  const scrolled = useScrolled(30);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setSearchOpen(false);
    setMegaOpen(false);
  }, [location.pathname]);

  return (
    <>
      <div className="bg-walnut text-ivory">
        <div className="container-editorial flex h-9 items-center justify-center overflow-hidden">
          <p className="text-[11px] sm:text-xs tracking-wide anim-fade-in">
            Complimentary shipping on orders over €150 · Each piece made to order in our workshop
          </p>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled ? 'bg-ivory/90 backdrop-blur-md shadow-soft' : 'bg-ivory'
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div className={`container-editorial flex items-center justify-between transition-all duration-500 ${scrolled ? 'h-16' : 'h-20'}`}>
          <button
            className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <nav className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-wide text-walnut">
            <button
              className={`flex items-center gap-1 py-2 transition hover:text-copper ${megaOpen ? 'text-copper' : ''}`}
              onMouseEnter={() => setMegaOpen(true)}
              aria-expanded={megaOpen}
            >
              Shop
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`} />
            </button>
            <Link to="/shop" className="py-2 transition hover:text-copper" onMouseEnter={() => setMegaOpen(false)}>Shop All</Link>
            <Link to="/craftsmanship" className="py-2 transition hover:text-copper" onMouseEnter={() => setMegaOpen(false)}>Craftsmanship</Link>
            <Link to="/about" className="py-2 transition hover:text-copper" onMouseEnter={() => setMegaOpen(false)}>About</Link>
            <Link to="/contact" className="py-2 transition hover:text-copper" onMouseEnter={() => setMegaOpen(false)}>Contact</Link>
          </nav>

          <Link to="/" className="font-display text-2xl sm:text-[26px] font-semibold tracking-wide text-walnut lg:absolute lg:left-1/2 lg:-translate-x-1/2">
            Pingint<span className="text-copper">3</span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/account" className="hidden sm:grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream" aria-label="Account">
              <User className="h-[18px] w-[18px]" />
            </Link>
            <button
              onClick={() => setSearchOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label="Search products"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <Link to="/wishlist" className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream" aria-label="Wishlist">
              <Heart className="h-[18px] w-[18px]" />
            </Link>
            <button
              onClick={openCart}
              className="relative grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-copper px-1 text-[10px] font-semibold text-white anim-scale-in">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mega menu */}
        <div
          className={`absolute inset-x-0 top-full hidden lg:block overflow-hidden transition-all duration-500 ${
            megaOpen ? 'max-h-[420px] opacity-100' : 'pointer-events-none max-h-0 opacity-0'
          }`}
        >
          <div className="border-t border-walnut/10 bg-ivory/95 backdrop-blur-md shadow-lifted">
            <div className="container-editorial grid grid-cols-[1fr_1fr_320px] gap-10 py-10">
              {SHOP_MENU.map((group) => (
                <div key={group.label} className="anim-fade-up">
                  <p className="eyebrow text-copper">{group.label}</p>
                  <ul className="mt-4 space-y-3">
                    {group.items.map((item) => (
                      <li key={item.label}>
                        <Link to={item.to} onClick={() => setMegaOpen(false)} className="group/item block">
                          <span className="font-display text-lg text-walnut transition group-hover/item:text-copper">{item.label}</span>
                          <span className="block text-xs text-charcoal/50">{item.note}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link to="/collections" onClick={() => setMegaOpen(false)} className="group relative overflow-hidden rounded-xl2">
                <img
                  src="https://images.pexels.com/photos/8251251/pexels-photo-8251251.jpeg?auto=compress&cs=tinysrgb&w=800"
                  alt="Featured collection"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent" />
                <div className="absolute bottom-5 left-5 text-ivory">
                  <p className="eyebrow">Featured</p>
                  <p className="font-display text-2xl mt-1">The Nordlys Collection</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-charcoal/45 anim-fade-in cursor-default" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
          <nav className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-ivory anim-slide-in-right shadow-lifted" style={{ animationName: 'slideInRight' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-walnut/10">
              <span className="font-display text-xl font-semibold text-walnut">Menu</span>
              <button onClick={() => setMobileOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {[
                { label: 'Home', to: '/' },
                { label: 'Shop All', to: '/shop' },
                { label: 'Collections', to: '/collections' },
                { label: 'Craftsmanship', to: '/craftsmanship' },
                { label: 'About', to: '/about' },
                { label: 'Contact', to: '/contact' },
                { label: 'FAQ', to: '/faq' },
                { label: 'Wishlist', to: '/wishlist' },
                { label: 'Account', to: '/account' },
              ].map((item, i) => (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="block border-b border-walnut/8 py-4 font-display text-2xl text-walnut anim-fade-up"
                  style={{ animationDelay: `${i * 45}ms` }}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="border-t border-walnut/10 px-6 py-5 text-sm text-charcoal/55">
              Handcrafted in small batches. <span className="text-copper font-medium">Est. 2014</span>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
