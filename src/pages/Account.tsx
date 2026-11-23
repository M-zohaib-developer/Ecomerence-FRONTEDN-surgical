import { Link } from 'react-router-dom';
import { Heart, LogOut, Package, User } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import Reveal from '@/components/Reveal';

export default function Account() {
  const { session, signOut, email } = useAuth();

  return (
    <section className="container-editorial py-14 lg:py-20">
      <Reveal>
        <p className="eyebrow text-copper">Customer Area</p>
        <h1 className="mt-3 font-display text-4xl font-medium text-walnut sm:text-5xl">My Account</h1>
      </Reveal>

      {!session ? (
        <div className="mt-10 card-surface max-w-lg p-10 text-center anim-fade-up">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-cream">
            <User className="h-7 w-7 text-walnut/50" />
          </span>
          <p className="mt-5 font-display text-2xl text-walnut">You're browsing as a guest</p>
          <p className="mt-2 text-sm text-charcoal/55">
            Your cart and wishlist are saved on this device. Sign in to sync them across sessions.
          </p>
          <Link to="/login" className="btn-primary mt-6">Sign In / Register</Link>
        </div>
      ) : (
        <div className="mt-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          {[
            { to: '/orders', icon: Package, label: 'Order History', note: 'Track past orders' },
            { to: '/wishlist', icon: Heart, label: 'Wishlist', note: 'Your saved pieces' },
          ].map(({ to, icon: Icon, label, note }) => (
            <Link key={to} to={to} className="card-surface group p-6 transition hover:-translate-y-1 hover:shadow-lifted">
              <Icon className="h-6 w-6 text-copper" />
              <p className="mt-4 font-display text-xl text-walnut group-hover:text-copper">{label}</p>
              <p className="mt-1 text-xs text-charcoal/50">{note}</p>
            </Link>
          ))}
          <div className="card-surface p-6">
            <LogOut className="h-6 w-6 text-copper" />
            <p className="mt-4 font-display text-xl text-walnut">{email}</p>
            <button onClick={() => signOut()} className="mt-1 text-xs text-copper underline underline-offset-4">Sign out</button>
          </div>
        </div>
      )}
    </section>
  );
}
