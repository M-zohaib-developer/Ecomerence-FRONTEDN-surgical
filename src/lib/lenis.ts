/**
 * Lenis smooth-scroll singleton.
 *
 * Lenis is created once in LenisProvider and stored here so any module can
 * call scrollTo() without prop-drilling.
 *
 * The GSAP ScrollTrigger integration keeps both in sync:
 *   lenis.on('scroll', ScrollTrigger.update)
 *   gsap.ticker.add(time => lenis.raf(time * 1000))
 */
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

let instance: Lenis | null = null;

export function createLenis(): Lenis {
  if (instance) {
    instance.destroy();
  }

  instance = new Lenis({
    duration: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
    touchMultiplier: 2,
  });

  // Keep ScrollTrigger in sync with Lenis scroll position
  instance.on('scroll', ScrollTrigger.update);

  // Drive Lenis from GSAP's RAF — single animation loop
  gsap.ticker.add((time) => {
    instance!.raf(time * 1000);
  });

  // Prevent GSAP from adding its own requestAnimationFrame
  gsap.ticker.lagSmoothing(0);

  return instance;
}

export function getLenis(): Lenis | null {
  return instance;
}

export function destroyLenis(): void {
  if (instance) {
    instance.destroy();
    instance = null;
  }
}
