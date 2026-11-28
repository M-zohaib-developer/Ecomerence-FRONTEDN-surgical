import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Mail } from 'lucide-react';
import { api } from '@/lib/api';
import { useToast } from '@/contexts/ToastContext';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

/**
 * Newsletter — premium split banner (copy left, form right).
 * Primary navy bg with accent-teal radial glow + CMS-driven copy.
 */
export default function Newsletter() {
  const { t } = useContent('home');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const [busy, setBusy]   = useState(false);
  const { toast }         = useToast();
  const reduced           = useReducedMotion();
  const sectionRef        = useRef<HTMLElement>(null);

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
    <section ref={sectionRef} className="container-editorial py-14 lg:py-20">
      <div
        className="relative overflow-hidden rounded-xl2 px-6 py-16 sm:px-10 lg:px-16 lg:py-20"
        style={{ background: 'rgb(var(--rgb-primary))' }}
      >
        {/* Accent glows */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(900px 400px at 15% 110%, rgb(var(--rgb-accent) / 0.22), transparent 55%), ' +
              'radial-gradient(700px 400px at 90% -20%, rgb(var(--rgb-primary-hover) / 0.35), transparent 55%)',
          }}
        />

        <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 font-mono text-[10.5px] uppercase tracking-widest2 text-accent">
              <Mail className="h-3 w-3" />
              {t('newsletter', 'eyebrow', 'The Scalpel Edge — Monthly')}
            </div>
            <h2 className="mt-5 font-display text-[36px] sm:text-[44px] lg:text-[52px] font-medium text-white tracking-tightest leading-[1.05]">
              {t('newsletter', 'title', 'Stay sharp. Stay informed.')}
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/70">
              {t('newsletter', 'subtitle',
                'New instrument launches, surgical technique insights, and exclusive offers for healthcare professionals. Unsubscribe anytime.')}
            </p>
          </div>

          <div>
            <AnimatePresence mode="wait">
              {state === 'done' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: EASE_OUT }}
                  className="flex items-center gap-4 rounded-xl2 border border-accent/40 bg-accent/10 p-6 backdrop-blur-sm"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                    <Check className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-display text-xl text-white">You're on the list.</p>
                    <p className="text-[13px] text-white/60">Welcome. Your first edition arrives soon.</p>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={reduced ? false : { opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4, ease: EASE_OUT }}
                  onSubmit={submit}
                  noValidate
                >
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                    <input
                      id="newsletter-email"
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setState('idle'); }}
                      placeholder="your@hospital.com"
                      className="w-full rounded-full border border-white/20 bg-white/[0.06] px-6 py-3.5 text-[14px] text-white placeholder:text-white/40 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 transition"
                    />
                    <button
                      type="submit"
                      disabled={busy}
                      className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-accent px-7 py-3.5 text-[14px] font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
                    >
                      {busy ? (
                        <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-on-accent animate-spin" />
                      ) : (
                        <>
                          Subscribe
                          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                        </>
                      )}
                    </button>
                  </div>
                  {state === 'error' && (
                    <p className="mt-3 text-[12px] text-[rgb(var(--rgb-sale))]" role="alert">
                      Please enter a valid email address.
                    </p>
                  )}
                  <p className="mt-4 text-[11.5px] text-white/50">
                    No spam. Just signal. Unsubscribe anytime.
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
