import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, EyeOff, Loader, LogOut, Shield } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export default function Login() {
  const { signIn, signUp, user, signOut, email: userEmail } = useAuth();
  const { settings } = useStoreSettings();
  const navigate = useNavigate();
  const reduced  = useReducedMotion();
  const pageRef  = useRef<HTMLElement>(null);

  const [mode, setMode]                   = useState<'signin' | 'signup'>('signin');
  const [name, setName]                   = useState('');
  const [email, setEmail]                 = useState('');
  const [password, setPassword]           = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword]   = useState(false);
  const [showConfirm, setShowConfirm]     = useState(false);
  const [busy, setBusy]                   = useState(false);
  const [serverError, setServerError]     = useState<string | null>(null);
  const [fieldErrors, setFieldErrors]     = useState<FieldErrors>({});
  const [touched, setTouched]             = useState<Record<string, boolean>>({});

  useEffect(() => {
    const page = pageRef.current;
    if (!page || reduced) return;
    const ctx = gsap.context(() => {
      gsap.from(page.querySelectorAll('.auth-line'), {
        opacity: 0, y: 28, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      });
    }, page);
    return () => ctx.revert();
  }, [reduced]);

  const validateField = (field: string, value: string): string | undefined => {
    switch (field) {
      case 'name':
        if (mode === 'signup' && !value.trim()) return 'Name is required';
        return undefined;
      case 'email':
        if (!value.trim()) return 'Email is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Enter a valid email address';
        return undefined;
      case 'password':
        if (!value) return 'Password is required';
        if (value.length < 6) return 'At least 6 characters';
        return undefined;
      case 'confirmPassword':
        if (mode === 'signup' && value !== password) return 'Passwords do not match';
        return undefined;
      default: return undefined;
    }
  };

  const handleBlur = (field: string, value: string) => {
    setTouched((t) => ({ ...t, [field]: true }));
    setFieldErrors((e) => ({ ...e, [field]: validateField(field, value) }));
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    if (mode === 'signup') {
      errors.name = validateField('name', name);
      errors.confirmPassword = validateField('confirmPassword', confirmPassword);
    }
    errors.email = validateField('email', email);
    errors.password = validateField('password', password);

    const hasErrors = Object.values(errors).some(Boolean);
    if (hasErrors) {
      setFieldErrors(errors);
      setTouched({ name: true, email: true, password: true, confirmPassword: true });
    }
    return !hasErrors;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setServerError(null);
    const err = mode === 'signin'
      ? await signIn(email, password)
      : await signUp(name, email, password);
    setBusy(false);
    if (err) setServerError(err);
    else navigate('/account');
  };

  const switchMode = () => {
    setMode((m) => m === 'signin' ? 'signup' : 'signin');
    setServerError(null);
    setFieldErrors({});
    setTouched({});
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirm(false);
  };

  const passwordStrength = (pw: string): { label: string; color: string; width: string } => {
    if (pw.length === 0) return { label: '', color: '', width: '0%' };
    if (pw.length < 6) return { label: 'Too short', color: 'bg-sale', width: '20%' };
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (score <= 1) return { label: 'Weak', color: 'bg-warning', width: '40%' };
    if (score <= 2) return { label: 'Fair', color: 'bg-warning', width: '60%' };
    if (score <= 3) return { label: 'Good', color: 'bg-success', width: '80%' };
    return { label: 'Strong', color: 'bg-success', width: '100%' };
  };

  const strength = mode === 'signup' ? passwordStrength(password) : null;

  return (
    <section ref={pageRef} className="relative min-h-screen overflow-hidden bg-bg">
      <div className="container-editorial flex min-h-[85vh] items-center py-16 lg:py-24">
        <div className="mx-auto grid w-full max-w-5xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20">

          {/* Left — Branding */}
          <div className="auth-line hidden lg:block">
            <div className="flex items-center gap-3">
              <img
                src={(() => {
                  const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
                  return settings.storeLogo
                    ? (settings.storeLogo.startsWith('http') ? settings.storeLogo : `${API_HOST}${settings.storeLogo}`)
                    : '/logo-full.png';
                })()}
                alt={settings.storeName}
                className="h-10 w-auto max-w-[200px] object-contain"
              />
            </div>
            <h2 className="mt-8 font-display text-[40px] font-medium leading-[1.08] tracking-tightest text-ink xl:text-[48px]">
              {mode === 'signin'
                ? 'Precision instruments, one click away.'
                : 'Join thousands of surgeons worldwide.'}
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
              {mode === 'signin'
                ? 'Sign in to access your orders, wishlist, and exclusive instrument launches reserved for registered professionals.'
                : 'Create your account to place orders, save your favorite instruments, and receive exclusive offers for healthcare professionals.'}
            </p>
            <div className="mt-10 grid grid-cols-3 gap-6">
              {[
                { n: '40+', l: 'Countries' },
                { n: '1,200+', l: 'Instruments' },
                { n: 'ISO', l: '13485 Certified' },
              ].map((s) => (
                <div key={s.l}>
                  <p className="font-display text-2xl font-medium text-accent">{s.n}</p>
                  <p className="mt-1 text-xs text-muted">{s.l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form card */}
          <div className="auth-line w-full max-w-md mx-auto lg:mx-0">
            <div className="card-surface p-8 sm:p-10">
              {user ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <img
                    src={(() => {
                      const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
                      return settings.storeLogo
                        ? (settings.storeLogo.startsWith('http') ? settings.storeLogo : `${API_HOST}${settings.storeLogo}`)
                        : '/logo-full.png';
                    })()}
                    alt={settings.storeName}
                    className="mx-auto h-10 w-auto max-w-[180px] object-contain"
                  />
                  <p className="mt-5 font-display text-2xl text-ink">Welcome back</p>
                  <p className="mt-2 text-sm text-muted">{userEmail}</p>
                  <div className="mt-8 flex flex-col gap-3">
                    <Link to="/account" className="btn-primary w-full">My Account</Link>
                    <button onClick={() => signOut()} className="btn-outline w-full">
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                </motion.div>
              ) : (
                <>
                  {/* Mobile branding */}
                  <div className="mb-6 flex items-center gap-2 lg:hidden">
                    <img
                      src={(() => {
                        const API_HOST = (import.meta.env.VITE_API_URL || 'http://localhost:4000/api').replace('/api', '');
                        return settings.storeLogo
                          ? (settings.storeLogo.startsWith('http') ? settings.storeLogo : `${API_HOST}${settings.storeLogo}`)
                          : '/logo-full.png';
                      })()}
                      alt={settings.storeName}
                      className="h-8 w-auto max-w-[160px] object-contain"
                    />
                  </div>

                  <p className="eyebrow-plain text-accent">
                    {mode === 'signin' ? 'Welcome Back' : 'Get Started'}
                  </p>
                  <h1 className="mt-3 font-display text-3xl text-ink">
                    {mode === 'signin' ? 'Sign in to your account' : 'Create your account'}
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
                          <label htmlFor="auth-name" className="mb-1.5 block text-sm font-medium text-ink">
                            Full Name
                          </label>
                          <input
                            id="auth-name"
                            className={`input-field ${touched.name && fieldErrors.name ? 'border-sale ring-1 ring-sale/25' : ''}`}
                            value={name}
                            onChange={(e) => { setName(e.target.value); if (touched.name) setFieldErrors((p) => ({ ...p, name: validateField('name', e.target.value) })); }}
                            onBlur={() => handleBlur('name', name)}
                            placeholder="Dr. Jane Smith"
                            autoComplete="name"
                            required
                          />
                          {touched.name && fieldErrors.name && (
                            <p className="mt-1 text-xs text-sale">{fieldErrors.name}</p>
                          )}
                        </div>
                      )}

                      <div>
                        <label htmlFor="auth-email" className="mb-1.5 block text-sm font-medium text-ink">
                          Email Address
                        </label>
                        <input
                          id="auth-email"
                          type="email"
                          className={`input-field ${touched.email && fieldErrors.email ? 'border-sale ring-1 ring-sale/25' : ''}`}
                          value={email}
                          onChange={(e) => { setEmail(e.target.value); if (touched.email) setFieldErrors((p) => ({ ...p, email: validateField('email', e.target.value) })); }}
                          onBlur={() => handleBlur('email', email)}
                          placeholder="you@hospital.com"
                          autoComplete="email"
                          required
                        />
                        {touched.email && fieldErrors.email && (
                          <p className="mt-1 text-xs text-sale">{fieldErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="auth-pass" className="mb-1.5 block text-sm font-medium text-ink">
                          Password
                        </label>
                        <div className="relative">
                          <input
                            id="auth-pass"
                            type={showPassword ? 'text' : 'password'}
                            className={`input-field pr-11 ${touched.password && fieldErrors.password ? 'border-sale ring-1 ring-sale/25' : ''}`}
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); if (touched.password) setFieldErrors((p) => ({ ...p, password: validateField('password', e.target.value) })); }}
                            onBlur={() => handleBlur('password', password)}
                            placeholder="Min. 6 characters"
                            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                            minLength={6}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink transition-colors"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                          >
                            {showPassword ? <EyeOff className="h-4.5 w-4.5 h-[18px] w-[18px]" /> : <Eye className="h-4.5 w-4.5 h-[18px] w-[18px]" />}
                          </button>
                        </div>
                        {touched.password && fieldErrors.password && (
                          <p className="mt-1 text-xs text-sale">{fieldErrors.password}</p>
                        )}
                        {mode === 'signup' && password.length > 0 && strength && (
                          <div className="mt-2">
                            <div className="h-1 w-full overflow-hidden rounded-full bg-surface-alt">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${strength.color}`}
                                style={{ width: strength.width }}
                              />
                            </div>
                            <p className="mt-1 text-xs text-muted">{strength.label}</p>
                          </div>
                        )}
                      </div>

                      {mode === 'signup' && (
                        <div>
                          <label htmlFor="auth-confirm" className="mb-1.5 block text-sm font-medium text-ink">
                            Confirm Password
                          </label>
                          <div className="relative">
                            <input
                              id="auth-confirm"
                              type={showConfirm ? 'text' : 'password'}
                              className={`input-field pr-11 ${touched.confirmPassword && fieldErrors.confirmPassword ? 'border-sale ring-1 ring-sale/25' : ''}`}
                              value={confirmPassword}
                              onChange={(e) => { setConfirmPassword(e.target.value); if (touched.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: validateField('confirmPassword', e.target.value) })); }}
                              onBlur={() => handleBlur('confirmPassword', confirmPassword)}
                              placeholder="Re-enter password"
                              autoComplete="new-password"
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirm(!showConfirm)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink transition-colors"
                              aria-label={showConfirm ? 'Hide password' : 'Show password'}
                            >
                              {showConfirm ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                            </button>
                          </div>
                          {touched.confirmPassword && fieldErrors.confirmPassword && (
                            <p className="mt-1 text-xs text-sale">{fieldErrors.confirmPassword}</p>
                          )}
                        </div>
                      )}

                      {serverError && (
                        <motion.div
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          role="alert"
                          className="rounded-lg border border-sale/30 bg-sale/5 px-4 py-3 text-sm text-sale"
                        >
                          {serverError}
                        </motion.div>
                      )}

                      <button type="submit" disabled={busy} className="btn-primary w-full !mt-6">
                        {busy
                          ? <Loader className="h-4 w-4 animate-spin" />
                          : mode === 'signin' ? 'Sign In' : 'Create Account'
                        }
                      </button>
                    </motion.form>
                  </AnimatePresence>

                  <p className="mt-6 text-center text-sm text-muted">
                    {mode === 'signin' ? `New to ${settings.storeName}? ` : 'Already have an account? '}
                    <button
                      onClick={switchMode}
                      className="font-medium text-accent underline underline-offset-4 hover:text-accent-hover transition-colors"
                    >
                      {mode === 'signin' ? 'Create an account' : 'Sign in'}
                    </button>
                  </p>
                </>
              )}
            </div>

            <p className="mt-5 text-center text-xs text-muted">
              By continuing, you agree to {settings.storeName}'s Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
