import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { StoreSettingsProvider, useStoreSettings } from '@/contexts/StoreSettingsContext';
import LenisProvider from '@/components/LenisProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import LoginModal from '@/components/LoginModal';
import PageTransition from '@/components/PageTransition';
import { getLenis } from '@/lib/lenis';
import { useCart } from '@/contexts/CartContext';
import { setCurrencyConfig } from '@/lib/format';

const Home           = lazy(() => import('@/pages/Home'));
const Shop           = lazy(() => import('@/pages/Shop'));
const ProductDetail  = lazy(() => import('@/pages/ProductDetail'));
const Cart           = lazy(() => import('@/pages/Cart'));
const Checkout       = lazy(() => import('@/pages/Checkout'));
const Wishlist       = lazy(() => import('@/pages/Wishlist'));
const About          = lazy(() => import('@/pages/About'));
const Craftsmanship  = lazy(() => import('@/pages/Craftsmanship'));
const Collections    = lazy(() => import('@/pages/Collections'));
const Contact        = lazy(() => import('@/pages/Contact'));
const Faq            = lazy(() => import('@/pages/Faq'));
const Login          = lazy(() => import('@/pages/Login'));
const Account        = lazy(() => import('@/pages/Account'));
const Orders         = lazy(() => import('@/pages/Orders'));
const NotFound       = lazy(() => import('@/pages/NotFound'));
const PolicyPage     = lazy(() => import('@/pages/PolicyPage'));

/* ── Admin panel (lazy-loaded) ── */
const AdminLayout       = lazy(() => import('@/admin/AdminLayout'));
const AdminDashboard    = lazy(() => import('@/admin/Dashboard'));
const AdminProducts     = lazy(() => import('@/admin/Products'));
const AdminCategories   = lazy(() => import('@/admin/Categories'));
const AdminCollections  = lazy(() => import('@/admin/Collections'));
const AdminOrders       = lazy(() => import('@/admin/Orders'));
const AdminContent          = lazy(() => import('@/admin/Content'));
const AdminStoreSettings    = lazy(() => import('@/admin/StoreSettings'));
const AdminHomepageSections = lazy(() => import('@/admin/HomepageSections'));
const AdminUsers            = lazy(() => import('@/admin/Users'));
const AdminReviews      = lazy(() => import('@/admin/Reviews'));
const AdminContact      = lazy(() => import('@/admin/ContactMessages'));
const AdminNewsletter   = lazy(() => import('@/admin/Newsletter'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
    </div>
  );
}

/** Syncs store settings → currency formatter + CSS custom properties + favicon */
function SettingsSync() {
  const { settings } = useStoreSettings();

  useEffect(() => {
    setCurrencyConfig(settings.storeCurrency, settings.storeCurrencySymbol);
  }, [settings.storeCurrency, settings.storeCurrencySymbol]);

  useEffect(() => {
    if (!settings.primaryColor && !settings.accentColor) return;
    const root = document.documentElement;
    const hexToRgb = (hex: string): string | null => {
      const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return m ? `${parseInt(m[1], 16)} ${parseInt(m[2], 16)} ${parseInt(m[3], 16)}` : null;
    };
    if (settings.primaryColor) {
      const rgb = hexToRgb(settings.primaryColor);
      if (rgb) root.style.setProperty('--rgb-primary', rgb);
    }
    if (settings.accentColor) {
      const rgb = hexToRgb(settings.accentColor);
      if (rgb) root.style.setProperty('--rgb-accent', rgb);
    }

    // The admin colours apply to both themes, but the dark theme's own
    // "text on primary/accent" and hover colours were made for its light
    // default primary — on a dark admin colour that gave dark-on-dark text
    // (top bar, Send Message…). Pick the readable text colour from the
    // admin colour itself, and a matching hover shade for the dark theme.
    const parse = (rgb: string | null) => (rgb ? rgb.split(' ').map(Number) : null);
    const onColor = (c: number[]) => {
      const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      return lum < 0.4 ? '255 255 255' : '16 29 42';
    };
    const lighten = (c: number[], f: number) => c.map((v) => Math.round(v + (255 - v) * f)).join(' ');
    const primary = parse(settings.primaryColor ? hexToRgb(settings.primaryColor) : null);
    const accent  = parse(settings.accentColor ? hexToRgb(settings.accentColor) : null);
    const common: string[] = [];
    const dark: string[] = [];
    if (primary) {
      common.push(`--rgb-on-primary:${onColor(primary)}`);
      dark.push(`--rgb-primary-hover:${lighten(primary, 0.18)}`);
    }
    // Light theme keeps its designed white-on-accent; dark theme picks by contrast.
    if (accent) dark.push(`--rgb-on-accent:${onColor(accent)}`);
    let tag = document.getElementById('brand-color-contrast') as HTMLStyleElement | null;
    if (!tag) {
      tag = document.createElement('style');
      tag.id = 'brand-color-contrast';
      document.head.appendChild(tag);
    }
    tag.textContent =
      // :root:root / html[data-theme] outrank index.css's :root and [data-theme] rules
      (common.length ? `:root:root,html[data-theme="dark"]{${common.join(';')}}` : '') +
      (dark.length ? `html[data-theme="dark"]{${dark.join(';')}}` : '');
  }, [settings.primaryColor, settings.accentColor]);

  useEffect(() => {
    const src = settings.storeFavicon || settings.storeLogo;
    if (!src) return;
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
      || document.createElement('link');
    link.rel = 'icon';
    const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
    link.href = src.startsWith('http') ? src : `${API_HOST}${src}`;
    if (!link.parentNode) document.head.appendChild(link);
  }, [settings.storeFavicon, settings.storeLogo]);

  useEffect(() => {
    if (settings.storeName) document.title = settings.storeName;
  }, [settings.storeName]);

  return null;
}

