import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useContent } from '@/lib/useContent';

export default function CraftStory() {
  const { t } = useContent('home');
  const sectionRef   = useRef<HTMLElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const floatImgRef  = useRef<HTMLDivElement>(null);
  const textColRef   = useRef<HTMLDivElement>(null);
  const statsRef     = useRef<HTMLDivElement>(null);
  const reduced      = useReducedMotion();

  useEffect(() => {
    const section   = sectionRef.current;
    const imageWrap = imageWrapRef.current;
    const textCol   = textColRef.current;
    const stats     = statsRef.current;
    const floatImg  = floatImgRef.current;
    if (!section || !imageWrap || !textCol || !stats) return;

    gsap.set(imageWrap, { clipPath: 'inset(0 0 0% 0)' });
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(imageWrap, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: { trigger: imageWrap, start: 'top 82%' } });
      if (floatImg) {
        gsap.fromTo(floatImg, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 1.0, ease: 'power3.out', scrollTrigger: { trigger: imageWrap, start: 'top 65%' } });
      }
      gsap.fromTo(textCol.children, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.85, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: textCol, start: 'top 85%' } });
      const statItems = stats.querySelectorAll('.stat-item');
      gsap.fromTo(statItems, { opacity: 0, y: 28, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.75, stagger: 0.12, ease: 'back.out(1.4)', scrollTrigger: { trigger: stats, start: 'top 88%' } });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  const mainImg  = t('craftStory', 'image', 'https://images.unsplash.com/photo-1631815587646-b85a1bb027e1?w=1200&auto=format&fit=crop&q=80');
  const floatImg = t('craftStory', 'floatImage', 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=700&auto=format&fit=crop&q=80');

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-ivory py-20 lg:py-32">
      <div className="pointer-events-none absolute inset-0 opacity-[0.025]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: '200px 200px' }} />

      <div className="container-editorial grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="relative">
          <div ref={imageWrapRef} className="overflow-hidden rounded-xl2">
            <img src={mainImg} alt="Craft story" loading="lazy" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div ref={floatImgRef} className="absolute -bottom-8 -right-4 hidden w-52 overflow-hidden rounded-xl2 border-4 border-ivory shadow-lifted sm:block lg:-right-10 lg:w-64">
            <img src={floatImg} alt="Detail" loading="lazy" className="aspect-square w-full object-cover" />
          </div>
        </div>

        <div ref={textColRef} className="flex flex-col gap-0">
          <p className="eyebrow text-copper">{t('craftStory', 'eyebrow', 'Our Quality')}</p>
          <h2 className="mt-3 font-display text-4xl font-medium leading-tight text-walnut sm:text-5xl lg:text-[3.4rem]">
            {t('craftStory', 'title', 'Precision made, for precision work.')}
          </h2>
          <p className="mt-6 text-base leading-relaxed text-charcoal/70">
            {t('craftStory', 'body', 'Every SurgiPro instrument begins as premium German stainless steel, forged and precision-ground by experienced craftsmen. Each piece undergoes rigorous quality inspection before it earns our mark.')}
          </p>

          <div ref={statsRef} className="mt-10 grid gap-8 sm:grid-cols-3">
            <div className="stat-item"><p className="font-display text-3xl text-copper">100%</p><p className="mt-2 text-[13px] leading-relaxed text-charcoal/60">Medical-grade stainless steel, certified and tested</p></div>
            <div className="stat-item"><p className="font-display text-3xl text-copper">∞</p><p className="mt-2 text-[13px] leading-relaxed text-charcoal/60">Lifetime warranty on every instrument we make</p></div>
            <div className="stat-item"><p className="font-display text-3xl text-copper">134°C</p><p className="mt-2 text-[13px] leading-relaxed text-charcoal/60">Fully autoclavable — tested for 1000+ cycles</p></div>
          </div>

          <Link to="/craftsmanship" className="btn-primary mt-10 self-start">
            {t('craftStory', 'cta', 'Inside Our Process')}
          </Link>
        </div>
      </div>
    </section>
  );
}
