import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useContent } from '@/lib/useContent';

const DEFAULT_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1551190822-a9ce113ac100?w=900&auto=format&q=80', alt: 'Surgical instruments on sterile tray' },
  { src: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=900&auto=format&q=80', alt: 'Precision forceps close-up' },
  { src: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=900&auto=format&q=80', alt: 'Scissors and clamps' },
  { src: 'https://images.unsplash.com/photo-1583912267550-d6c2b51d0bb0?w=900&auto=format&q=80', alt: 'Scalpel handles and blades' },
  { src: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=900&auto=format&q=80', alt: 'Diagnostic instruments' },
  { src: 'https://images.unsplash.com/photo-1530497610245-b1bbd09b0f4a?w=900&auto=format&q=80', alt: 'Medical tools arrangement' },
  { src: 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=900&auto=format&q=80', alt: 'Operating room equipment' },
  { src: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=900&auto=format&q=80', alt: 'Stainless steel instruments' },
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
                src={img.src}
                alt={img.alt}
                loading={i < 4 ? 'eager' : 'lazy'}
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
