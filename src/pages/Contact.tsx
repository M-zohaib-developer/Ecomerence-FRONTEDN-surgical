import { useState } from 'react';
import { CheckCircle2, Loader, MapPin, Mail, Phone } from 'lucide-react';
import Reveal from '@/components/Reveal';

export default function Contact() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setSent(true);
    }, 700);
  };

  return (
    <>
      <section className="bg-cream py-16 lg:py-24">
        <div className="container-editorial max-w-3xl">
          <Reveal>
            <p className="eyebrow text-copper">Contact</p>
            <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl lg:text-6xl">Let's talk wood.</h1>
            <p className="mt-5 max-w-xl leading-relaxed text-charcoal/65">
              Questions about a piece, a custom order, or a repair? Write to us — a person,
              not a bot, answers within one working day.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="container-editorial grid gap-12 py-16 lg:grid-cols-[1fr_400px] lg:py-20">
        <Reveal>
          {sent ? (
            <div className="card-surface flex items-start gap-4 p-8 anim-scale-in">
              <CheckCircle2 className="h-8 w-8 shrink-0 text-forest" />
              <div>
                <p className="font-display text-2xl text-walnut">Message received.</p>
                <p className="mt-2 text-sm text-charcoal/60">We'll reply to you within one working day.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="card-surface space-y-5 p-8" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ct-name" className="mb-1.5 block text-sm text-charcoal/70">Name</label>
                  <input id="ct-name" required className="input-field" autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="ct-email" className="mb-1.5 block text-sm text-charcoal/70">Email</label>
                  <input id="ct-email" type="email" required className="input-field" autoComplete="email" />
                </div>
              </div>
              <div>
                <label htmlFor="ct-subject" className="mb-1.5 block text-sm text-charcoal/70">Subject</label>
                <select id="ct-subject" className="input-field">
                  <option>General question</option>
                  <option>Custom order</option>
                  <option>Repair or care</option>
                  <option>Trade & interiors</option>
                </select>
              </div>
              <div>
                <label htmlFor="ct-msg" className="mb-1.5 block text-sm text-charcoal/70">Message</label>
                <textarea id="ct-msg" required rows={6} className="input-field resize-none" />
              </div>
              <button type="submit" disabled={busy} className="btn-primary">
                {busy ? <Loader className="h-4 w-4 animate-spin" /> : 'Send Message'}
              </button>
            </form>
          )}
        </Reveal>

        <Reveal delay={140}>
          <div className="space-y-4">
            {[
              { Icon: MapPin, label: 'Workshop', value: 'Trubarjeva 42, Ljubljana, Slovenia' },
              { Icon: Mail, label: 'Email', value: 'hello@pingint3.com' },
              { Icon: Phone, label: 'Phone', value: '+386 1 234 5678' },
            ].map(({ Icon, label, value }) => (
              <div key={label} className="card-surface flex items-start gap-4 p-6">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-cream">
                  <Icon className="h-5 w-5 text-walnut" />
                </span>
                <div>
                  <p className="eyebrow text-copper">{label}</p>
                  <p className="mt-1.5 text-sm text-charcoal/75">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>
    </>
  );
}
