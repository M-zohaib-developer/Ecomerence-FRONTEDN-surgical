/**
 * Central GSAP registration.
 * Import this file once (from main.tsx) before any component uses GSAP.
 * Every component that needs ScrollTrigger or other plugins simply imports
 * { gsap } from here — the plugins are already registered.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// Default ease used across the site
gsap.defaults({ ease: 'power3.out' });

export { gsap, ScrollTrigger };
