import { useEffect, useRef, useState } from 'react';

interface VideoBackgroundProps {
  /** Video source URL (MP4, WebM) */
  src: string;
  /** Optional poster image shown before video loads */
  poster?: string;
  /** Fallback image if video fails to load */
  fallback?: string;
  /** Dark overlay opacity 0-1 (default: 0.4) */
  overlayOpacity?: number;
  /** Children rendered on top of video */
  children?: React.ReactNode;
  /** Additional CSS classes for the wrapper */
  className?: string;
}

/**
 * VideoBackground — Premium video background with performance optimization
 * 
 * Features:
 * - Autoplay muted + loop + playsInline (mobile-compatible)
 * - Lazy loading (video only loads when in viewport)
 * - Poster image for instant visual while loading
 * - Fallback image if video fails to play
 * - Dark gradient overlay for text readability
 * - Responsive: covers container, centers focus
 * - Accessible: proper ARIA labels, decorative role
 */
export default function VideoBackground({
  src,
  poster,
  fallback,
  overlayOpacity = 0.4,
  children,
  className = '',
}: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // IntersectionObserver: only load video when hero is in viewport
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && video.paused) {
            video.load();
            video.play().catch(() => {
              // Autoplay blocked or video failed — fallback image will show
              setVideoError(true);
            });
          }
        });
      },
      { rootMargin: '100px' }
    );

    observer.observe(video);

    const handleCanPlay = () => setVideoLoaded(true);
    const handleError = () => setVideoError(true);

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);

    return () => {
      observer.disconnect();
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
    };
  }, [src]);

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {/* Video element */}
      {!videoError && (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            videoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={poster}
          aria-hidden="true"
          role="presentation"
        >
          <source src={src} type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      )}

      {/* Fallback image (shown if video errors or before load) */}
      {(fallback && (!videoLoaded || videoError)) && (
        <div
          className="absolute inset-0 h-full w-full bg-cover bg-center bg-no-repeat transition-opacity duration-700"
          style={{
            backgroundImage: `url('${fallback}')`,
            opacity: videoError ? 1 : videoLoaded ? 0 : 1,
          }}
          aria-hidden="true"
        />
      )}

      {/* Dark gradient overlay for text readability */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `linear-gradient(135deg, rgba(0,0,0,${overlayOpacity * 0.9}) 0%, rgba(0,0,0,${overlayOpacity * 0.6}) 50%, rgba(0,0,0,${overlayOpacity * 0.3}) 100%)`,
        }}
        aria-hidden="true"
      />

      {/* Content overlay */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
