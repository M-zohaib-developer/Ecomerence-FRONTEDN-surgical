import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, LogOut, Package, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function Account() {
  const { user, signOut, email } = useAuth();
  const pageRef  = useRef<HTMLElement>(null);
  const reduced  = useReducedMotion();

  useEffect(() => {
    const page = pageRef.current;
    if (!page || reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        page.querySelectorAll('.page-line'),
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }
      );
    }, page);
    return () => ctx.revert();
  }, [reduced, user]);

  return (
    <section ref={pageRef} className="container-editorial py-14 lg:py-20">
      <p className="page-line eyebrow text-copper">Customer Area</p>
      <h1 className="page-line mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">
        My Account
      </h1>

      {!user ? (
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className="page-line mt-10 card-surface max-w-lg p-10 text-center"
        >
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream">
            <User className="h-7 w-7 text-walnut/50" />
          </span>
          <p className="mt-5 font-display text-2xl text-walnut">
            You're browsing as a guest
          </p>
          <p className="mt-2 text-sm text-charcoal/55 max-w-xs mx-auto">
            Your cart and wishlist are saved on this device. Sign in to sync them across sessions.
          </p>
          <Link to="/login" className="btn-primary mt-6">Sign In / Register</Link>
        </motion.div>
      ) : (
        <div className="page-line mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          {[
            { to: '/orders',  icon: Package, label: 'Order History', note: 'Track past orders' },
            { to: '/wishlist', icon: Heart,  label: 'Wishlist',      note: 'Your saved pieces' },
          ].map(({ to, icon: Icon, label, note }, i) => (
            <motion.div
              key={to}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: EASE_OUT }}
            >
              <Link
                to={to}
                className="card-surface group block p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lifted"
              >
                <Icon className="h-6 w-6 text-copper" />
                <p className="mt-4 font-display text-xl text-walnut group-hover:text-copper transition-colors">
                  {label}
                </p>
                <p className="mt-1 text-xs text-charcoal/50">{note}</p>
              </Link>
            </motion.div>
          ))}

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: EASE_OUT }}
            className="card-surface p-6"
          >
            <LogOut className="h-6 w-6 text-copper" />
            <p className="mt-4 font-display text-xl text-walnut truncate">{email}</p>
            <button
              onClick={() => signOut()}
              className="mt-1 text-xs text-copper underline underline-offset-4 hover:text-copper-dark transition-colors"
            >
              Sign out
            </button>
          </motion.div>
        </div>
      )}
    </section>
  );
}
