import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import Reveal from '../Reveal';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/contexts/ToastContext';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');
  const { toast } = useToast();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('error');
      return;
    }
    const { error } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email }, { onConflict: 'email' });
    if (error) {
      setState('error');
      return;
    }
    setState('done');
    toast('You are on the list — welcome to The Grain.');
  };

  return (
    <section className="bg-walnut py-20 text-ivory lg:py-28">
      <div className="container-editorial grid items-center gap-10 lg:grid-cols-2">
        <Reveal>
          <p className="eyebrow text-copper-light">The Grain — Our Letter</p>
          <h2 className="mt-3 font-display text-4xl font-medium sm:text-5xl">
            Slow stories, twice a month.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/65">
            Workshop notes, new releases before they launch, and 10% off your first order.
            No noise, unsubscribe anytime.
          </p>
        </Reveal>
        <Reveal delay={150}>
          {state === 'done' ? (
            <div className="flex items-center gap-4 rounded-xl2 border border-copper/40 bg-forest-dark p-6 anim-scale-in">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-copper">
                <Check className="h-5 w-5 text-white" />
              </span>
              <div>
                <p className="font-display text-xl">Welcome to The Grain.</p>
                <p className="text-sm text-ivory/60">Your first letter arrives soon — with your 10% code.</p>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row" noValidate>
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setState('idle'); }}
                placeholder="your@email.com"
                className="w-full rounded-full border border-ivory/25 bg-forest-dark px-6 py-3.5 text-sm text-ivory placeholder:text-ivory/40 focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/30"
              />
              <button type="submit" className="btn shrink-0 bg-copper text-white hover:bg-copper-dark">
                Subscribe <ArrowRight className="h-4 w-4" />
              </button>
              {state === 'error' && (
                <p className="text-xs text-copper-light" role="alert">Please enter a valid email address.</p>
              )}
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
