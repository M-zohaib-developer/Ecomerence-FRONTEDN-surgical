/**
 * PageTransition
 *
 * Wraps every route with a Framer Motion fade + subtle y-lift.
 *
 * Enter:  opacity 0→1,  y 16→0
 * Exit:   opacity 1→0,  y 0→-10
 *
 * Reduced-motion: collapses all durations to 0.01 s (practically instant)
 * so layout doesn't jump but animation budget is respected.
 *
 * The outer <div> is `will-change-opacity` to keep compositing off the
 * main thread and avoid layout shift from y-transforms.
 */
import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

const EASE_OUT  = [0.22, 1, 0.36, 1] as [number, number, number, number];

const variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0  },
  exit:    { opacity: 0, y: -10 },
};

const reducedVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit:    { opacity: 0 },
};

interface Props {
  children: ReactNode;
}

export default function PageTransition({ children }: Props) {
  const reduced = useReducedMotion();
  const v       = reduced ? reducedVariants : variants;

  return (
    <motion.div
      variants={v}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{
        duration: reduced ? 0.01 : 0.42,
        ease: EASE_OUT,
      }}
      style={{ willChange: 'opacity' }}
    >
      {children}
    </motion.div>
  );
}

export function wrap(element: ReactNode): ReactNode {
  return <PageTransition>{element}</PageTransition>;
}
