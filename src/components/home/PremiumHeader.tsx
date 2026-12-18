import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * Shared "premium" section header for homepage carousels (Featured Surgical
 * Collections, Bestselling Instruments): line + pill label, large deep-teal serif
 * heading, description, and round arrows + a View All button on the right.
 *
 * The deep-teal palette is fixed for these blocks (it matches the approved design)
 * rather than following the store's accent colour.
 */

interface Props {
  id: string;
  eyebrow?: string;
  heading?: string;
  description?: string;
  viewAllLabel?: string;
  viewAllLink?: string;
  /** Show the header arrows (tablet and up). */
  showArrows: boolean;
  canLeft: boolean;
  canRight: boolean;
  onScroll: (dir: -1 | 1) => void;
  arrowLabel: string;          // e.g. "collections" → "Previous collections"
  className?: string;
}

export default function PremiumHeader({
  id, eyebrow, heading, description, viewAllLabel, viewAllLink,
  showArrows, canLeft, canRight, onScroll, arrowLabel, className = '',
}: Props) {
  const showViewAll = Boolean(viewAllLink && viewAllLabel);
  return (
    <div className={`flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between lg:gap-10 ${className}`}>
      <div className="min-w-0 max-w-3xl">
        {eyebrow && (
          <div className="flex items-center gap-5">
            <span className="hidden h-px w-14 bg-[#0B5A55]/25 sm:block dark:bg-white/25" aria-hidden="true" />
            <span className="inline-flex items-center rounded-full bg-[#E3F1EF] px-5 py-2 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#0B5A55] dark:bg-white/10 dark:text-[#7FD6CC]">
              {eyebrow}
            </span>
          </div>
        )}
        {heading && (
          <h2
            id={id}
            className="mt-5 font-display text-[34px] font-semibold leading-[1.05] tracking-tight text-[#0B4F4A] sm:text-[44px] lg:text-[56px] dark:text-white"
          >
            {heading}
          </h2>
        )}
        {description && (
          <p className="mt-3 text-[15px] leading-relaxed text-muted sm:text-[17px]">{description}</p>
        )}
      </div>

      {(showArrows || showViewAll) && (
        <div className="flex shrink-0 items-center gap-3 lg:pt-14">
          {showArrows && (
            <div className="hidden gap-3 sm:flex">
              <PremiumArrow dir={-1} disabled={!canLeft} onClick={() => onScroll(-1)} label={arrowLabel} />
              <PremiumArrow dir={1}  disabled={!canRight} onClick={() => onScroll(1)} label={arrowLabel} />
            </div>
          )}
          {showViewAll && (
            <SmartLink
              link={viewAllLink!}
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0B5A55] px-7 text-[15px] font-semibold text-white shadow-[0_12px_28px_-14px_rgba(11,90,85,0.9)] transition hover:bg-[#08403C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5A55] focus-visible:ring-offset-2 sm:h-14"
            >
              {viewAllLabel}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </SmartLink>
          )}
        </div>
      )}
    </div>
  );
}

export function PremiumArrow({ dir, disabled, onClick, label }: { dir: -1 | 1; disabled: boolean; onClick: () => void; label: string }) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={`${dir < 0 ? 'Previous' : 'Next'} ${label}`}
      className="grid h-12 w-12 place-items-center rounded-full border border-line bg-surface text-ink shadow-[0_6px_16px_-10px_rgba(9,44,64,0.35)] transition hover:border-[#0B5A55] hover:bg-[#0B5A55] hover:text-white disabled:pointer-events-none disabled:opacity-55 sm:h-14 sm:w-14"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}

/** Site paths use the router; http(s) links open in a new tab. */
export function SmartLink({ link, className, label, children }: { link: string; className: string; label?: string; children: React.ReactNode }) {
  if (/^https?:\/\//i.test(link)) {
    return (
      <a href={link} target="_blank" rel="noopener noreferrer" className={className} aria-label={label}>
        {children}
      </a>
    );
  }
  return <Link to={link} className={className} aria-label={label}>{children}</Link>;
}
