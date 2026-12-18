import { Link, useLocation } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown, Heart, Menu, Moon, Phone, Search, ShieldCheck,
  ShoppingBag, Sun, Truck, User, X, ArrowUpRight,
} from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { useScrolled } from '@/lib/motion';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import SearchOverlay from './SearchOverlay';
import { useCatalog, categoryHref, collectionHref, menuNote, type CatalogCategory, type CatalogCollection } from '@/lib/useCatalog';

/* ─── Mega-menu: built from Admin → Categories / Collections, so every item
       opens the shop filtered to exactly its products. The short line under
       each item comes from menuNote() (lib/useCatalog), the same rule the
       admin preview shows. */

interface MenuItem { label: string; to: string; note: string }
function buildMenu(categories: CatalogCategory[], collections: CatalogCollection[]) {
  return [
    {
      label: 'By Specialty',
      items: categories.map<MenuItem>((c) => ({
        label: c.name, to: categoryHref(c), note: menuNote(c.slug, c.description),
      })),
    },
    {
      label: 'By Collection',
      items: [
        ...collections.map<MenuItem>((c) => ({
          label: c.name, to: collectionHref(c), note: menuNote(c.slug, c.note),
        })),
        { label: 'All Collections', to: '/collections', note: 'Curated sets by discipline' },
        { label: 'Shop All',        to: '/shop',        note: 'The complete catalogue' },
      ],
    },
  ];
}

const NAV_LINKS = [
  { label: 'Shop All',      to: '/shop' },
  { label: 'Craftsmanship', to: '/craftsmanship' },
  { label: 'About',         to: '/about' },
  { label: 'Contact',       to: '/contact' },
];

const MOBILE_LINKS = [
  { label: 'Home',           to: '/' },
  { label: 'Collections',    to: '/collections' },
  { label: 'Craftsmanship',  to: '/craftsmanship' },
  { label: 'About',          to: '/about' },
  { label: 'Contact',        to: '/contact' },
  { label: 'FAQ',            to: '/faq' },
  { label: 'Wishlist',       to: '/wishlist' },
  { label: 'Account',        to: '/account' },
];

/* ─── Framer Motion ───────────────────────────────────────────────── */
const EASE_OUT = [0.22, 1, 0.36, 1] as [number,number,number,number];
const EASE_IN  = [0.4, 0, 1, 1]     as [number,number,number,number];

const megaVariants = {
  hidden:  { opacity: 0, y: -8 },
  visible: { opacity: 1, y: 0,  transition: { duration: 0.35, ease: EASE_OUT } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2  } },
};
const colVariants = {
  hidden:  { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.06, duration: 0.4, ease: EASE_OUT },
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
    transition: { delay: 0.12 + i * 0.05, duration: 0.38, ease: EASE_OUT },
  }),
};
const backdropVariants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
  exit:    { opacity: 0, transition: { duration: 0.25 } },
};

/* ─── Cart badge ──────────────────────────────────────────────────── */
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
          className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-on-accent"
        >
          {count}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

/* ─── Logo lockup ─────────────────────────────────────────────────── */
function Logo({ onClick }: { onClick?: () => void }) {
  const { settings } = useStoreSettings();
  const { theme } = useTheme();
  const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
  // Admin-uploaded logo takes priority; otherwise use the brand asset
  // (light-lettering version on the dark theme so "Surgi" stays readable)
  const logoUrl = settings.storeLogo
    ? (settings.storeLogo.startsWith('http') ? settings.storeLogo : `${API_HOST}${settings.storeLogo}`)
    : theme === 'dark' ? '/logo-full-dark.png' : '/logo-full.png';

  return (
    <Link
      to="/"
      onClick={onClick}
      className="group inline-flex items-center"
      aria-label={`${settings.storeName} home`}
    >
      <img
        src={logoUrl}
        alt={settings.storeName}
        className="h-8 sm:h-9 w-auto max-w-[132px] sm:max-w-[180px] object-contain transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </Link>
  );
}

