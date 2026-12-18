/** Self-hosted surgical image library: every image has a full (1600px) and a -800 copy. */
const LIBRARY_RE = /^(.*\/uploads\/library\/[a-z0-9-]+?)(-800)?\.webp$/;

/**
 * Right-sized images: picks the 800px copy of library images for small slots, and
 * asks Unsplash for the right width when an admin pastes an Unsplash URL.
 * Other URLs (our /uploads) are returned unchanged.
 */
export function optimizeImg(url: string, width: number, quality = 70): string {
  const lib = url?.match(LIBRARY_RE);
  if (lib) return `${lib[1]}${width <= 800 ? '-800' : ''}.webp`;
  if (!url || !url.includes('images.unsplash.com')) return url;
  try {
    const u = new URL(url);
    u.searchParams.set('w', String(width));
    u.searchParams.set('q', String(quality));
    u.searchParams.set('auto', 'format');
    u.searchParams.set('fit', 'crop');
    return u.toString();
  } catch {
    return url;
  }
}

/** srcset for responsive <img> (library and Unsplash images; empty for other URLs). */
export function imgSrcSet(url: string, widths: number[]): string | undefined {
  const lib = url?.match(LIBRARY_RE);
  if (lib) return `${lib[1]}-800.webp 800w, ${lib[1]}.webp 1600w`;
  if (!url || !url.includes('images.unsplash.com')) return undefined;
  return widths.map((w) => `${optimizeImg(url, w)} ${w}w`).join(', ');
}
