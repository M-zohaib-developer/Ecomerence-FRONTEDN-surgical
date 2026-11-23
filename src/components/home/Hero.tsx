import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useParallax } from '@/lib/motion';
import Reveal from '../Reveal';

export default function Hero() {
  const parallaxRef = useParallax(18);

  return (
    <section className="relative flex min-h-[92vh] items-end overflow-hidden bg-walnut">
      <div ref={parallaxRef} className="absolute inset-[-4%] will-change-transform">
        <img
          src="https://images.pexels.com/photos/7539830/pexels-photo-7539830.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Warm interior with handcrafted wooden furniture"
          className="h-full w-full object-cover anim-scale-in"
          style={{ animationDuration: '1.6s' }}
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/25 to-charcoal/20" />
      </div>

      <div className="container-editorial relative z-10 pb-16 pt-40 sm:pb-20 lg:pb-24">
        <div className="max-w-3xl">
          <p className="eyebrow text-copper-light anim-fade-up" style={{ animationDelay: '300ms' }}>
            Handcrafted Wooden Goods · Est. 2014
          </p>
          <h1 className="mt-5 font-display text-5xl font-medium leading-[1.05] text-ivory sm:text-7xl lg:text-[5.5rem]">
            <span className="block anim-fade-up" style={{ animationDelay: '450ms' }}>Wood, given</span>
            <span className="block italic anim-fade-up text-cream" style={{ animationDelay: '600ms' }}>a second life.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg anim-fade-up" style={{ animationDelay: '750ms' }}>
            Furniture and objects shaped by hand from sustainably harvested timber —
            built slowly, finished naturally, made to be passed on.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4 anim-fade-up" style={{ animationDelay: '900ms' }}>
            <Link to="/shop" className="btn-light">
              Shop the Collection <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/craftsmanship" className="btn border border-ivory/40 text-ivory hover:bg-ivory/10">
              Our Craft
            </Link>
          </div>
        </div>
      </div>

      <div
        className="absolute bottom-8 right-8 z-10 hidden text-ivory/70 anim-floaty lg:block"
        aria-hidden
      >
        <ChevronDown className="h-6 w-6" />
      </div>
    </section>
  );
}
