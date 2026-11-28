import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CartProvider } from '@/contexts/CartContext';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import LenisProvider from '@/components/LenisProvider';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import PageTransition from '@/components/PageTransition';
import { getLenis } from '@/lib/lenis';
import Home from '@/pages/Home';
import Shop from '@/pages/Shop';
import ProductDetail from '@/pages/ProductDetail';
import Cart from '@/pages/Cart';
import Checkout from '@/pages/Checkout';
import Wishlist from '@/pages/Wishlist';
import About from '@/pages/About';
import Craftsmanship from '@/pages/Craftsmanship';
import Collections from '@/pages/Collections';
import Contact from '@/pages/Contact';
import Faq from '@/pages/Faq';
import Login from '@/pages/Login';
import Account from '@/pages/Account';
import Orders from '@/pages/Orders';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Use Lenis immediate scroll-to on route change so smooth scrolling
    // doesn't animate from the old page position to the top
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, [pathname]);
  return null;
}

/** Inner shell needs useLocation, so it lives inside BrowserRouter */
function AppShell() {
  const location = useLocation();

  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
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
            <Route path="/login"         element={<PageTransition><Login /></PageTransition>} />
            <Route path="/account"       element={<PageTransition><Account /></PageTransition>} />
            <Route path="/orders"        element={<PageTransition><Orders /></PageTransition>} />
            <Route path="*"              element={<PageTransition><Home /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LenisProvider>
          <CartProvider>
            <WishlistProvider>
              <AuthProvider>
                <ToastProvider>
                  <AppShell />
                </ToastProvider>
              </AuthProvider>
            </WishlistProvider>
          </CartProvider>
        </LenisProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
