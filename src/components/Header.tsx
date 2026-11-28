import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, Menu, Moon, Search, ShoppingBag, Sun, User, X, ArrowUpRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useScrolled } from '@/lib/motion';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import SearchOverlay from './SearchOverlay';

/* ─── Mega-menu data ─────────────────────────────────────────────── */
const SHOP_MENU = [
  {
    label: 'By Category',
    items: [
      { label: 'Scissors & Shears',  to: '/shop?category=Scissors+%26+Shears', note: 'Dissecting & operating scissors' },
      { label: 'Forceps & Clamps',  to: '/shop?category=Forceps+%26+Clamps', note: 'Hemostatic & tissue forceps' },
      { label: 'Retractors',        to: '/shop?category=Retractors',         note: 'Self-retaining & hand-held' },
      { label: 'Scalpels & Blades', to: '/shop?category=Scalpels+%26+Blades', note: 'Handles & sterile blades' },
      { label: 'Needle Holders',    to: '/shop?category=Needle+Holders',      note: 'Standard & TC jaw holders' },
      { label: 'Diagnostic Tools',  to: '/shop?category=Diagnostic+Tools',    note: 'Penlights & stethoscopes' },
    ],
  },
  {
    label: 'By Collection',
    items: [
      { label: 'General Surgery Set',   to: '/collections', note: 'Essential surgical instruments' },
      { label: 'Orthopedic Collection', to: '/collections', note: 'Bone & joint instruments' },
      { label: 'Microsurgery Kit',     to: '/collections', note: 'Ultra-fine precision tools' },
      { label: 'Shop All',           to: '/shop',        note: 'The complete catalogue' },
    ],
  },
];

const NAV_LINKS = [
  { label: 'Shop All',       to: '/shop' },
  { label: 'Craftsmanship',  to: '/craftsmanship' },
  { label: 'About',          to: '/about' },
  { label: 'Contact',        to: '/contact' },
];

const MOBILE_LINKS = [
  { label: 'Home',          to: '/' },
  { label: 'Shop All',      to: '/shop' },
  { label: 'Collections',   to: '/collections' },
  { label: 'Craftsmanship', to: '/craftsmanship' },
  { label: 'About',         to: '/about' },
  { label: 'Contact',       to: '/contact' },
  { label: 'FAQ',           to: '/faq' },
  { label: 'Wishlist',      to: '/wishlist' },
  { label: 'Account',       to: '/account' },
];

/* ─── Framer Motion variants ─────────────────────────────────────── */
// BezierDefinition = [number,number,number,number] tuple — the correct FM14 type
const EASE_OUT  = [0.22, 1, 0.36, 1] as [number,number,number,number];
const EASE_IN   = [0.4, 0, 1, 1]     as [number,number,number,number];

const megaVariants = {
  hidden:  { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.35, ease: EASE_OUT } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2  } },
};

const colVariants = {
  hidden:  { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.07, duration: 0.4, ease: EASE_OUT },
  }),
};

const mobileDrawerVariants = {
  hidden:  { x: '-100%' },
  visible: { x: 0,       transition: { duration: 0.42, ease: EASE_OUT } },
  exit:    { x: '-100%', transition: { duration: 0.32, ease: EASE_IN  } },
};

const mobileLinkVariants = {
  hidden:  { opacity: 0, x: -18 },
  visible: (i: number) => ({
    opacity: 1, x: 0,
    transition: { delay: 0.12 + i * 0.055, duration: 0.38, ease: EASE_OUT },
  }),
};

const backdropVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit:    { opacity: 0, transition: { duration: 0.25 } },
};

