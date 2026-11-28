import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Instagram, Facebook, Youtube, Mail, ArrowRight, X, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { useContent } from '@/lib/useContent';

const COLUMNS = [
  { title: 'SHOP', links: [
    { label: 'All Products', to: '/shop' },
    { label: 'Collections',  to: '/collections' },
    { label: 'Wishlist',     to: '/wishlist' },
    { label: 'Cart',         to: '/cart' },
  ]},
  { title: 'COMPANY', links: [
    { label: 'About Us',      to: '/about' },
    { label: 'Craftsmanship', to: '/craftsmanship' },
    { label: 'Contact',       to: '/contact' },
    { label: 'FAQ',           to: '/faq' },
  ]},
  { title: 'ACCOUNT', links: [
    { label: 'My Account',    to: '/account' },
    { label: 'Order History', to: '/orders' },
    { label: 'Checkout',      to: '/checkout' },
    { label: 'Login',         to: '/login' },
  ]},
] as const;

function PinterestIcon({ size = 17 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.853 0 1.267.641 1.267 1.408 0 .858-.546 2.141-.828 3.329-.236.995.499 1.806 1.476 1.806 1.772 0 3.137-1.868 3.137-4.567 0-2.388-1.717-4.058-4.165-4.058-2.837 0-4.502 2.128-4.502 4.328 0 .857.33 1.776.741 2.279a.3.3 0 0 1 .07.286c-.076.311-.244.995-.277 1.134-.044.183-.146.222-.338.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
    </svg>
  );
}

const SOCIALS = [
  { icon: (s: number) => <Instagram size={s} />,     label: 'Instagram' },
  { icon: (s: number) => <Facebook size={s} />,      label: 'Facebook' },
  { icon: (s: number) => <PinterestIcon size={s} />, label: 'Pinterest' },
  { icon: (s: number) => <Youtube size={s} />,       label: 'YouTube' },
  { icon: (s: number) => <X size={s} />,             label: 'X / Twitter' },
] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Footer() {
  const { t } = useContent('global');
  const [email, setEmail]       = useState('');
  const [subState, setSubState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle');
  const { toast }               = useToast();

  const handleSubscribe = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setSubState('error'); return; }
    setSubState('busy');
    try {
      await api.post('/newsletter', { email });
      setSubState('done');
      toast("You're on the list — welcome!");
    } catch {
      setSubState('error');
    }
  };

  return (
    <footer className="relative overflow-hidden bg-[#1C0E07] text-[#F5EBDD]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.18]">
        <svg viewBox="0 0 1440 400" preserveAspectRatio="none" className="absolute bottom-0 h-full w-full" fill="none" aria-hidden>
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M -100 ${240 + i * 9} C 260 ${95 + i * 8}, 460 ${370 + i * 5}, 860 ${210 + i * 8} S 1310 ${95 + i * 10}, 1560 ${170 + i * 8}`} stroke="#C77D4F" strokeWidth="1" />
          ))}
        </svg>
        <svg viewBox="0 0 400 400" className="absolute -bottom-24 -right-24 h-[380px] w-[380px] opacity-60" fill="none" aria-hidden>
          {Array.from({ length: 10 }).map((_, i) => (<circle key={i} cx="300" cy="300" r={60 + i * 22} stroke="#C77D4F" strokeWidth="1" />))}
        </svg>
      </div>

      <div className="relative mx-auto max-w-[1600px] px-6 py-20 md:px-12 lg:px-20">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-3">
            <Link to="/" className="inline-block">
              <h2 className="font-display text-6xl font-semibold tracking-tight text-[#F5EBDD] md:text-7xl">
                Surgi<span className="text-[#C77D4F]">Pro</span>
              </h2>
            </Link>
            <p className="mt-6 max-w-[260px] text-sm leading-7 text-[#C5B5A5]">
              {t('footer', 'tagline', 'Professional surgical instruments crafted from premium stainless steel. Precision-ground, rigorously tested, trusted worldwide.')}
            </p>
            <Link to="/about" className="group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-6 py-3 text-sm font-medium text-[#D99060] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white">
              Explore Our Story
              <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="lg:col-span-2">
              <h3 className="mb-5 text-[11px] font-semibold tracking-[0.22em] text-[#C77D4F]">{col.title}</h3>
              <div className="mb-7 h-px w-8 bg-[#C77D4F]/50" />
              <ul className="space-y-4">
                {col.links.map((link) => (
                  <li key={link.label}><Link to={link.to} className="text-sm text-[#D4C7B9] transition-colors duration-300 hover:text-[#C77D4F]">{link.label}</Link></li>
                ))}
              </ul>
            </nav>
          ))}

          <div className="lg:col-span-3">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.045] p-7 md:p-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#C77D4F]"><Mail size={20} className="text-white" /></div>
              <h3 className="font-display text-2xl font-medium text-[#F5EBDD]">Stay in the loop</h3>
              <p className="mt-2 text-sm leading-6 text-[#C5B5A5]">Get updates on new products, special offers and more.</p>

              <AnimatePresence mode="wait">
                {subState === 'done' ? (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, ease: EASE_OUT }} className="mt-6 flex items-center gap-3 rounded-2xl border border-[#C77D4F]/30 bg-[#C77D4F]/10 px-4 py-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#C77D4F]"><Check size={14} className="text-white" /></span>
                    <p className="text-sm text-[#D4C7B9]">You're on the list — welcome!</p>
                  </motion.div>
                ) : (
                  <motion.form key="form" initial={false} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={handleSubscribe} noValidate className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="footer-email" className="sr-only">Email address</label>
                    <input id="footer-email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setSubState('idle'); }} placeholder="Your email address" className="min-w-0 flex-1 rounded-full border border-white/20 bg-transparent px-5 py-3.5 text-sm text-white outline-none placeholder:text-[#A99788] transition focus:border-[#C77D4F] focus:ring-2 focus:ring-[#C77D4F]/20" />
                    <button type="submit" disabled={subState === 'busy'} className="flex shrink-0 items-center justify-center rounded-full bg-[#C77D4F] px-6 py-3.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#D99060] disabled:opacity-60">
                      {subState === 'busy' ? <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : 'Subscribe'}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
              {subState === 'error' && (<p className="mt-2 text-xs text-[#C77D4F]" role="alert">Please enter a valid email address.</p>)}
            </div>
          </div>
        </div>

        <div className="my-12 border-t border-white/[0.12]" />

        <div className="flex flex-col items-center justify-between gap-8 md:flex-row">
          <p className="text-xs text-[#A99788]">&copy; {new Date().getFullYear()} SurgiPro. All rights reserved.</p>
          <div className="flex items-center gap-3">
            {SOCIALS.map(({ icon, label }) => (
              <a key={label} href="#" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-[#D4C7B9] transition-all duration-300 hover:border-[#C77D4F] hover:bg-[#C77D4F] hover:text-white">{icon(17)}</a>
            ))}
          </div>
          <div className="flex flex-wrap justify-center gap-6 text-xs text-[#D4C7B9]">
            <Link to="/privacy-policy" className="transition-colors hover:text-[#C77D4F]">Privacy Policy</Link>
            <Link to="/terms" className="transition-colors hover:text-[#C77D4F]">Terms of Service</Link>
            <Link to="/contact" className="transition-colors hover:text-[#C77D4F]">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