/** Login gate modal — renders inside CartProvider */
function CartLoginModal() {
  const { loginModalOpen, closeLoginModal, onLoginSuccess, loginModalMessage } = useCart();
  return (
    <LoginModal
      open={loginModalOpen}
      onClose={closeLoginModal}
      onSuccess={onLoginSuccess}
      message={loginModalMessage}
    />
  );
}

/** Storefront shell — Header, Footer, page transitions */
function StorefrontShell() {
  const location = useLocation();
  return (
    <>
      <SettingsSync />
      <Header />
      <main>
        <Suspense fallback={<PageLoader />}>
          <AnimatePresence mode="wait" initial={false}>
            <Routes location={location} key={location.pathname}>
              <Route path="/"              element={<PageTransition><Home /></PageTransition>} />
              <Route path="/shop"          element={<PageTransition><Shop /></PageTransition>} />
              <Route path="/product/:slug" element={<PageTransition><ProductDetail /></PageTransition>} />
              <Route path="/cart"          element={<PageTransition><Cart /></PageTransition>} />
              <Route path="/checkout"      element={<PageTransition><Checkout /></PageTransition>} />
              <Route path="/wishlist"      element={<PageTransition><Wishlist /></PageTransition>} />
              <Route path="/about"         element={<PageTransition><About /></PageTransition>} />
              <Route path="/craftsmanship" element={<PageTransition><Craftsmanship /></PageTransition>} />
              <Route path="/collections"   element={<PageTransition><Collections /></PageTransition>} />
              <Route path="/contact"       element={<PageTransition><Contact /></PageTransition>} />
              <Route path="/faq"           element={<PageTransition><Faq /></PageTransition>} />
              <Route path="/shipping-policy" element={<PageTransition><PolicyPage type="shipping" /></PageTransition>} />
              <Route path="/return-policy"   element={<PageTransition><PolicyPage type="return" /></PageTransition>} />
              <Route path="/warranty"        element={<PageTransition><PolicyPage type="warranty" /></PageTransition>} />
              <Route path="/privacy-policy" element={<PageTransition><PolicyPage type="privacy" /></PageTransition>} />
              <Route path="/terms"          element={<PageTransition><PolicyPage type="terms" /></PageTransition>} />
              <Route path="/login"         element={<PageTransition><Login /></PageTransition>} />
              <Route path="/account"       element={<PageTransition><Account /></PageTransition>} />
              <Route path="/orders"        element={<PageTransition><Orders /></PageTransition>} />
              <Route path="*"              element={<PageTransition><NotFound /></PageTransition>} />
            </Routes>
          </AnimatePresence>
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
      <CartLoginModal />
    </>
  );
}

/** Root routing — admin gets its own shell, everything else uses storefront */
function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="collections" element={<AdminCollections />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="store-settings" element={<AdminStoreSettings />} />
            <Route path="homepage-sections" element={<AdminHomepageSections />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="reviews" element={<AdminReviews />} />
            <Route path="contact" element={<AdminContact />} />
            <Route path="newsletter" element={<AdminNewsletter />} />
          </Route>
          <Route path="*" element={<StorefrontShell />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <StoreSettingsProvider>
          <LenisProvider>
            <CartProvider>
              <WishlistProvider>
                <AuthProvider>
                  <ToastProvider>
                    <AppRouter />
                  </ToastProvider>
                </AuthProvider>
              </WishlistProvider>
            </CartProvider>
          </LenisProvider>
        </StoreSettingsProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