/* ═══ Main Header ═══ */
export default function Header() {
  const { t } = useContent('global');
  const { settings } = useStoreSettings();
  const { count, openCart }      = useCart();
  const { theme, toggleTheme }   = useTheme();
  const scrolled                 = useScrolled(30);
  const [megaOpen, setMegaOpen]       = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [searchOpen, setSearchOpen]   = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(true);
  const location = useLocation();
  const reduced  = useReducedMotion();
  const announcementRef = useRef<HTMLDivElement>(null);
  const { categories, collections } = useCatalog();
  const shopMenu = buildMenu(categories, collections);
  const currentUrl = location.pathname + location.search;

  /* Close everything on route change (including ?category= changes on /shop) */
  useEffect(() => {
    setSearchOpen(false);
    setMegaOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  /* Lock body scroll + ESC to close when mobile nav is open */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    if (mobileOpen) window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = ''; window.removeEventListener('keydown', onKey); };
  }, [mobileOpen]);

  /* Marquee announcement bar on narrow viewports */
  useEffect(() => {
    const el = announcementRef.current;
    if (!el || reduced) return;
    if (el.scrollWidth <= el.clientWidth) return;
    const ctx = gsap.context(() => {
      gsap.to(el, {
        x: `-${el.scrollWidth / 2}px`,
        duration: 24,
        ease: 'none',
        repeat: -1,
      });
    });
    return () => ctx.revert();
  }, [reduced]);

  return (
    <>
      {/* ═══ TOP BAR — compact, premium, 3-slot ═══ */}
      <div className="bg-primary text-on-primary text-[11.5px] overflow-hidden">
        <div className="container-editorial flex h-9 items-center justify-between gap-6">
          {/* Left: contact */}
          <div className="hidden md:flex items-center gap-5 opacity-85">
            <a href={`tel:${settings.storePhone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 hover:opacity-100 transition-opacity">
              <Phone className="h-3 w-3" />
              <span className="font-medium">{settings.storePhone}</span>
            </a>
            <span className="opacity-40">|</span>
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-3 w-3" />
              {t('topbar', 'shippingShort', 'Free worldwide shipping $500+')}
            </span>
          </div>
          {/* Center: announcement (only slot on mobile) */}
          <div className="flex-1 md:flex-initial md:text-center overflow-hidden">
            <div ref={announcementRef} className="whitespace-nowrap tracking-wide font-medium">
              {/* Saved admin field: Global → Announcement Bar (announcement/text); header/announcement kept as fallback */}
              {t('announcement', 'text', t('header', 'announcement',
                'Free shipping on orders over $100  ·  CE & ISO 13485 certified instruments  ·  Lifetime warranty on all products'))}
            </div>
          </div>
          {/* Right: certs */}
          <div className="hidden md:flex items-center gap-4 opacity-85 font-mono tracking-widest2 uppercase text-[10px]">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="h-3 w-3" /> ISO 13485
            </span>
            <span className="opacity-40">|</span>
            <span>CE Marked</span>
          </div>
        </div>
      </div>

      {/* ═══ MAIN HEADER ═══ */}
      <header
        className={`sticky top-0 z-[60] bg-surface border-b transition-all duration-500 ease-premium ${
          scrolled
            ? 'border-line shadow-soft'
            : 'border-transparent'
        }`}
        onMouseLeave={() => setMegaOpen(false)}
      >
        <div
          className={`container-editorial grid items-center gap-2 sm:gap-6 transition-all duration-500 ease-premium ${
            scrolled ? 'h-[70px]' : 'h-[88px]'
          }`}
          style={{ gridTemplateColumns: 'auto 1fr auto' }}
        >

          {/* ─── Left: Logo + Mobile hamburger ─── */}
          <div className="flex items-center gap-1 sm:gap-3">
            <button
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt lg:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Logo />
          </div>

          {/* ─── Center: Desktop nav ─── */}
          <nav
            className="hidden lg:flex items-center justify-center gap-10 text-[13.5px] font-medium text-ink"
            aria-label="Primary"
          >
            <button
              className={`relative flex items-center gap-1 py-2 transition-colors ${
                megaOpen ? 'text-accent' : 'hover:text-accent'
              }`}
              onMouseEnter={() => setMegaOpen(true)}
              onClick={() => setMegaOpen(true)}
              onKeyDown={(e) => { if (e.key === 'Escape') setMegaOpen(false); }}
              aria-expanded={megaOpen}
              aria-haspopup="true"
            >
              Shop
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`} />
              <motion.span
                className="absolute bottom-0 left-0 h-px w-full bg-accent origin-left"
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

          {/* ─── Right: Icon group ─── */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt hover:text-accent"
              aria-label="Search products"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <button
              onClick={toggleTheme}
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt hover:text-accent"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light'
                ? <Moon className="h-[18px] w-[18px]" />
                : <Sun  className="h-[18px] w-[18px]" />}
            </button>
            <Link
              to="/account"
              className="hidden sm:grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt hover:text-accent"
              aria-label="Account"
            >
              <User className="h-[18px] w-[18px]" />
            </Link>
            <Link
              to="/wishlist"
              className="grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt hover:text-accent"
              aria-label="Wishlist"
            >
              <Heart className="h-[18px] w-[18px]" />
            </Link>
            <button
              onClick={openCart}
              className="relative grid h-10 w-10 place-items-center rounded-full text-ink transition hover:bg-surface-alt hover:text-accent"
              aria-label={`Open cart, ${count} items`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" />
              <CartBadge count={count} />
            </button>
          </div>
        </div>

        {/* ═══ MEGA MENU ═══ */}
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
              <div className="border-t border-line bg-surface shadow-lifted">
                <div className="container-editorial grid gap-12 py-12" style={{ gridTemplateColumns: '1fr 1fr 360px' }}>

                  {shopMenu.map((group, gi) => (
                    <motion.div
                      key={group.label}
                      custom={gi}
                      variants={colVariants}
                      initial="hidden"
                      animate="visible"
                    >
                      <p className="eyebrow-plain">{group.label}</p>
                      <ul className="mt-6 space-y-3.5">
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
                              aria-current={currentUrl === item.to ? 'page' : undefined}
                              className="group/item flex items-start justify-between gap-3"
                            >
                              <div>
                                <span className={`font-display text-[18px] leading-tight transition group-hover/item:text-accent ${currentUrl === item.to ? 'text-accent' : 'text-ink'}`}>
                                  {item.label}
                                </span>
                                <span className="block text-[12.5px] text-muted mt-0.5">
                                  {item.note}
                                </span>
                              </div>
                              <ArrowUpRight className="h-4 w-4 mt-1.5 text-subtle opacity-0 transition-all group-hover/item:opacity-100 group-hover/item:text-accent group-hover/item:translate-x-0.5" />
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
                      to={t('megaMenu', 'featuredLink', collections[0] ? collectionHref(collections[0]) : '/collections')}
                      onClick={() => setMegaOpen(false)}
                      className="group relative block overflow-hidden rounded-xl2 h-full min-h-[260px] surgical-img-adjust"
                    >
                      <img
                        src={t('megaMenu', 'featuredImage', '/uploads/library/forceps-handover-gloves.webp')}
                        alt={t('megaMenu', 'featuredAlt', 'Featured collection')}
                        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute inset-x-5 bottom-5 text-white">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm px-3 py-1 text-[10px] font-mono uppercase tracking-widest2">
                          {t('megaMenu', 'featuredEyebrow', 'Featured')}
                        </span>
                        <p className="mt-3 font-display text-xl leading-tight text-white">
                          {t('megaMenu', 'featuredTitle', 'General Surgery Collection')}
                        </p>
                        <p className="mt-1 text-[13px] text-white/75 leading-snug">
                          {t('megaMenu', 'featuredSubtitle', 'The essentials every OR relies on.')}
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

      {/* ═══ SEARCH OVERLAY ═══ */}
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* ═══ MEGA MENU BACKDROP ═══ */}
      <AnimatePresence>
        {megaOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[55] bg-ink/30 backdrop-blur-[1px]"
            style={{ top: 'calc(var(--header-h, 124px))' }}
            onClick={() => setMegaOpen(false)}
            aria-hidden
          />
        )}
      </AnimatePresence>

      {/* ═══ MOBILE DRAWER ═══ */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[80] lg:hidden" role="dialog" aria-modal="true">
            <motion.button
              variants={backdropVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-0 bg-ink/55 cursor-default"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            />

            <motion.nav
              variants={mobileDrawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-surface shadow-dramatic"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-line">
                <Logo onClick={() => setMobileOpen(false)} />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="grid h-10 w-10 place-items-center rounded-full hover:bg-surface-alt text-ink"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                {/* Shop — specialties + collections, same targets as the desktop mega menu */}
                <motion.div custom={0} variants={mobileLinkVariants} initial="hidden" animate="visible" className="border-b border-line">
                  <div className="flex items-center justify-between">
                    <Link
                      to="/shop"
                      onClick={() => setMobileOpen(false)}
                      className="flex-1 py-4 font-display text-[24px] text-ink hover:text-accent transition-colors"
                    >
                      Shop All
                    </Link>
                    <button
                      onClick={() => setMobileShopOpen((o) => !o)}
                      className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-surface-alt"
                      aria-expanded={mobileShopOpen}
                      aria-label={mobileShopOpen ? 'Hide shop categories' : 'Show shop categories'}
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${mobileShopOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                  {mobileShopOpen && (
                    <div className="pb-5">
                      {shopMenu.map((group) => (
                        <div key={group.label} className="mt-2 first:mt-0">
                          <p className="eyebrow-plain mb-1.5">{group.label}</p>
                          <ul className="grid grid-cols-1 gap-0.5">
                            {group.items.filter((i) => i.to !== '/shop').map((item) => (
                              <li key={item.label}>
                                <Link
                                  to={item.to}
                                  onClick={() => setMobileOpen(false)}
                                  aria-current={currentUrl === item.to ? 'page' : undefined}
                                  className={`flex items-center justify-between rounded-md px-2 py-2.5 text-[15px] transition-colors hover:bg-surface-alt hover:text-accent ${currentUrl === item.to ? 'text-accent font-medium' : 'text-ink'}`}
                                >
                                  {item.label}
                                  <ArrowUpRight className="h-3.5 w-3.5 text-subtle" />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>

                {MOBILE_LINKS.map((item, i) => (
                  <motion.div
                    key={item.label}
                    custom={i + 1}
                    variants={mobileLinkVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between border-b border-line py-4 font-display text-[24px] text-ink hover:text-accent transition-colors"
                    >
                      {item.label}
                      <ArrowUpRight className="h-4 w-4 text-subtle" />
                    </Link>
                  </motion.div>
                ))}
              </div>

              <div className="border-t border-line px-6 py-5">
                <p className="text-[13px] text-muted">
                  {t('mobileNav', 'footerText', 'Precision surgical instruments.')}
                </p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-widest2 text-accent">
                  {t('mobileNav', 'footerAccent', 'Est. 2014  ·  ISO 13485')}
                </p>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ─── Nav link with animated underline ──────────────────────────────── */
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
      className={`relative py-2 transition-colors duration-200 ${active ? 'text-accent' : 'hover:text-accent'}`}
    >
      {label}
      <motion.span
        className="absolute bottom-0 left-0 h-px w-full bg-accent origin-left"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: hovered || active ? 1 : 0 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      />
    </Link>
  );
}