/* ─── Cart badge ────────────────────────────────────────────────── */
function CartBadge({ count }: { count: number }) {
  return (
    <AnimatePresence mode="popLayout">
      {count > 0 && (
        <motion.span
          key={count}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 500, damping: 22 }}
          className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-copper px-1 text-[10px] font-semibold text-white"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* ─── Main component ─────────────────────────────────────────────── */
export default function Header() {
  const { t } = useContent('global');
  const { count, openCart } = useCart();
  const { theme, toggleTheme } = useTheme();
  const scrolled = useScrolled(30);
  const [megaOpen, setMegaOpen]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const reduced  = useReducedMotion();
  const announcementRef = useRef<HTMLDivElement>(null);

  /* Close everything on route change */
  useEffect(() => {
    setSearchOpen(false);
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname]);

  /* Lock body scroll when mobile nav is open */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  /* Announcement bar marquee for narrow viewports */
  useEffect(() => {
    const el = announcementRef.current;
    if (!el || reduced) return;
    // Only animate when text overflows (mobile)
    if (el.scrollWidth <= el.clientWidth) return;
    const ctx = gsap.context(() => {
      gsap.to(el, {
        x: `-${el.scrollWidth / 2}px`,
        duration: 22,
        ease: 'none',
        repeat: -1,
      });
    });
    return () => ctx.revert();
  }, [reduced]);

  return (
    <>
      {/* ── Announcement bar ────────────────────────────────────── */}
      <div className="bg-walnut text-ivory overflow-hidden">
        <div className="container-editorial flex h-9 items-center justify-center">
          <div ref={announcementRef} className="whitespace-nowrap text-[11px] sm:text-xs tracking-wide">
            {t('header', 'announcement', 'Free shipping on orders over $100  ·  CE & ISO 13485 certified instruments  ·  Lifetime warranty on all products')}
          </div>
        </div>
      </div>

      {/* ── Sticky header ───────────────────────────────────────── */}
      <header
        className={`sticky top-0 z-[60] border-b transition-all duration-500 ${
          scrolled
            ? 'bg-ivory/95 backdrop-blur-md shadow-soft border-walnut/10'
            : 'bg-ivory border-walnut/8'
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div
          className={`container-editorial flex items-center justify-between transition-all duration-500 ${
            scrolled ? 'h-16' : 'h-20'
          }`}
        >
          {/* Mobile hamburger */}
          <button
            className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-wide text-walnut">
            {/* Shop dropdown trigger */}
            <button
              className={`relative flex items-center gap-1 py-2 transition hover:text-copper ${megaOpen ? 'text-copper' : ''}`}
              onMouseEnter={() => setMegaOpen(true)}
              aria-expanded={megaOpen}
              aria-haspopup="true"
            >
              Shop
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`}
              />
              {/* animated underline */}
              <motion.span
                className="absolute bottom-0 left-0 h-px w-full bg-copper origin-left"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: megaOpen ? 1 : 0 }}
                transition={{ duration: 0.3 }}
              />
            </button>

            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                label={link.label}
                active={location.pathname === link.to}
                onMouseEnter={() => setMegaOpen(false)}
              />
            ))}
          </nav>

          {/* Logo */}
          <Link
            to="/"
            className="font-display text-2xl sm:text-[26px] font-semibold tracking-wide text-walnut lg:absolute lg:left-1/2 lg:-translate-x-1/2"
          >
            Surgi<span className="text-copper">Pro</span>
          </Link>

          {/* Icon group */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              to="/account"
              className="hidden sm:grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label="Account"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>
            <button
              onClick={() => setSearchOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label="Search products"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <button
              onClick={toggleTheme}
              className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light'
                ? <Moon className="h-[18px] w-[18px]" />
                : <Sun  className="h-[18px] w-[18px]" />}
            </button>
            <Link
              to="/wishlist"
              className="grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label="Wishlist"
            >
              <Heart className="h-[18px] w-[18px]" />
            </Link>
            <button
              onClick={openCart}
              className="relative grid h-10 w-10 place-items-center rounded-full text-walnut transition hover:bg-cream"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <CartBadge count={count} />
            </button>
          </div>
        </div>

        {/* ── Mega menu ─────────────────────────────────────────── */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              variants={megaVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-x-0 top-full hidden lg:block z-50"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <div className="border-t border-walnut/10 bg-ivory shadow-lifted">
                <div className="container-editorial grid grid-cols-[1fr_1fr_300px] gap-10 py-10">

                  {SHOP_MENU.map((group, gi) => (
                    <motion.div
                      key={group.label}
                      custom={gi}
                      variants={colVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      <p className="eyebrow text-copper">{group.label}</p>
                      <ul className="mt-5 space-y-3">
                        {group.items.map((item, ii) => (
                          <motion.li
                            key={item.label}
                            custom={gi * 4 + ii}
                            variants={colVariants}
                            initial="hidden"
                            animate="visible"
                          >
                            <Link
                              to={item.to}
                              onClick={() => setMegaOpen(false)}
                              className="group/item flex items-start justify-between gap-2"
                            >
                              <div>
                                <span className="font-display text-lg text-walnut transition group-hover/item:text-copper">
                                  {item.label}
                                </span>
                                <span className="block text-xs text-charcoal/50 mt-0.5">
                                  {item.note}
                                </span>
                              </div>
                              <ArrowUpRight className="h-3.5 w-3.5 mt-1.5 text-walnut/30 opacity-0 transition group-hover/item:opacity-100 group-hover/item:text-copper" />
                            </Link>
                          </motion.li>
                        ))}
                      </ul>
                    </motion.div>
                  ))}

                  {/* Featured image column */}
                  <motion.div
                    custom={2}
                    variants={colVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <Link
                      to="/collections"
                      onClick={() => setMegaOpen(false)}
                      className="group relative block overflow-hidden rounded-xl2 h-full min-h-[220px]"
                    >
                      <img
                        src={t('megaMenu', 'featuredImage', 'https://images.unsplash.com/photo-1631815587646-b85a1bb027e1?w=800&auto=format')}
                        alt={t('megaMenu', 'featuredAlt', 'Featured collection')}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent" />
                      <div className="absolute bottom-5 left-5 text-ivory">
                        <p className="eyebrow-plain" style={{ color: 'rgb(var(--rgb-accent-hover))' }}>
                          {t('megaMenu', 'featuredEyebrow', 'Featured')}
                        </p>
                        <p className="font-display text-xl mt-1 text-white">
                          {t('megaMenu', 'featuredTitle', 'General Surgery Collection')}
                        </p>
                      </div>
                    </Link>
                  </motion.div>

                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── Search overlay ───────────────────────────────────────── */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* ── Mega menu dim backdrop (outside header so it covers full page) ── */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 top-[calc(var(--header-h,112px))] z-[55] bg-charcoal/30 backdrop-blur-[1px]"
            onClick={() => setMegaOpen(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      {/* ── Mobile nav drawer ────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
            {/* Backdrop */}
            <motion.button
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-0 bg-charcoal/50 cursor-default"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            />

            {/* Drawer */}
            <motion.nav
              variants={mobileDrawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-ivory shadow-lifted"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-walnut/10">
                <Link
                  to="/"
                  onClick={() => setMobileOpen(false)}
                  className="font-display text-xl font-semibold text-walnut"
                >
                  Surgi<span className="text-copper">Pro</span>
                </Link>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-cream text-walnut"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Links */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {MOBILE_LINKS.map((item, i) => (
                  <motion.div
                    key={item.label}
                    custom={i}
                    variants={mobileLinkVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between border-b border-walnut/8 py-4 font-display text-2xl text-walnut hover:text-copper transition-colors"
                    >
                      {item.label}
                      <ArrowUpRight className="h-4 w-4 text-walnut/30" />
                    </Link>
                  </motion.div>
                ))}
              </div>

              {/* Footer */}
              <div className="border-t border-walnut/10 px-6 py-5 text-sm text-charcoal/55">
                {t('mobileNav', 'footerText', 'Precision surgical instruments.')}{' '}
                <span className="text-copper font-medium">{t('mobileNav', 'footerAccent', 'Est. 2014')}</span>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── NavLink with animated underline ───────────────────────────── */
function NavLink({
  to, label, active, onMouseEnter,
}: {
  to: string;
  label: string;
  active: boolean;
  onMouseEnter?: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      to={to}
      onMouseEnter={() => { setHovered(true); onMouseEnter?.(); }}
      onMouseLeave={() => setHovered(false)}
      className={`relative py-2 transition-colors duration-200 ${active ? 'text-copper' : 'hover:text-copper'}`}
    >
      {label}
      <motion.span
        className="absolute bottom-0 left-0 h-px w-full bg-copper origin-left"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: hovered || active ? 1 : 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      />
    </Link>
  );
}
