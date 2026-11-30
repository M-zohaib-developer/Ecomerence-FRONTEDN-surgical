import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, Check, Facebook, Instagram, Linkedin, Mail, MapPin,
  Phone, ShieldCheck, Youtube,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { useContent } from '@/lib/useContent';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';

/* ── Nav structure (component-level — stable nav, not editable copy) ── */
const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'All Instruments',   to: '/shop' },
      { label: 'Scissors & Shears', to: '/shop?category=Scissors+%26+Shears' },
      { label: 'Forceps & Clamps',  to: '/shop?category=Forceps+%26+Clamps' },
      { label: 'Retractors',        to: '/shop?category=Retractors' },
      { label: 'Needle Holders',    to: '/shop?category=Needle+Holders' },
      { label: 'Collections',       to: '/collections' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About SurgiPro',   to: '/about' },
      { label: 'Our Craftsmanship', to: '/craftsmanship' },
      { label: 'Certifications',   to: '/craftsmanship' },
      { label: 'Contact',          to: '/contact' },
      { label: 'FAQ',              to: '/faq' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'My Account',       to: '/account' },
      { label: 'Order History',    to: '/orders' },
      { label: 'Wishlist',         to: '/wishlist' },
      { label: 'Shipping & Returns', to: '/faq' },
      { label: 'Sign In',          to: '/login' },
    ],
  },
] as const;

const SOCIALS = [
  { icon: Instagram, label: 'Instagram', key: 'instagram' },
  { icon: Facebook,  label: 'Facebook',  key: 'facebook' },
  { icon: Linkedin,  label: 'LinkedIn',  key: 'linkedin' },
  { icon: Youtube,   label: 'YouTube',   key: 'youtube' },
] as const;

const CERTS = ['ISO 13485', 'CE Marked', 'FDA Registered', 'GMP Compliant'] as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

/* ═════════════════════════════════════════════════════════════════ */
export default function Footer() {
  const { t }                   = useContent('global');
  const { settings }            = useStoreSettings();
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
    <footer
      className="relative overflow-hidden"
      style={{ background: 'rgb(var(--rgb-footer))', color: 'rgb(255 255 255 / 0.7)' }}
    >
      {/* Subtle accent glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 400px at 20% 100%, rgb(var(--rgb-accent) / 0.08), transparent 55%), ' +
            'radial-gradient(900px 400px at 85% 0%, rgb(var(--rgb-primary-hover) / 0.1), transparent 60%)',
        }}
      />

      <div className="relative container-editorial py-20">

        {/* ═══ MAIN GRID (brand / shop / company / support / newsletter) ═══ */}
        <div className="grid gap-12 lg:grid-cols-12">

          {/* ── Brand column ── */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              {(() => {
                const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
                const logoUrl = settings.storeLogo
                  ? (settings.storeLogo.startsWith('http') ? settings.storeLogo : `${API_HOST}${settings.storeLogo}`)
                  : '';
                const initials = settings.storeName.split(/\s+/).map((w: string) => w[0]).join('').slice(0, 2).toUpperCase() || 'SP';
                return logoUrl ? (
                  <img src={logoUrl} alt={settings.storeName} className="h-10 w-10 rounded-md object-contain" />
                ) : (
                  <span className="grid h-10 w-10 place-items-center rounded-md bg-accent text-on-accent font-semibold text-[16px]" aria-hidden>
                    {initials}
                  </span>
                );
              })()}
              <span className="font-display text-[28px] font-semibold tracking-tightest text-white leading-none">
                {settings.storeName}
              </span>
            </Link>

            <p className="mt-6 max-w-[380px] text-[14px] leading-7 text-white/60">
              {t('footer', 'tagline',
                'German-grade stainless steel surgical instruments, precision-forged and tested to ISO 13485. Trusted by surgeons in over 40 countries.')}
            </p>

            {/* Contact strip */}
            <ul className="mt-8 space-y-3 text-[13.5px]">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 mt-0.5 text-accent shrink-0" />
                <span className="text-white/70">{settings.storeAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-accent shrink-0" />
                <a href={`tel:${settings.storePhone.replace(/\s+/g, '')}`} className="text-white/70 hover:text-white transition-colors">
                  {settings.storePhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-accent shrink-0" />
                <a href={`mailto:${settings.storeEmail}`} className="text-white/70 hover:text-white transition-colors">
                  {settings.storeEmail}
                </a>
              </li>
            </ul>

            {/* Cert pills */}
            <div className="mt-8 flex flex-wrap gap-2">
              {CERTS.map((c) => (
                <span
                  key={c}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-white/75"
                >
                  <ShieldCheck className="h-3 w-3 text-accent" />
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* ── Nav columns ── */}
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="lg:col-span-2">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest2 text-accent mb-5">
                {col.title}
              </h3>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="inline-flex items-center gap-1.5 text-[13.5px] text-white/65 hover:text-white transition-colors duration-200"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* ── Newsletter ── */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest2 text-accent mb-5">
              Newsletter
            </h3>
            <p className="text-[13.5px] text-white/60 leading-6">
              {t('footer', 'newsletterText', 'Monthly updates — new instruments, technique guides, offers.')}
            </p>

            <AnimatePresence mode="wait">
              {subState === 'done' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  className="mt-5 flex items-center gap-3 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent">
                    <Check size={13} className="text-on-accent" />
                  </span>
                  <p className="text-[12.5px] text-white/80">You're on the list.</p>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onSubmit={handleSubscribe}
                  noValidate
                  className="mt-5 flex flex-col gap-2"
                >
                  <label htmlFor="footer-email" className="sr-only">Email address</label>
                  <input
                    id="footer-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setSubState('idle'); }}
                    placeholder="your@hospital.com"
                    className="w-full rounded-full border border-white/15 bg-white/[0.04] px-4 py-3 text-[13px] text-white outline-none placeholder:text-white/35 transition focus:border-accent focus:ring-2 focus:ring-accent/25"
                  />
                  <button
                    type="submit"
                    disabled={subState === 'busy'}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-3 text-[13px] font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
                  >
                    {subState === 'busy' ? (
                      <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-on-accent animate-spin" />
                    ) : (
                      <>
                        Subscribe
                        <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
            {subState === 'error' && (
              <p className="mt-2 text-[11.5px] text-[rgb(var(--rgb-sale))]" role="alert">
                Please enter a valid email address.
              </p>
            )}
          </div>
        </div>

        {/* ═══ BOTTOM BAR ═══ */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col-reverse gap-6 md:flex-row items-center justify-between">
          <p className="text-[12px] text-white/45">
            &copy; {new Date().getFullYear()} {settings.storeName}. {t('footer', 'copy', 'Precision crafted. Surgeon approved.')}
          </p>

          <div className="flex items-center gap-2">
            {SOCIALS.map(({ icon: Icon, label, key }) => {
              const settingsKey = `social${key.charAt(0).toUpperCase()}${key.slice(1)}` as keyof typeof settings;
              const url = (settings[settingsKey] as string) || t('socials', `${key}_url`, '#');
              if (!url || url === '#') return null;
              return (
                <a
                  key={label}
                  href={url}
                  aria-label={label}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-200 hover:border-accent hover:bg-accent hover:text-on-accent"
                >
                  <Icon size={15} />
                </a>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-[12px] text-white/50">
            <Link to="/shipping-policy" className="hover:text-white transition-colors">Shipping</Link>
            <Link to="/return-policy" className="hover:text-white transition-colors">Returns</Link>
            <Link to="/warranty" className="hover:text-white transition-colors">Warranty</Link>
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/faq" className="hover:text-white transition-colors">FAQ</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
