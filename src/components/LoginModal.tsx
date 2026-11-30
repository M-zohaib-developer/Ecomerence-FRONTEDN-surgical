import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, Mail, User, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  message?: string;
}

export default function LoginModal({ open, onClose, onSuccess, message }: Props) {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setError('');
    setName('');
    setEmail('');
    setPassword('');
  };

  const handleClose = () => {
    reset();
    setMode('login');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    let err: string | null;
    if (mode === 'login') {
      err = await signIn(email, password);
    } else {
      if (!name.trim()) { setError('Name is required'); setLoading(false); return; }
      err = await signUp(name, email, password);
    }

    setLoading(false);
    if (err) {
      setError(err);
    } else {
      reset();
      onSuccess();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md bg-surface rounded-2xl shadow-dramatic border border-line overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4">
              <div>
                <h2 className="font-display text-[22px] font-medium text-ink">
                  {mode === 'login' ? 'Sign In' : 'Create Account'}
                </h2>
                {message && (
                  <p className="mt-1 text-[13px] text-muted">{message}</p>
                )}
              </div>
              <button
                onClick={handleClose}
                className="grid h-9 w-9 place-items-center rounded-full hover:bg-surface-alt text-muted transition"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-4">
              {error && (
                <div className="rounded-lg bg-[rgb(var(--rgb-sale))]/10 px-4 py-2.5 text-[13px] text-[rgb(var(--rgb-sale))] font-medium">
                  {error}
                </div>
              )}

              {mode === 'register' && (
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-line bg-surface-alt pl-10 pr-4 py-3 text-[14px] text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition"
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  required
                  className="w-full rounded-xl border border-line bg-surface-alt pl-10 pr-4 py-3 text-[14px] text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-line bg-surface-alt pl-10 pr-4 py-3 text-[14px] text-ink placeholder:text-subtle focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent transition"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-accent py-3 text-[14px] font-semibold text-on-accent transition hover:bg-accent-hover disabled:opacity-60"
              >
                {loading
                  ? (mode === 'login' ? 'Signing in…' : 'Creating account…')
                  : (mode === 'login' ? 'Sign In' : 'Create Account')
                }
              </button>

              <div className="text-center text-[13px] text-muted">
                {mode === 'login' ? (
                  <>
                    Don't have an account?{' '}
                    <button type="button" onClick={() => { setMode('register'); setError(''); }} className="font-medium text-accent hover:underline">
                      Sign up
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button type="button" onClick={() => { setMode('login'); setError(''); }} className="font-medium text-accent hover:underline">
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
