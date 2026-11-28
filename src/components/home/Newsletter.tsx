import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Newsletter() {
  const { t } = useContent('home');
  const [email, setEmail]   = useState('');
  const [state, setState]   = useState<'idle' | 'done' | 'error'>('idle');
  const [busy, setBusy]     = useState(false);
  const { toast }           = useToast();
  const reduced             = useReducedMotion();
  const sectionRef          = useRef<HTMLElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setState('error'); return; }
    setBusy(true);
    try {
      await api.post('/newsletter', { email });
      setState('done');
      toast('You are on the list — welcome!');
    } catch {
      setState('error');
    }
    setBusy(false);
  };

  return (
    <section ref={sectionRef} className="bg-walnut py-20 text-ivory lg:py-28">
      <div className="container-editorial grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow text-copper-light">{t('newsletter', 'eyebrow', 'The Scalpel Edge — Our Newsletter')}</p>
          <h2 className="mt-3 font-display text-4xl font-medium sm:text-5xl">
            {t('newsletter', 'title', 'Stay sharp. Stay informed.')}
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/65">
            {t('newsletter', 'subtitle', 'New instrument launches, surgical technique insights, and exclusive offers for healthcare professionals. Unsubscribe anytime.')}
          </p>
        </div>

        <div>
          <AnimatePresence mode="wait">
            {state === 'done' ? (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: EASE_OUT }} className="flex items-center gap-4 rounded-xl2 border border-copper/40 bg-forest-dark p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-copper"><Check className="h-5 w-5 text-white" /></span>
                <div>
                  <p className="font-display text-xl">Welcome!</p>
                  <p className="text-sm text-ivory/60">Your first letter arrives soon — with your 10% code.</p>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" initial={reduced ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4, ease: EASE_OUT }} onSubmit={submit} className="flex flex-col gap-3 sm:flex-row" noValidate>
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input id="newsletter-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState('idle'); }} placeholder="your@email.com" className="w-full rounded-full border border-ivory/25 bg-forest-dark px-6 py-3.5 text-sm text-ivory placeholder:text-ivory/40 focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/30 transition" />
                <button type="submit" disabled={busy} className="btn shrink-0 bg-copper text-white hover:bg-copper-dark disabled:opacity-60">
                  {busy ? <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> : (<>Subscribe <ArrowRight className="h-4 w-4" /></>)}
                </button>
                {state === 'error' && (<p className="w-full text-xs text-copper-light sm:col-span-2" role="alert">Please enter a valid email address.</p>)}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
