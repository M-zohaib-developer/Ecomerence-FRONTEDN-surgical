import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const EASE_OUT = [0.22, 1, 0.36, 1] as [number, number, number, number];

export default function NotFound() {
  const reduced = useReducedMotion();

  return (
    <section className="container-editorial flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <motion.p
        initial={reduced ? false : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
        className="font-display text-[120px] font-medium leading-none text-accent/20 sm:text-[160px]"
      >
        404
      </motion.p>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }}
      >
        <h1 className="mt-2 font-display text-3xl font-medium text-ink sm:text-4xl">
          Page not found
        </h1>
        <p className="mt-3 max-w-md text-muted">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/shop" className="btn-outline">Browse Instruments</Link>
        </div>
      </motion.div>
    </section>
  );
}
