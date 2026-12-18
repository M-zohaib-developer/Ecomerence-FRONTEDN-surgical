import { useCallback, useEffect, useRef, useState } from 'react';
import { optimizeImg } from '@/lib/img';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useContent } from '@/lib/useContent';

const DEFAULT_IMAGES = [
  { src: '/uploads/library/scissors-sterile-pack.webp', alt: 'Surgical instruments on sterile tray' },
  { src: '/uploads/library/forceps-on-drape.webp', alt: 'Precision forceps close-up' },
  { src: '/uploads/library/scissors-pile-soft.webp', alt: 'Scissors and clamps' },
  { src: '/uploads/library/scalpel-blade-wood.webp', alt: 'Scalpel handles and blades' },
  { src: '/uploads/library/needle-holders-drape.webp', alt: 'Needle holders on a sterile drape' },
  { src: '/uploads/library/instrument-tray-green.webp', alt: 'Instruments in a sterilisation tray' },
  { src: '/uploads/library/forceps-theatre-hanging.webp', alt: 'Forceps ready in theatre' },
  { src: '/uploads/library/forceps-bowl-drape.webp', alt: 'Stainless steel forceps beside a bowl' },
];

export default function ImageScroller() {
  const { t, content } = useContent('home');
  const trackRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const dragState = useRef({ startX: 0, scrollLeft: 0, isDown: false });
  const autoRef = useRef<ReturnType<typeof setInterval>>();

  const images: { src: string; alt: string }[] = [];
  for (let i = 1; i <= 20; i++) {
    const sec = content[`scroller_${i}`];
    if (!sec) break;
    if (sec.image?.value) {
      images.push({ src: sec.image.value, alt: sec.alt?.value || `Image ${i}` });
    }
  }
  if (images.length === 0) images.push(...DEFAULT_IMAGES);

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
  }, [checkArrows, images.length]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    autoRef.current = setInterval(() => {
      if (isDragging) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 320, behavior: 'smooth' });
      }
    }, 3500);
    return () => clearInterval(autoRef.current);
  }, [isDragging]);

  const scroll = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 400, behavior: 'smooth' });
  };

  const onMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current;
    if (!el) return;
    dragState.current = { startX: e.pageX - el.offsetLeft, scrollLeft: el.scrollLeft, isDown: true };
    setIsDragging(false);
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragState.current.isDown) return;
    e.preventDefault();
    const el = trackRef.current!;
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.5;
    if (Math.abs(walk) > 5) setIsDragging(true);
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };
  const onMouseUp = () => {
    dragState.current.isDown = false;
    setTimeout(() => setIsDragging(false), 50);
  };

  return (
    <section className="bg-bg py-16 lg:py-24 overflow-hidden">
      <div className="container-editorial mb-8">
        <p className="eyebrow text-accent">
          {t('scroller', 'eyebrow', 'Our Instruments')}
        </p>
        <h2 className="mt-3 font-display text-3xl font-medium text-ink sm:text-4xl lg:text-5xl">
          {t('scroller', 'title', 'Crafted for precision')}
        </h2>
        <p className="mt-3 max-w-xl text-[15px] text-muted leading-relaxed">
          {t('scroller', 'subtitle', 'Browse our collection of premium surgical instruments, each crafted with meticulous attention to detail.')}
        </p>
      </div>

      <div className="relative">
        {/* Arrow buttons */}
        <button
          onClick={() => scroll(-1)}
          disabled={!canLeft}
          aria-label="Scroll left"
          className="absolute left-3 top-1/2 z-10 -translate-y-1/2 hidden sm:grid h-11 w-11 place-items-center rounded-full bg-surface/90 backdrop-blur border border-line shadow-medium text-ink transition hover:bg-surface disabled:opacity-0"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => scroll(1)}
          disabled={!canRight}
          aria-label="Scroll right"
          className="absolute right-3 top-1/2 z-10 -translate-y-1/2 hidden sm:grid h-11 w-11 place-items-center rounded-full bg-surface/90 backdrop-blur border border-line shadow-medium text-ink transition hover:bg-surface disabled:opacity-0"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Scrollable track */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-5 sm:px-8 lg:px-12 pb-2"
          style={{ cursor: isDragging ? 'grabbing' : 'grab', WebkitOverflowScrolling: 'touch' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {images.map((img, i) => (
            <div
              key={img.src + i}
              className="shrink-0 w-[280px] sm:w-[320px] lg:w-[380px] aspect-[4/3] overflow-hidden rounded-xl2 group"
              style={{ pointerEvents: isDragging ? 'none' : 'auto' }}
            >
              <img
                src={optimizeImg(img.src, 760)}
                alt={img.alt}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
