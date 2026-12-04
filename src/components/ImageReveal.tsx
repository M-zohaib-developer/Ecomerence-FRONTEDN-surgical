import { useRef, forwardRef, ImgHTMLAttributes } from 'react';
import { useImageReveal } from '@/hooks/useImageReveal';

interface ImageRevealProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'ref'> {
  /** Image reveal variant (default: 'cover') */
  variant?: 'cover' | 'clip' | 'scale' | 'fade';
  /** Animation duration in seconds */
  duration?: number;
  /** Delay before animation starts */
  delay?: number;
  /** Enable parallax scrolling effect */
  parallax?: boolean;
  /** Parallax intensity -100 to 100 */
  parallaxAmount?: number;
  /** Additional wrapper classes */
  wrapperClassName?: string;
  /** Cover element background color (for 'cover' variant) */
  coverColor?: string;
}

/**
 * ImageReveal — Drop-in replacement for <img> with premium reveal animations
 * 
 * Wraps the image in a container with the reveal effect. The 'cover' variant
 * creates the signature sheet-uncover effect where a colored plane slides away
 * to reveal the image.
 * 
 * @example
 * ```tsx
 * <ImageReveal
 *   src="/product.jpg"
 *   alt="Product"
 *   variant="cover"
 *   coverColor="rgb(var(--rgb-accent))"
 *   className="w-full h-full object-cover"
 * />
 * ```
 */
export const ImageReveal = forwardRef<HTMLImageElement, ImageRevealProps>(
  (
    {
      variant = 'cover',
      duration,
      delay = 0,
      parallax = false,
      parallaxAmount = -40,
      wrapperClassName = '',
      coverColor = 'rgb(var(--rgb-primary))',
      className = '',
      ...imgProps
    },
    _forwardedRef
  ) => {
    const imgRef = useRef<HTMLImageElement>(null);
    const coverRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useImageReveal(
      { imgRef, coverRef, containerRef },
      { variant, duration, delay, parallax, parallaxAmount }
    );

    return (
      <div
        ref={containerRef}
        className={`relative overflow-hidden ${wrapperClassName}`}
      >
        {variant === 'cover' && (
          <div
            ref={coverRef}
            className="reveal-cover absolute inset-0 z-10"
            style={{ backgroundColor: coverColor }}
            aria-hidden="true"
          />
        )}
        <img
          ref={imgRef}
          {...imgProps}
          className={className}
        />
      </div>
    );
  }
);

ImageReveal.displayName = 'ImageReveal';
