import imageCompression from 'browser-image-compression';

/**
 * Resize + compress images in the browser before they are uploaded.
 * Max 1200px (same as the backend's limit), WebP, ~150 KB target.
 * GIFs (may be animated) and non-image files are passed through untouched.
 */
const OPTIONS = {
  maxWidthOrHeight: 1200,
  maxSizeMB: 0.15,
  initialQuality: 0.75,
  fileType: 'image/webp',
  useWebWorker: true,
};

export async function compressImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) return file;
  try {
    const out = await imageCompression(file, OPTIONS);
    // Keep the original if compression didn't help
    if (out.size >= file.size) return file;
    const name = file.name.replace(/\.[^.]+$/, '') + '.webp';
    return new File([out], name, { type: 'image/webp', lastModified: Date.now() });
  } catch {
    return file; // never block an upload because compression failed
  }
}

/** Returns a copy of the FormData with every image File compressed. */
export async function compressFormDataImages(fd: FormData): Promise<FormData> {
  const out = new FormData();
  for (const [key, value] of fd.entries()) {
    if (value instanceof File) {
      const f = await compressImage(value);
      out.append(key, f, f.name);
    }
    else out.append(key, value);
  }
  return out;
}
