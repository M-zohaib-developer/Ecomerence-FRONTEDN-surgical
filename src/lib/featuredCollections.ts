/**
 * Featured Surgical Collections — shared types and helpers for the homepage
 * block (components/home/FeaturedCollections.tsx) and its admin editor
 * (admin/FeaturedCollectionsEditor.tsx). Content lives in the
 * homepage_sections row 'featured_collections', column `config` (JSON).
 */

export const FEATURED_KEY = 'featured_collections';
export const MAX_CARDS = 12;   // keep in step with the backend (utils/featuredCollections.js)

export interface FeaturedCard {
  image: string;
  title: string;
  description: string;
  link: string;
}

export interface FeaturedConfig {
  eyebrow: string;
  heading: string;
  description: string;
  /** Header button ("View All"); hidden when either is empty. */
  viewAllLabel: string;
  viewAllLink: string;
  cards: FeaturedCard[];
}

type Json = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' ? v : '');
const obj = (v: unknown): Json => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Json) : {});

/** Safe parse of the section config; cards without an image or title are dropped. */
export function parseFeaturedConfig(raw: string | null): FeaturedConfig {
  let c: Json = {};
  try { c = obj(raw ? JSON.parse(raw) : {}); } catch { c = {}; }
  const cards = Array.isArray(c.cards) ? c.cards : [];
  return {
    eyebrow: str(c.eyebrow),
    heading: str(c.heading),
    description: str(c.description),
    viewAllLabel: str(c.viewAllLabel),
    viewAllLink: str(c.viewAllLink),
    cards: cards
      .map((x) => { const o = obj(x); return { image: str(o.image), title: str(o.title), description: str(o.description), link: str(o.link) }; })
      .filter((x) => x.image && x.title),
  };
}

/* ── Admin editing: cards carry a client-only _key so edits and uploads follow a card when it is moved. ── */
export type EditableCard = FeaturedCard & { _key: string };
export type EditableConfig = Omit<FeaturedConfig, 'cards'> & { cards: EditableCard[] };

let seq = 0;
const newKey = () => `card-${Date.now().toString(36)}-${seq++}`;

export const emptyCard = (): EditableCard => ({ _key: newKey(), image: '', title: '', description: '', link: '' });

export const toEditable = (c: FeaturedConfig): EditableConfig => ({ ...c, cards: c.cards.map((x) => ({ ...x, _key: newKey() })) });

export const fromEditable = (c: EditableConfig): FeaturedConfig => ({
  eyebrow: c.eyebrow.trim(),
  heading: c.heading.trim(),
  description: c.description.trim(),
  viewAllLabel: c.viewAllLabel.trim(),
  viewAllLink: c.viewAllLink.trim(),
  cards: c.cards.map((x) => ({ image: x.image, title: x.title.trim(), description: x.description.trim(), link: x.link.trim() })),
});

/** Returns an error message, or '' when the config can be saved. */
export function validateFeaturedConfig(c: EditableConfig): string {
  if (c.viewAllLink && !/^(\/(?!\/)|https?:\/\/)/i.test(c.viewAllLink.trim())) return 'The View All link must start with / (a page on this site) or https://.';
  for (let i = 0; i < c.cards.length; i++) {
    const card = c.cards[i];
    if (!card.title.trim()) return `Card ${i + 1} needs a title.`;
    if (!card.image) return `Card ${i + 1} needs an image.`;
    if (card.link && !/^(\/(?!\/)|https?:\/\/)/i.test(card.link.trim())) return `Card ${i + 1}: the link must start with / (a page on this site) or https://.`;
  }
  return '';
}
