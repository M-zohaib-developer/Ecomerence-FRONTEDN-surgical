import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import { MAX_CARDS, emptyCard, type EditableCard, type EditableConfig, type FeaturedCard } from '@/lib/featuredCollections';

/**
 * Admin editor for the homepage "Featured Surgical Collections" block.
 * Edits the section's config JSON: section copy + a reorderable list of cards.
 * Images upload to /api/admin/homepage-sections/upload-image (same pipeline as
 * other admin uploads: browser compression, then server resize to WebP).
 */

const input = 'mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none';

function preview(url: string) {
  if (!url) return '';
  if (/^https?:\/\//.test(url)) return url;
  return `${API_BASE.replace(/\/api$/, '')}${url}`;
}

export default function FeaturedCollectionsEditor({
  value, onChange,
}: { value: EditableConfig; onChange: (update: (prev: EditableConfig) => EditableConfig) => void }) {
  const set = (patch: Partial<EditableConfig>) => onChange((prev) => ({ ...prev, ...patch }));
  /* Functional update by key: safe when an upload finishes after the card was moved. */
  const setCard = (key: string, patch: Partial<FeaturedCard>) =>
    onChange((prev) => ({ ...prev, cards: prev.cards.map((c) => (c._key === key ? { ...c, ...patch } : c)) }));
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= value.cards.length) return;
    const cards = [...value.cards];
    [cards[i], cards[j]] = [cards[j], cards[i]];
    set({ cards });
  };
  const remove = (i: number) => set({ cards: value.cards.filter((_, j) => j !== i) });
  const add = () => value.cards.length < MAX_CARDS && set({ cards: [...value.cards, emptyCard()] });

  return (
    <fieldset className="space-y-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
      <legend className="px-1 text-sm font-semibold text-gray-900">Featured Surgical Collections</legend>

      <div>
        <label className="block text-sm font-medium text-gray-700">Section label</label>
        <input value={value.eyebrow} onChange={(e) => set({ eyebrow: e.target.value })} maxLength={80} placeholder="e.g. Premium Collection" className={input} />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Heading</label>
        <input value={value.heading} onChange={(e) => set({ heading: e.target.value })} maxLength={160} className={input} />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea value={value.description} onChange={(e) => set({ description: e.target.value })} maxLength={500} rows={2} className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Button text</label>
          <input value={value.viewAllLabel} onChange={(e) => set({ viewAllLabel: e.target.value })} maxLength={40} placeholder="e.g. View All" className={input} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Button link</label>
          <input value={value.viewAllLink} onChange={(e) => set({ viewAllLink: e.target.value })} maxLength={300} placeholder="/collections" className={input} />
        </div>
        <p className="-mt-2 text-xs text-gray-500 sm:col-span-2">The button at the top right of the section. Leave either box empty to hide it.</p>
      </div>

      <div className="flex items-center justify-between pt-1">
        <p className="text-sm font-medium text-gray-700">
          Collection cards <span className="font-normal text-gray-500">({value.cards.length}/{MAX_CARDS} · 4 show side by side on desktop)</span>
        </p>
      </div>

      {value.cards.length === 0 && (
        <p className="rounded-lg border border-dashed border-gray-300 bg-white px-4 py-6 text-center text-sm text-gray-500">
          No cards yet — the section stays hidden on the homepage until you add one.
        </p>
      )}

      <ol className="space-y-3">
        {value.cards.map((card, i) => (
          <CardEditor
            key={card._key}
            index={i}
            card={card}
            isFirst={i === 0}
            isLast={i === value.cards.length - 1}
            onChange={(patch) => setCard(card._key, patch)}
            onMove={(dir) => move(i, dir)}
            onRemove={() => remove(i)}
          />
        ))}
      </ol>

      <button
        type="button"
        onClick={add}
        disabled={value.cards.length >= MAX_CARDS}
        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-3 py-2 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50 disabled:opacity-50"
      >
        <Plus className="h-4 w-4" /> Add card
      </button>
    </fieldset>
  );
}

function CardEditor({
  index, card, isFirst, isLast, onChange, onMove, onRemove,
}: {
  index: number; card: EditableCard; isFirst: boolean; isLast: boolean;
  onChange: (patch: Partial<FeaturedCard>) => void;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const upload = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { url } = await adminApi.upload<{ url: string }>('/homepage-sections/upload-image', fd, 'POST');
      onChange({ image: url });
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const iconBtn = 'grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30';

  return (
    <li className="rounded-lg border border-gray-200 bg-white p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Card {index + 1}</span>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => onMove(-1)} disabled={isFirst} className={iconBtn} title="Move up" aria-label={`Move card ${index + 1} up`}><ArrowUp className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={() => onMove(1)} disabled={isLast} className={iconBtn} title="Move down" aria-label={`Move card ${index + 1} down`}><ArrowDown className="h-3.5 w-3.5" /></button>
          <button type="button" onClick={onRemove} className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-red-50 hover:text-red-600" title="Remove card" aria-label={`Remove card ${index + 1}`}><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-[120px_1fr]">
        <div>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="group relative grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-lg border border-dashed border-gray-300 bg-gray-50 text-gray-400 transition hover:border-indigo-400 hover:text-indigo-500"
            aria-label={card.image ? `Replace image for card ${index + 1}` : `Upload image for card ${index + 1}`}
          >
            {card.image ? (
              <>
                <img src={preview(card.image)} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 bg-black/55 py-1 text-[11px] font-medium text-white opacity-0 transition group-hover:opacity-100">Replace</span>
              </>
            ) : (
              <span className="flex flex-col items-center gap-1 text-[11px]"><ImagePlus className="h-5 w-5" />Upload</span>
            )}
            {uploading && <span className="absolute inset-0 grid place-items-center bg-white/80 text-[11px] text-gray-600">Uploading…</span>}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}
          />
          {error && <p className="mt-1 text-[11px] text-red-600">{error}</p>}
        </div>

        <div className="space-y-2">
          <div>
            <label className="block text-xs font-medium text-gray-600">Title *</label>
            <input value={card.title} onChange={(e) => onChange({ title: e.target.value })} maxLength={120} className={input} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600">Description</label>
            <textarea value={card.description} onChange={(e) => onChange({ description: e.target.value })} maxLength={400} rows={2} className={input} />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600">Link (optional)</label>
            <input value={card.link} onChange={(e) => onChange({ link: e.target.value })} maxLength={300} placeholder="/collections or https://…" className={input} />
          </div>
        </div>
      </div>
    </li>
  );
}
