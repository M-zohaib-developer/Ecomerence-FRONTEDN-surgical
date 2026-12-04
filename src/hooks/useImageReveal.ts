import { useEffect, useRef, MutableRefObject } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { useReducedMotion } from './useReducedMotion';

type RevealVariant = 'cover' | 'clip' | 'scale' | 'fade';

interface UseImageRevealOptions {
  variant?: RevealVariant;
  duration?: number;
  delay?: number;
  stagger?: number;
  triggerStart?: string;
  parallax?: boolean;
  parallaxAmount?: number;
}

/* ─────────────────────────────────────────────────────────────────
   useImageReveal  (single image)
   The cover-sheet effect works in two steps:
     1. On mount  → gsap.set(cover, { xPercent: 0 })   (cover fully visible, hiding image)
     2. On scroll → tl animates cover to xPercent: 100  (cover exits right, image revealed)
   The initial set must happen synchronously, before the browser
   paints, so the user never sees an uncovered image flash.
───────────────────────────────────────────────────────────────── */
export function useImageReveal(
  refs: {
    imgRef?: MutableRefObject<HTMLElement | null>;
    coverRef?: MutableRefObject<HTMLElement | null>;
    containerRef?: MutableRefObject<HTMLElement | null>;
  },
  options: UseImageRevealOptions = {}
) {
  const {
    variant = 'cover',
    duration,
    delay = 0,
    triggerStart = 'top 85%',
    parallax = false,
    parallaxAmount = -40,
  } = options;

  const reduced = useReducedMotion();
  const ctxRef = useRef<gsap.Context | null>(null);

  useEffect(() => {
    const img       = refs.imgRef?.current;
    const cover     = refs.coverRef?.current;
    const container = refs.containerRef?.current ?? img?.parentElement ?? null;

    if (!img && !cover) return;
    if (ctxRef.current) ctxRef.current.revert();

    // Reduced motion: show everything immediately
    if (reduced) {
      if (cover) gsap.set(cover, { xPercent: 100 });
      if (img)   gsap.set(img, { opacity: 1, scale: 1, y: 0 });
      return;
    }

    const dur = duration ?? (variant === 'cover' ? 1.2 : 0.85);

    ctxRef.current = gsap.context(() => {
      // ── Set initial hidden state immediately ──
      if (variant === 'cover' && cover) {
        gsap.set(cover, { xPercent: 0 });       // cover fully on top
        if (img) gsap.set(img, { scale: 1.08, opacity: 1 });
      } else if (variant === 'clip' && container) {
        gsap.set(container, { clipPath: 'inset(0 0 100% 0)' });
        if (img) gsap.set(img, { scale: 1.08 });
      } else if (variant === 'scale' && img) {
        gsap.set(img, { opacity: 0, scale: 1.15 });
      } else if (variant === 'fade' && img) {
        gsap.set(img, { opacity: 0 });
      }

      // ── Animate on scroll ──
      const tl = gsap.timeline({
        scrollTrigger: { trigger: container ?? img, start: triggerStart, once: true },
        delay,
      });

      if (variant === 'cover' && cover) {
        tl.to(cover, { xPercent: 100, duration: dur, ease: 'power4.inOut' }, 0);
        if (img) tl.to(img, { scale: 1, duration: dur * 1.4, ease: 'power3.out' }, 0);
      } else if (variant === 'clip' && container) {
        tl.to(container, { clipPath: 'inset(0 0 0% 0)', duration: dur, ease: 'power4.inOut' });
        if (img) tl.to(img, { scale: 1, duration: dur * 1.3, ease: 'power3.out' }, 0);
      } else if (variant === 'scale' && img) {
        tl.to(img, { opacity: 1, scale: 1, duration: dur, ease: 'power3.out' });
      } else if (variant === 'fade' && img) {
        tl.to(img, { opacity: 1, duration: dur, ease: 'power2.out' });
      }

      // ── Optional parallax (scrubs indefinitely) ──
      if (parallax && img && container) {
        ScrollTrigger.create({
          trigger: container,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5,
          onUpdate(self) {
            gsap.set(img, { y: parallaxAmount * (self.progress - 0.5) * 2 });
          },
        });
      }
    });

    return () => { ctxRef.current?.revert(); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
}

/* ─────────────────────────────────────────────────────────────────
   useBatchImageReveal  (multiple elements, staggered)
   Key fix vs v1: initial hidden state is set synchronously on
   mount for EVERY element, not inside onEnter (which fires too late
   and causes the visible-then-hidden flash).
───────────────────────────────────────────────────────────────── */
export function useBatchImageReveal(
  containerRef: MutableRefObject<HTMLElement | null>,
  selector: string,
  options: UseImageRevealOptions = {}
) {
  const {
    variant = 'cover',
    duration,
    stagger = 0.09,
    triggerStart = 'top 85%',
  } = options;

  const reduced = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Wait one tick so React has committed all child nodes
    const raf = requestAnimationFrame(() => {
      const elements = Array.from(container.querySelectorAll<HTMLElement>(selector));
      if (!elements.length) return;

      const dur = duration ?? (variant === 'cover' ? 1.1 : 0.85);

      // ── Reduced motion: reveal all immediately ──
      if (reduced) {
        elements.forEach((el) => {
          const cover = el.querySelector<HTMLElement>('.reveal-cover');
          const img   = el.querySelector<HTMLElement>('img');
          if (cover) gsap.set(cover, { xPercent: 100 });
          if (img)   gsap.set(img,   { scale: 1, opacity: 1 });
        });
        return;
      }

      // ── Set every element's initial hidden state right now ──
      elements.forEach((el) => {
        const cover = el.querySelector<HTMLElement>('.reveal-cover');
        const img   = el.querySelector<HTMLElement>('img');

        if (variant === 'cover' && cover) {
          gsap.set(cover, { xPercent: 0 });           // cover hiding the image
          if (img) gsap.set(img, { scale: 1.08 });    // image slightly zoomed in
        } else if (variant === 'clip') {
          gsap.set(el, { clipPath: 'inset(0 0 100% 0)' });
          if (img) gsap.set(img, { scale: 1.08 });
        } else if (variant === 'scale' && img) {
          gsap.set(img, { opacity: 0, scale: 1.12 });
        }
      });

      // ── ScrollTrigger batch: animate as elements enter viewport ──
      const ctx = gsap.context(() => {
        ScrollTrigger.batch(elements, {
          start: triggerStart,
          once: true,
          onEnter(batch) {
            batch.forEach((el, idx) => {
              const cover = el.querySelector<HTMLElement>('.reveal-cover');
              const img   = el.querySelector<HTMLElement>('img');
              const tl    = gsap.timeline({ delay: idx * stagger });

              if (variant === 'cover' && cover) {
                tl.to(cover, { xPercent: 100, duration: dur, ease: 'power4.inOut' }, 0);
                if (img) tl.to(img, { scale: 1, duration: dur * 1.4, ease: 'power3.out' }, 0);
              } else if (variant === 'clip') {
                tl.to(el, { clipPath: 'inset(0 0 0% 0)', duration: dur, ease: 'power4.inOut' });
                if (img) tl.to(img, { scale: 1, duration: dur * 1.3, ease: 'power3.out' }, 0);
              } else if (variant === 'scale' && img) {
                tl.to(img, { opacity: 1, scale: 1, duration: dur, ease: 'power3.out' });
              }
            });
          },
        });
      }, container);

      return () => ctx.revert();
    });

    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);
}
