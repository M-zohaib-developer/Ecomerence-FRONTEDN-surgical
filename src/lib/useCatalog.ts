import { useEffect, useState } from 'react';
import { api } from './api';

/**
 * Categories and collections as managed in Admin → Categories / Collections.
 * Used by the header, footer and shop so navigation always matches the catalogue.
 */
export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
}

export interface CatalogCollection {
  id: string;
  name: string;
  slug: string;
  note: string | null;
  image: string | null;
}

/* Shown only while the API is unreachable, so navigation never renders empty. */
const FALLBACK_CATEGORIES: CatalogCategory[] = [
  ['Scissors & Shears', 'scissors-shears'],
  ['Forceps & Clamps', 'forceps-clamps'],
  ['Retractors', 'retractors'],
  ['Scalpels & Blades', 'scalpels-blades'],
  ['Needle Holders', 'needle-holders'],
  ['Diagnostic Tools', 'diagnostic-tools'],
].map(([name, slug]) => ({ id: slug, name, slug, description: null, image: null }));

const FALLBACK_COLLECTIONS: CatalogCollection[] = [
  ['General Surgery Set', 'general-surgery-set'],
  ['Orthopedic Collection', 'orthopedic-collection'],
  ['Microsurgery Kit', 'microsurgery-kit'],
].map(([name, slug]) => ({ id: slug, name, slug, note: null, image: null }));

export function useCatalog() {
  const [categories, setCategories] = useState<CatalogCategory[]>(FALLBACK_CATEGORIES);
  const [collections, setCollections] = useState<CatalogCollection[]>(FALLBACK_COLLECTIONS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([
      api.get<CatalogCategory[]>('/categories'),
      api.get<CatalogCollection[]>('/collections'),
    ]).then(([cats, cols]) => {
      if (!alive) return;
      if (cats.status === 'fulfilled' && cats.value.length) setCategories(cats.value);
      if (cols.status === 'fulfilled' && cols.value.length) setCollections(cols.value);
      setLoaded(true);
    });
    return () => { alive = false; };
  }, []);

  return { categories, collections, loaded };
}

/** A shop URL term matches by slug or by name (older links use the name). */
export function matchesTerm(term: string, item: { name: string; slug: string }): boolean {
  const t = term.trim().toLowerCase();
  return t === item.slug.toLowerCase() || t === item.name.toLowerCase();
}

export const categoryHref = (c: { slug: string }) => `/shop?category=${encodeURIComponent(c.slug)}`;
export const collectionHref = (c: { slug: string }) => `/shop?collection=${encodeURIComponent(c.slug)}`;

/* ─── Header mega-menu line under each category / collection ───
   Uses the first sentence of the Admin description/note when it fits on one
   menu line; otherwise the built-in short line for the original entries;
   otherwise the first sentence shortened. Admin shows the same preview. */
export const MENU_NOTE_MAX = 48;

const SHORT_NOTES: Record<string, string> = {
  'scissors-shears':       'Dissecting & operating scissors',
  'forceps-clamps':        'Hemostatic & tissue forceps',
  'retractors':            'Self-retaining & hand-held',
  'scalpels-blades':       'Handles & sterile blades',
  'needle-holders':        'Standard & tungsten-carbide',
  'diagnostic-tools':      'Penlights & stethoscopes',
  'general-surgery-set':   'Essential operating-room kit',
  'orthopedic-collection': 'Bone & joint instruments',
  'microsurgery-kit':      'Ultra-fine precision tools',
};

export const firstSentence = (t: string | null | undefined) =>
  (t ? t.trim().split(/(?<=[.!?])\s/)[0].replace(/\.$/, '') : '');

export function menuNote(slug: string, text: string | null | undefined): string {
  const first = firstSentence(text);
  if (first && first.length <= MENU_NOTE_MAX) return first;
  if (SHORT_NOTES[slug]) return SHORT_NOTES[slug];
  if (!first) return '';
  return `${first.slice(0, MENU_NOTE_MAX - 1).replace(/\s+\S*$/, '')}…`;
}
