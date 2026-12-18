import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import PremiumHeader, { PremiumArrow, SmartLink } from './PremiumHeader';
import { gsap } from '@/lib/gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { optimizeImg, imgSrcSet } from '@/lib/img';
import type { FeaturedConfig } from '@/lib/featuredCollections';

/**
 * Featured Surgical Collections — "Premium Collection" style: pill label, large
 * serif heading, arrows + View All at the top right, tall blue-toned photo cards
 * with the title, description and a round arrow at the bottom.
 *
 * Content comes from Admin → Homepage Layout → "Featured Surgical Collections"
 * (homepage_sections row 'featured_collections', config JSON). Nothing here is
 * hardcoded: with no cards the section is not rendered.
 *
 * The deep-teal palette is fixed for this block (it matches the approved design)
 * rather than following the store's accent colour.
 */

export default function FeaturedCollections({ config }: { config: FeaturedConfig }) {
  const { eyebrow, heading, description, viewAllLabel, viewAllLink, cards } = config;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef   = useRef<HTMLDivElement>(null);
  const reduced    = useReducedMotion();
  const [canLeft, setCanLeft]   = useState(false);
  const [canRight, setCanRight] = useState(false);

  const checkArrows = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 4);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    checkArrows();
    el.addEventListener('scroll', checkArrows, { passive: true });
    const ro = new ResizeObserver(checkArrows);
    ro.observe(el);
    return () => { el.removeEventListener('scroll', checkArrows); ro.disconnect(); };
  }, [checkArrows, cards.length]);

  /* Heading + staggered card reveal, once, when the section scrolls in. */
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced || cards.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.fc-head > *', { opacity: 0, y: 20 }, {
        opacity: 1, y: 0, duration: 0.7, stagger: 0.08,
        scrollTrigger: { trigger: section, start: 'top 82%', once: true },
      });
      gsap.fromTo('.fc-card', { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: 0.85, stagger: 0.1,
        scrollTrigger: { trigger: section, start: 'top 78%', once: true },
      });
    }, section);
    return () => ctx.revert();
  }, [reduced, cards.length]);

  const scrollBy = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.fc-card');
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: reduced ? 'auto' : 'smooth' });
  };

  if (cards.length === 0) return null;
  /* Arrows sit in the header on tablet/desktop like the design (inactive when all cards fit);
     on phones they only appear under the track when there is more to swipe to. */
  const showArrows = cards.length > 1;
  const canScroll = canLeft || canRight;

  return (
    <section ref={sectionRef} className="bg-surface py-14 lg:py-20" aria-labelledby={heading ? 'fc-heading' : undefined}>
      <div className="container-editorial">
        <PremiumHeader
          id="fc-heading"
          className="fc-head"
          eyebrow={eyebrow}
          heading={heading}
          description={description}
          viewAllLabel={viewAllLabel}
          viewAllLink={viewAllLink}
          showArrows={showArrows}
          canLeft={canLeft}
          canRight={canRight}
          onScroll={scrollBy}
          arrowLabel="collections"
        />

        {/* Card track */}
        <div
          ref={trackRef}
          className="no-scrollbar -mx-5 mt-8 -mb-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pt-2 pb-14 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-6 lg:mt-10 lg:scroll-px-6 lg:px-6"
        >
          {cards.map((card, i) => (
            <div
              key={`${card.title}-${i}`}
              className="fc-card w-[82%] shrink-0 snap-start sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-60px)/4)]"
            >
              <CardShell link={card.link} label={card.title}>
                <img
                  src={optimizeImg(card.image, 800)}
                  srcSet={imgSrcSet(card.image, [800, 1600])}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 82vw"
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]"
                />
                {/* Cool blue tint, then a deep teal-blue fade at the bottom for legible type */}
                <div className="absolute inset-0 bg-[rgb(28_96_140/0.22)] mix-blend-multiply" aria-hidden="true" />
                <div
                  className="absolute inset-0"
                  style={{ background: 'linear-gradient(180deg, rgb(12 58 82 / 0) 42%, rgb(12 58 82 / 0.62) 66%, rgb(9 44 64 / 0.92) 100%)' }}
                  aria-hidden="true"
                />

                <div className="absolute inset-x-6 bottom-6 sm:inset-x-7 sm:bottom-7">
                  <h3 className="font-display text-[22px] font-medium leading-[1.15] text-white sm:text-[24px] xl:text-[26px]">
                    {card.title}
                  </h3>
                  <div className="mt-2.5 flex items-end justify-between gap-4">
                    {card.description ? (
                      <p className="min-w-0 text-[14px] leading-snug text-white/85 line-clamp-3">{card.description}</p>
                    ) : <span />}
                    {card.link && (
                      <span
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-white/90 text-white transition duration-300 group-hover:translate-x-0.5 group-hover:bg-white group-hover:text-[#0B4F4A] sm:h-12 sm:w-12"
                        aria-hidden="true"
                      >
                        <ArrowRight className="h-5 w-5" />
                      </span>
                    )}
                  </div>
                </div>
              </CardShell>
            </div>
          ))}
        </div>

        {/* Mobile arrows under the track */}
        {canScroll && (
          <div className="mt-6 flex justify-center gap-3 sm:hidden">
            <PremiumArrow dir={-1} disabled={!canLeft} onClick={() => scrollBy(-1)} label="collections" />
            <PremiumArrow dir={1}  disabled={!canRight} onClick={() => scrollBy(1)} label="collections" />
          </div>
        )}
      </div>
    </section>
  );
}

const shellClass =
  'group relative block aspect-[408/527] overflow-hidden rounded-[18px] bg-[#0C3A52] shadow-[0_22px_48px_-26px_rgba(9,44,64,0.6)] ' +
  'transition duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-26px_rgba(9,44,64,0.75)] ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5A55] focus-visible:ring-offset-2';

function CardShell({ link, label, children }: { link: string; label: string; children: React.ReactNode }) {
  if (!link) return <div className={shellClass}>{children}</div>;
  return <SmartLink link={link} className={shellClass} label={label}>{children}</SmartLink>;
}
