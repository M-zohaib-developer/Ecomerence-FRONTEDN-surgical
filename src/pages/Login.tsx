import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Reveal from '@/components/Reveal';

export default function Login() {
  const { signIn, signUp, session, signOut } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = mode === 'signin' ? await signIn(email, password) : await signUp(email, password);
    setBusy(false);
    if (err) setError(err);
    else navigate('/account');
  };

  return (
    <section className="container-editorial flex justify-center py-16 lg:py-24">
      <Reveal className="w-full max-w-md">
        <div className="card-surface p-8 sm:p-10">
          {session ? (
            <div className="text-center">
              <p className="eyebrow text-copper">Welcome back</p>
              <h1 className="mt-3 font-display text-3xl text-walnut">{session.user.email}</h1>
              <div className="mt-8 flex flex-col gap-3">
                <Link to="/account" className="btn-primary w-full">My Account</Link>
                <button onClick={() => signOut()} className="btn-outline w-full">
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="eyebrow text-copper">{mode === 'signin' ? 'Welcome Back' : 'Join the House'}</p>
              <h1 className="mt-3 font-display text-3xl text-walnut">
                {mode === 'signin' ? 'Sign in' : 'Create an account'}
              </h1>
              <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
                <div>
                  <label htmlFor="auth-email" className="mb-1.5 block text-sm text-charcoal/70">Email</label>
                  <input id="auth-email" type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
                </div>
                <div>
                  <label htmlFor="auth-pass" className="mb-1.5 block text-sm text-charcoal/70">Password</label>
                  <input id="auth-pass" type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} minLength={6} required />
                </div>
                {error && <p role="alert" className="text-sm text-copper-dark">{error}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full">
                  {busy ? <Loader className="h-4 w-4 animate-spin" /> : mode === 'signin' ? 'Sign In' : 'Create Account'}
                </button>
              </form>
              <p className="mt-5 text-center text-sm text-charcoal/55">
                {mode === 'signin' ? "New to Pingint3? " : 'Already with us? '}
                <button onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(null); }} className="font-medium text-copper underline underline-offset-4">
                  {mode === 'signin' ? 'Create an account' : 'Sign in'}
                </button>
              </p>
            </>
          )}
        </div>
      </Reveal>
    </section>
  );
}
