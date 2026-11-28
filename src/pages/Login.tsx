import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Login() {
  const { signIn, signUp, user, signOut, email: userEmail } = useAuth();
  const navigate  = useNavigate();
  const reduced   = useReducedMotion();
  const cardRef   = useRef<HTMLDivElement>(null);

  const [mode, setMode]         = useState<'signin' | 'signup'>('signin');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy]         = useState(false);
  const [error, setError]       = useState<string | null>(null);

  /* Card entrance */
  useEffect(() => {
    const card = cardRef.current;
    if (!card || reduced) return;
    gsap.fromTo(
      card,
      { opacity: 0, y: 32 },
      { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }
    );
  }, [reduced]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(name, email, password);
    setBusy(false);
    if (err) setError(err);
    else navigate('/account');
  };

  return (
    <section className="container-editorial flex min-h-[70vh] items-center justify-center py-16 lg:py-24">
      <div ref={cardRef} className="w-full max-w-md">
        <div className="card-surface p-8 sm:p-10">
          {user ? (
            /* Already signed in */
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <p className="eyebrow text-copper">Welcome back</p>
              <h1 className="mt-3 font-display text-3xl text-walnut">
                {userEmail}
              </h1>
              <div className="mt-8 flex flex-col gap-3">
                <Link to="/account" className="btn-primary w-full">My Account</Link>
                <button onClick={() => signOut()} className="btn-outline w-full">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              <p className="eyebrow text-copper">
                {mode === 'signin' ? 'Welcome Back' : 'Join the House'}
              </p>
              <h1 className="mt-3 font-display text-3xl text-walnut">
                {mode === 'signin' ? 'Sign in' : 'Create an account'}
              </h1>

              <AnimatePresence mode="wait">
                <motion.form
                  key={mode}
                  initial={reduced ? false : { opacity: 0, x: mode === 'signin' ? -16 : 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT }}
                  onSubmit={submit}
                  className="mt-7 space-y-4"
                  noValidate
                >
                  {mode === 'signup' && (
                    <div>
                      <label htmlFor="auth-name" className="mb-1.5 block text-sm text-charcoal/70">
                        Name
                      </label>
                      <input
                        id="auth-name"
                        className="input-field"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        required
                      />
                    </div>
                  )}
                  <div>
                    <label htmlFor="auth-email" className="mb-1.5 block text-sm text-charcoal/70">
                      Email
                    </label>
                    <input
                      id="auth-email"
                      type="email"
                      className="input-field"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="auth-pass" className="mb-1.5 block text-sm text-charcoal/70">
                      Password
                    </label>
                    <input
                      id="auth-pass"
                      type="password"
                      className="input-field"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                      minLength={6}
                      required
                    />
                  </div>

                  {error && (
                    <motion.p
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="alert"
                      className="text-sm text-copper-dark"
                    >
                      {error}
                    </motion.p>
                  )}

                  <button type="submit" disabled={busy} className="btn-primary w-full">
                    {busy
                      ? <Loader className="h-4 w-4 animate-spin" />
                      : mode === 'signin' ? 'Sign In' : 'Create Account'
                    }
                  </button>
                </motion.form>
              </AnimatePresence>

              <p className="mt-5 text-center text-sm text-charcoal/55">
                {mode === 'signin' ? 'New to SurgiPro? ' : 'Already with us? '}
                <button
                  onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); }}
                  className="font-medium text-copper underline underline-offset-4 hover:text-copper-dark transition-colors"
                >
                  {mode === 'signin' ? 'Create an account' : 'Sign in'}
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
