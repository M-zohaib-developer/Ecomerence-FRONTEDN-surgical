import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Loader, MapPin, Mail, Phone } from 'lucide-react';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';
import { api } from '@/lib/api';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Contact() {
  const { t } = useContent('contact');
  const [sent, setSent]   = useState(false);
  const [busy, setBusy]   = useState(false);
  const [error, setError] = useState<string | null>(null);
  const heroRef           = useRef<HTMLElement>(null);
  const bodyRef           = useRef<HTMLElement>(null);
  const reduced           = useReducedMotion();

  const INFO = [
    { Icon: MapPin, label: 'Office', value: t('info', 'address', 'Industrial Area, Sialkot 51310, Pakistan') },
    { Icon: Mail,   label: 'Email',  value: t('info', 'email', 'info@surgipro.com') },
    { Icon: Phone,  label: 'Phone',  value: t('info', 'phone', '+92 52 123 4567') },
  ];

  useEffect(() => {
    const hero = heroRef.current;
    const body = bodyRef.current;
    if (!hero || !body) return;
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        hero.querySelectorAll('.hero-line'),
        { opacity: 0, y: 36 },
        { opacity: 1, y: 0, duration: 0.85, stagger: 0.12, ease: 'power3.out' }
      );
      gsap.fromTo(
        body.querySelectorAll('.body-item'),
        { opacity: 0, y: 32 },
        {
          opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
          scrollTrigger: { trigger: body, start: 'top 85%' },
        }
      );
    });

    return () => ctx.revert();
  }, [reduced]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const fd = new FormData(e.currentTarget);
    try {
      await api.post('/contact', {
        name:    fd.get('name'),
        email:   fd.get('email'),
        subject: fd.get('subject'),
        message: fd.get('message'),
      });
      setSent(true);
    } catch {
      setError('We could not send your message. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Hero */}
      <section
        ref={heroRef}
        className="relative flex min-h-[380px] items-center overflow-hidden bg-[#1C0E07] md:min-h-[420px]"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${t('hero', 'image', 'https://images.unsplash.com/photo-1584515933487-779824d29309?w=1600&auto=format&fit=crop&q=80')}')` }}
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #1C0E07 0%, rgba(28,14,7,0.92) 38%, rgba(28,14,7,0.55) 62%, rgba(28,14,7,0.0) 100%)' }} />
        <div className="relative z-10 px-6 py-20 md:px-12 lg:px-20">
          <div className="max-w-xl">
            <div className="hero-line mb-5 flex items-center gap-5">
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-[#D58A5B]">{t('hero', 'eyebrow', 'Contact')}</span>
              <span className="h-px w-20 bg-[#A76B46]/60" />
            </div>
            <h1 className="hero-line font-display text-6xl font-medium leading-none text-[#F8F1E7] md:text-7xl lg:text-8xl" dangerouslySetInnerHTML={{ __html: t('hero', 'title', 'Let\'s talk<br class="hidden sm:block" /> precision.') }} />
            <p className="hero-line mt-5 max-w-sm text-sm leading-7 text-[#D7C8B8] md:text-base">
              {t('hero', 'subtitle', 'Questions about an instrument, a bulk order, or custom manufacturing? A product specialist — not a bot — answers within one working day.')}
            </p>
            <a
              href="#contact-form"
              className="hero-line group mt-8 inline-flex items-center gap-3 rounded-full border border-[#C77D4F] px-7 py-3 text-sm font-medium text-[#E59A65] transition-all duration-300 hover:bg-[#C77D4F] hover:text-white"
            >
              {t('hero', 'cta', 'Get in Touch')}
              <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6"/></svg>
            </a>
          </div>
        </div>
      </section>

      {/* Body */}
      <section id="contact-form" ref={bodyRef} className="container-editorial grid gap-12 py-16 lg:grid-cols-[1fr_380px] lg:py-20">

        {/* Form */}
        <div className="body-item">
          <AnimatePresence mode="wait">
            {sent ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: EASE_OUT }}
                className="card-surface flex items-start gap-5 p-8"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest">
                  <CheckCircle2 className="h-6 w-6 text-ivory" />
                </span>
                <div>
                  <p className="font-display text-2xl text-walnut">Message received.</p>
                  <p className="mt-2 text-sm text-charcoal/60">
                    We'll reply to you within one working day.
                  </p>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={reduced ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: EASE_OUT }}
                onSubmit={submit}
                className="card-surface space-y-5 p-8"
                noValidate
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="ct-name" className="mb-1.5 block text-sm text-charcoal/70">Name</label>
                    <input id="ct-name" name="name" required className="input-field" autoComplete="name" />
                  </div>
                  <div>
                    <label htmlFor="ct-email" className="mb-1.5 block text-sm text-charcoal/70">Email</label>
                    <input id="ct-email" name="email" type="email" required className="input-field" autoComplete="email" />
                  </div>
                </div>
                <div>
                  <label htmlFor="ct-subject" className="mb-1.5 block text-sm text-charcoal/70">Subject</label>
                  <select id="ct-subject" name="subject" className="input-field">
                    <option>General question</option>
                    <option>Bulk order</option>
                    <option>Custom manufacturing</option>
                    <option>Distributorship inquiry</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ct-msg" className="mb-1.5 block text-sm text-charcoal/70">Message</label>
                  <textarea id="ct-msg" name="message" required rows={6} className="input-field resize-none" />
                </div>
                {error && (
                  <p className="text-sm text-copper-dark" role="alert">{error}</p>
                )}
                <button type="submit" disabled={busy} className="btn-primary">
                  {busy
                    ? <Loader className="h-4 w-4 animate-spin" />
                    : 'Send Message'
                  }
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Info cards */}
        <div className="body-item space-y-4">
          {INFO.map(({ Icon, label, value }) => (
            <div key={label} className="card-surface flex items-start gap-4 p-6">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream">
                <Icon className="h-5 w-5 text-copper" />
              </span>
              <div>
                <p className="eyebrow text-copper">{label}</p>
                <p className="mt-1.5 text-sm text-charcoal/75">{value}</p>
              </div>
            </div>
          ))}

          {/* Map placeholder */}
          <div className="overflow-hidden rounded-xl2 bg-cream aspect-[4/3] relative">
            <img
              src={t('info', 'mapImage', 'https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=900&auto=format&fit=crop&q=80')}
              alt="Facility location"
              loading="lazy"
              className="h-full w-full object-cover opacity-80"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white/90 backdrop-blur rounded-full px-5 py-2.5 text-sm font-medium text-walnut shadow-soft">
                {t('info', 'mapLabel', 'Sialkot, Pakistan')}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
