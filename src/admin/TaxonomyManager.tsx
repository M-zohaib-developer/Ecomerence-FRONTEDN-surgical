/**
 * Admin → Categories and Admin → Collections.
 *
 * One screen for both (they have the same four fields): a list that shows
 * product counts and where each item appears on the website, a safe delete
 * dialog (products are never deleted), and a 3-step guided form.
 *
 * Same API and the same database fields as before:
 *   name · description (categories) / note (collections) · image · sortOrder
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertTriangle, ArrowUpRight, Check, CheckCircle2, ChevronLeft, ChevronRight, ExternalLink,
  Image as ImageIcon, Info, Link2, Pencil, Plus, Trash2, Upload, X,
} from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import { menuNote, MENU_NOTE_MAX } from '@/lib/useCatalog';
import { PageHeader, Btn, Loading, ErrorBox, Badge, Toast } from './components';

/* ═══════════════════════════════════════
   Types and per-screen wording
═══════════════════════════════════════ */
type Kind = 'category' | 'collection';
interface Counts { active: number; draft: number; archived: number; total: number }
interface Usage { id: string; title: string; enabled: boolean; visible?: boolean }
export interface TaxonomyRow {
  id: string; name: string; slug: string; image: string | null; sortOrder: number;
  description?: string | null; note?: string | null;
  productCounts: Counts; homepageRows: Usage[]; linkedFrom: Usage[]; homepageGridEnabled?: boolean;
}

interface KindConfig {
  kind: Kind;
  endpoint: '/categories' | '/collections';
  textField: 'description' | 'note';
  one: string;       // "category"
  One: string;       // "Category"
  Many: string;      // "Categories"
  subtitle: string;
  textLabel: string;
  textHint: string;
  textExample: string;
  namePlaceholder: string;
  nameExample: string;
  imageRatio: string;       // admin thumbnail shape
}

export const CATEGORY_CONFIG: KindConfig = {
  kind: 'category', endpoint: '/categories', textField: 'description',
  one: 'category', One: 'Category', Many: 'Categories',
  subtitle: 'The type of instrument. Every product belongs to exactly one category. Customers browse by category in the header menu, homepage, footer and Shop.',
  textLabel: 'Description',
  textHint: 'One or two sentences about this type of instrument.',
  textExample: 'Dissecting and operating scissors. Tungsten-carbide and stainless steel, straight and curved.',
  namePlaceholder: 'e.g. Scissors & Shears',
  nameExample: 'Short and plural works best: "Retractors", "Needle Holders".',
  imageRatio: '4 / 5',
};

export const COLLECTION_CONFIG: KindConfig = {
  kind: 'collection', endpoint: '/collections', textField: 'note',
  one: 'collection', One: 'Collection', Many: 'Collections',
  subtitle: 'A ready-made set for a discipline, such as a General Surgery Set. Optional: a product can be in one collection or none. Collections have their own page and appear in the header menu and Shop.',
  textLabel: 'Intro note',
  textHint: 'One or two sentences on who the set is for.',
  textExample: 'Essential instruments for general surgical procedures. Precision-crafted from German stainless steel.',
  namePlaceholder: 'e.g. Microsurgery Kit',
  nameExample: 'Name the set: "Orthopedic Collection", "Microsurgery Kit".',
  imageRatio: '4 / 3',
};

/* Limits the server enforces (upload middleware + column sizes). */
const NAME_MAX   = 100;
const TEXT_MAX   = 2000;
const TEXT_IDEAL = 200;   // banners and menus read best when short
const URL_MAX    = 500;
const IMG_TYPES  = /^image\/(jpeg|jpg|png|gif|webp)$/i;
const IMG_MAX_MB = 10;
const IMG_MIN_W  = 1000;  // below this the wide Shop banner looks soft
const HOME_TILES = 6;     // homepage "Shop by Specialty" shows the first 6
const FOOTER_MAX = 5;     // footer Shop column shows the first 5

const ZERO: Counts = { active: 0, draft: 0, archived: 0, total: 0 };

/* Same rule as the server (src/utils/slugify.js). */
function slugify(str: string) {
  return String(str).toLowerCase().trim().normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function imgSrc(url: string | null | undefined) {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  return `${API_BASE.replace('/api', '')}${url}`;
}

const shopPath = (cfg: KindConfig, slug: string) => `/shop?${cfg.kind}=${slug}`;
const textOf = (cfg: KindConfig, r: Partial<TaxonomyRow> | null) => (r?.[cfg.textField] ?? '') as string;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const fileSize = (b: number) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1)} MB`);

/** Storefront order: sortOrder, then A–Z (same as the API). */
function sortRows<T extends { sortOrder: number; name: string }>(rows: T[]) {
  return [...rows].sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

/** Where an item at this position appears on the website. */
function placements(cfg: KindConfig, index: number, gridEnabled: boolean): { label: string; on: boolean; why: string }[] {
  if (cfg.kind === 'category') {
    return [
      { label: 'Header menu',    on: true, why: 'All categories are listed under Shop → By Specialty.' },
      { label: 'Shop filter',    on: true, why: 'Listed in the Shop sidebar with its product count.' },
      { label: 'Homepage tiles', on: gridEnabled && index < HOME_TILES,
        why: !gridEnabled ? 'The "Shop by Specialty" block is switched off in Homepage Sections.'
          : index < HOME_TILES ? `Position ${index + 1} of the ${HOME_TILES} homepage tiles.` : `Only the first ${HOME_TILES} categories get a homepage tile.` },
      { label: 'Footer',         on: index < FOOTER_MAX,
        why: index < FOOTER_MAX ? `In the footer's Shop column (first ${FOOTER_MAX}).` : `Only the first ${FOOTER_MAX} categories are in the footer.` },
      { label: 'Product pages',  on: true, why: 'Breadcrumb link and "related products" on each of its products.' },
    ];
  }
  return [
    { label: 'Header menu',       on: true, why: 'All collections are listed under Shop → By Collection.' },
    { label: 'Collections page',  on: true, why: 'A row with image, intro note and up to 4 products.' },
    { label: 'Shop filter',       on: true, why: 'Listed in the Shop sidebar with its product count.' },
    { label: 'Menu featured card', on: index === 0,
      why: index === 0 ? 'The first collection is the default link of the menu\'s picture card.' : 'Only the first collection is the menu card\'s default link.' },
    { label: 'Product pages',     on: true, why: 'Small link above the product name.' },
  ];
}

/* ═══════════════════════════════════════
   List page
═══════════════════════════════════════ */
export default function TaxonomyManager({ cfg }: { cfg: KindConfig }) {
  const [items, setItems] = useState<TaxonomyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<TaxonomyRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<TaxonomyRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();
  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), ok ? 3500 : 6000);
  };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi.get<TaxonomyRow[]>(cfg.endpoint)
      .then((rows) => setItems(sortRows(rows)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [cfg.endpoint]);

  useEffect(() => { load(); }, [load]);

  const gridEnabled = cfg.kind === 'category' ? (items[0]?.homepageGridEnabled ?? true) : false;

  const handleSave = async (fd: FormData) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.upload(`${cfg.endpoint}/${editing.id}`, fd, 'PUT');
        showToast(`Saved "${fd.get('name')}"`, true);
      } else {
        await adminApi.upload(cfg.endpoint, fd, 'POST');
        showToast(`${cfg.One} "${fd.get('name')}" created`, true);
      }
      setEditing(null);
      setCreating(false);
      load();
    } catch (e: any) {
      showToast(e.message || 'Could not save. Please try again.', false);
    } finally {
      setSaving(false);
    }
  };

  if (editing || creating) {
    return (
      <>
        {toast && <Toast msg={toast.msg} ok={toast.ok} />}
        <TaxonomyForm
          cfg={cfg}
          item={editing}
          all={items}
          gridEnabled={gridEnabled}
          saving={saving}
          onSave={handleSave}
          onCancel={() => { setEditing(null); setCreating(false); }}
        />
      </>
    );
  }

  const emptyCount = items.filter((r) => r.productCounts.active === 0).length;

  return (
    <>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}
      <PageHeader title={cfg.Many} subtitle={cfg.subtitle}>
        <Btn onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add {cfg.One}</Btn>
      </PageHeader>

      <ExplainerBar cfg={cfg} />

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-gray-800">No {cfg.Many.toLowerCase()} yet</p>
          <p className="mt-1 text-xs text-gray-500">Add your first {cfg.one}, then assign products to it in Products.</p>
          <div className="mt-4"><Btn onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add {cfg.One}</Btn></div>
        </div>
      ) : (
        <>
          {emptyCount > 0 && (
            <p className="mb-3 flex items-center gap-1.5 text-xs text-amber-700">
              <AlertTriangle className="h-3.5 w-3.5" />
              {emptyCount} {emptyCount === 1 ? cfg.one : cfg.Many.toLowerCase()} {emptyCount === 1 ? 'has' : 'have'} no active products. Customers who open {emptyCount === 1 ? 'it' : 'them'} see an empty Shop page.
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((c, i) => (
              <ListCard
                key={c.id}
                cfg={cfg}
                row={c}
                index={i}
                gridEnabled={gridEnabled}
                onEdit={() => setEditing(c)}
                onDelete={() => setDeleting(c)}
              />
            ))}
          </div>
        </>
      )}

      {deleting && (
        <DeleteDialog
          cfg={cfg}
          item={deleting}
          others={items.filter((r) => r.id !== deleting.id)}
          onCancel={() => setDeleting(null)}
          onDone={(msg, ok) => { showToast(msg, ok); if (ok) { setDeleting(null); load(); } }}
        />
      )}
    </>
  );
}

function ExplainerBar({ cfg }: { cfg: KindConfig }) {
  return (
    <div className="mb-5 grid grid-cols-1 gap-3 rounded-lg border border-indigo-100 bg-indigo-50/50 p-4 text-xs text-gray-700 sm:grid-cols-2">
      <div className={cfg.kind === 'category' ? '' : 'opacity-70'}>
        <p className="font-semibold text-gray-900">Category: what the instrument is</p>
        <p className="mt-0.5">Required. Each product has exactly one, e.g. Scissors, Forceps, Retractors.</p>
      </div>
      <div className={cfg.kind === 'collection' ? '' : 'opacity-70'}>
        <p className="font-semibold text-gray-900">Collection: a curated set</p>
        <p className="mt-0.5">Optional. A product can be in one collection or none, e.g. General Surgery Set.</p>
      </div>
      <p className="sm:col-span-2 flex items-start gap-1.5 text-gray-600">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
        <span>
          To put a product in a {cfg.one}, open <b>Products → Edit</b> and choose it in Basic Information. Only <b>Active</b> products are visible to customers.
          {cfg.kind === 'collection' && <> The homepage <b>"Featured Surgical Collections"</b> cards are edited separately in <b>Homepage Sections</b>.</>}
        </span>
      </p>
    </div>
  );
}

function CountBadges({ counts }: { counts: Counts }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <Badge color={counts.active ? 'green' : 'gray'}>{counts.active} active</Badge>
      {counts.draft > 0 && <Badge color="yellow">{counts.draft} draft</Badge>}
      {counts.archived > 0 && <Badge color="gray">{counts.archived} archived</Badge>}
    </div>
  );
}

function EmptyNotice({ counts }: { counts: Counts }) {
  if (counts.active > 0) return null;
  const hidden = counts.draft + counts.archived;
  return (
    <p className="flex items-start gap-1.5 rounded-md bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
      {hidden === 0
        ? 'Empty: customers will see no products here.'
        : `No active products: ${plural(hidden, 'product')} ${hidden === 1 ? 'is' : 'are'} draft or archived, so hidden from customers.`}
    </p>
  );
}

function ListCard({ cfg, row, index, gridEnabled, onEdit, onDelete }: {
  cfg: KindConfig; row: TaxonomyRow; index: number; gridEnabled: boolean; onEdit: () => void; onDelete: () => void;
}) {
  const text = textOf(cfg, row);
  const places = placements(cfg, index, gridEnabled);
  return (
    <div className="flex min-w-0 flex-col rounded-lg border border-gray-200 bg-white p-4" data-testid="taxonomy-card">
      <div className="flex items-start gap-3">
        <div className="w-14 shrink-0 overflow-hidden rounded-md bg-gray-100" style={{ aspectRatio: cfg.imageRatio }}>
          {row.image
            ? <img src={imgSrc(row.image)} alt="" className="h-full w-full object-cover" />
            : <div className="grid h-full w-full place-items-center"><ImageIcon className="h-5 w-5 text-gray-400" /></div>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 font-medium leading-snug text-gray-900 [overflow-wrap:anywhere]">{row.name}</p>
            <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-semibold text-gray-500" title="Position in lists">#{index + 1}</span>
          </div>
          <p className="truncate font-mono text-[11px] text-gray-500" title="Web address">{shopPath(cfg, row.slug)}</p>
          {text
            ? <p className="mt-1 line-clamp-2 text-xs text-gray-600">{text}</p>
            : <p className="mt-1 text-xs italic text-gray-400">No {cfg.textLabel.toLowerCase()} yet</p>}
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <CountBadges counts={row.productCounts} />
        <EmptyNotice counts={row.productCounts} />
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]" aria-label="Where it shows">
          {places.map((p) => (
            <li key={p.label} title={p.why} className={`inline-flex items-center gap-1 ${p.on ? 'text-gray-700' : 'text-gray-400'}`}>
              {p.on ? <Check className="h-3 w-3 text-green-600" /> : <X className="h-3 w-3" />}{p.label}
            </li>
          ))}
          {row.homepageRows.filter((h) => h.visible).map((h) => (
            <li key={h.id} title="This homepage product carousel shows this item's products" className="inline-flex items-center gap-1 text-gray-700">
              <Check className="h-3 w-3 text-green-600" />Homepage carousel: {h.title}
            </li>
          ))}
          {row.linkedFrom.filter((h) => h.enabled).map((h) => (
            <li key={`l-${h.id}`} title="A homepage card or button links to this web address" className="inline-flex items-center gap-1 text-gray-700">
              <Link2 className="h-3 w-3 text-green-600" />Linked from: {h.title}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
        <Btn size="sm" variant="secondary" onClick={onEdit}><Pencil className="h-3 w-3" /> Edit</Btn>
        <a
          href={shopPath(cfg, row.slug)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        >
          <ExternalLink className="h-3 w-3" /> View on website
        </a>
        <span className="ml-auto">
          <Btn size="sm" variant="ghost" onClick={onDelete}><Trash2 className="h-3 w-3" /><span className="sr-only">Delete {row.name}</span></Btn>
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   Safe delete
═══════════════════════════════════════ */
function DeleteDialog({ cfg, item, others, onCancel, onDone }: {
  cfg: KindConfig; item: TaxonomyRow; others: TaxonomyRow[];
  onCancel: () => void; onDone: (msg: string, ok: boolean) => void;
}) {
  const [moveTo, setMoveTo] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const n = item.productCounts.total;
  const mustMove = cfg.kind === 'category' && n > 0;
  const target = others.find((o) => o.id === moveTo);
  const shownRows = item.homepageRows.filter((h) => h.visible);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !busy) onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  const confirm = async () => {
    setBusy(true);
    setError('');
    try {
      const q = moveTo ? `?moveTo=${encodeURIComponent(moveTo)}` : '';
      const res = await adminApi.del<{ message: string }>(`${cfg.endpoint}/${item.id}${q}`);
      onDone(res.message || `Deleted "${item.name}"`, true);
    } catch (e: any) {
      setError(e.message || 'Could not delete. Nothing was changed.');
      setBusy(false);
    }
  };

  const breakdown = [
    item.productCounts.active && `${item.productCounts.active} active`,
    item.productCounts.draft && `${item.productCounts.draft} draft`,
    item.productCounts.archived && `${item.productCounts.archived} archived`,
  ].filter(Boolean).join(', ');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4" onClick={() => !busy && onCancel()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="del-title"
        className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="del-title" className="text-base font-semibold text-gray-900 [overflow-wrap:anywhere]">Delete "{item.name}"?</h3>

        <div className="mt-3 space-y-3 text-sm text-gray-700">
          {n === 0 ? (
            <p>No products use this {cfg.one}. It will be removed from the {cfg.kind === 'category' ? 'header menu, homepage tiles, footer and Shop filter' : 'header menu, Collections page and Shop filter'}.</p>
          ) : mustMove ? (
            <>
              <p>
                <b>{plural(n, 'product')}</b> {n === 1 ? 'uses' : 'use'} this category ({breakdown}). Every product needs a category, so move them first.
              </p>
              {others.length === 0 ? (
                <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">There is no other category to move them to. Create another category first.</p>
              ) : (
                <label className="block">
                  <span className="text-xs font-medium text-gray-700">Move the {plural(n, 'product')} to <span className="text-red-500">*</span></span>
                  <select
                    value={moveTo}
                    onChange={(e) => setMoveTo(e.target.value)}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    aria-label="Move products to"
                  >
                    <option value="">Choose a category…</option>
                    {others.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.productCounts.total})</option>)}
                  </select>
                </label>
              )}
            </>
          ) : (
            <>
              <p><b>{plural(n, 'product')}</b> {n === 1 ? 'is' : 'are'} in this collection ({breakdown}). They stay in the shop with their category. They just leave this collection.</p>
              {others.length > 0 && (
                <label className="block">
                  <span className="text-xs font-medium text-gray-700">Optional: move them to another collection</span>
                  <select
                    value={moveTo}
                    onChange={(e) => setMoveTo(e.target.value)}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    aria-label="Move products to"
                  >
                    <option value="">No, leave them without a collection</option>
                    {others.map((o) => <option key={o.id} value={o.id}>{o.name} ({o.productCounts.total})</option>)}
                  </select>
                </label>
              )}
            </>
          )}

          {shownRows.length > 0 && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              The homepage carousel {shownRows.map((h) => `"${h.title}"`).join(', ')}{' '}
              {target ? <>will show <b>{target.name}</b> instead.</> : <>will stop showing products until you choose another {cfg.one} in Homepage Sections.</>}
            </p>
          )}
          {item.linkedFrom.length > 0 && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">
              {plural(item.linkedFrom.length, 'homepage section')} ({item.linkedFrom.map((h) => `"${h.title}"`).join(', ')}) link{item.linkedFrom.length === 1 ? 's' : ''} to <span className="break-all font-mono">{shopPath(cfg, item.slug)}</span>. That link will open an empty page. Update it in Homepage Sections.
            </p>
          )}

          <p className="flex items-start gap-1.5 rounded-md bg-green-50 px-3 py-2 text-xs text-green-800">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Products, their images, reviews and order history are never deleted.
          </p>

          {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <Btn variant="secondary" size="sm" onClick={onCancel} disabled={busy}>Cancel</Btn>
          <Btn variant="danger" size="sm" onClick={confirm} disabled={busy || (mustMove && !moveTo)}>
            {busy ? 'Working…' : moveTo ? `Move ${plural(n, 'product')} & delete` : `Delete ${cfg.one}`}
          </Btn>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   Guided form — 3 steps
═══════════════════════════════════════ */
type StepId = 'basics' | 'image' | 'review';
const STEPS: { id: StepId; title: string; hint: string }[] = [
  { id: 'basics', title: 'Name & Text',       hint: 'What customers see in menus, filters and banners' },
  { id: 'image',  title: 'Image',             hint: 'One picture, used in several places on the website' },
  { id: 'review', title: 'Position & Review', hint: 'Choose where it sits in lists, then save' },
];

type Issues = Record<StepId, { errors: string[]; warnings: string[] }>;

function TaxonomyForm({ cfg, item, all, gridEnabled, saving, onSave, onCancel }: {
  cfg: KindConfig; item: TaxonomyRow | null; all: TaxonomyRow[]; gridEnabled: boolean;
  saving: boolean; onSave: (fd: FormData) => void; onCancel: () => void;
}) {
  const isEdit = !!item;
  const others = useMemo(() => all.filter((r) => r.id !== item?.id), [all, item]);

  const [name, setName] = useState(item?.name ?? '');
  const [text, setText] = useState(textOf(cfg, item));
  const [sortOrder, setSortOrder] = useState(String(item?.sortOrder ?? (others.length ? Math.max(...others.map((o) => o.sortOrder)) + 1 : 0)));
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [changeSlug, setChangeSlug] = useState(false);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [step, setStep] = useState(0);
  const [furthest, setFurthest] = useState(isEdit ? STEPS.length - 1 : 0);
  const [shown, setShown] = useState<Set<StepId>>(new Set());
  const [dragOver, setDragOver] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  /* Image being previewed: new file, pasted URL, else the saved one. */
  const fileUrl = useMemo(() => (file ? URL.createObjectURL(file) : ''), [file]);
  useEffect(() => () => { if (fileUrl) URL.revokeObjectURL(fileUrl); }, [fileUrl]);
  const preview = fileUrl || imageUrl.trim() || (!removeImage && item?.image ? imgSrc(item.image) : '');

  useEffect(() => {
    setDims(null);
    if (!preview) return;
    const img = new window.Image();
    img.onload = () => setDims({ w: img.naturalWidth, h: img.naturalHeight });
    img.src = preview;
  }, [preview]);

  /* Web address */
  const nameSlug = slugify(name);
  const renamed = isEdit && !!nameSlug && nameSlug !== item!.slug;
  const slug = isEdit && !changeSlug ? item!.slug : nameSlug;

  /* Position preview */
  const sortNum = Number(sortOrder);
  const sortValid = sortOrder.trim() !== '' && Number.isInteger(sortNum);
  const ordered = useMemo(() => sortRows([
    ...others.map((o) => ({ id: o.id, name: o.name, sortOrder: o.sortOrder, self: false })),
    { id: item?.id ?? '__new', name: name.trim() || `New ${cfg.one}`, sortOrder: sortValid ? sortNum : 0, self: true },
  ]), [others, item, name, cfg.one, sortValid, sortNum]);
  const position = ordered.findIndex((r) => r.self);
  const places = placements(cfg, position, gridEnabled);

  /* Checks */
  const issues: Issues = useMemo(() => {
    const out: Issues = { basics: { errors: [], warnings: [] }, image: { errors: [], warnings: [] }, review: { errors: [], warnings: [] } };
    const n = name.trim();
    if (!n) out.basics.errors.push(`${cfg.One} name is required.`);
    else if (n.length > NAME_MAX) out.basics.errors.push(`Name must be ${NAME_MAX} characters or fewer.`);
    else if (!nameSlug) out.basics.errors.push('The name must contain at least one letter or number.');
    else {
      const dupName = others.find((o) => o.name.trim().toLowerCase() === n.toLowerCase());
      if (dupName) out.basics.errors.push(`A ${cfg.one} named "${dupName.name}" already exists.`);
      const dupSlug = others.find((o) => o.slug === slug);
      if (!dupName && dupSlug) out.basics.errors.push(`The web address "${slug}" is already used by "${dupSlug.name}". Choose a different name.`);
    }
    if (text.length > TEXT_MAX) out.basics.errors.push(`${cfg.textLabel} must be ${TEXT_MAX} characters or fewer.`);
    if (!text.trim()) out.basics.warnings.push(`No ${cfg.textLabel.toLowerCase()}: the Shop banner shows the standard shop text instead.`);
    else if (text.trim().length > TEXT_IDEAL) out.basics.warnings.push(`${cfg.textLabel} is long. Banners read best under ${TEXT_IDEAL} characters.`);

    if (file && !IMG_TYPES.test(file.type)) out.image.errors.push('This file type is not supported. Use JPG, PNG, WebP or GIF.');
    if (file && file.size > IMG_MAX_MB * 1024 * 1024) out.image.errors.push(`The image is larger than ${IMG_MAX_MB} MB.`);
    const u = imageUrl.trim();
    if (!file && u && !/^(https?:\/\/|\/)/i.test(u)) out.image.errors.push('Image URL must start with https://, http:// or /.');
    if (!file && u.length > URL_MAX) out.image.errors.push(`Image URL is too long (max ${URL_MAX} characters).`);
    if (!preview) out.image.warnings.push(cfg.kind === 'category'
      ? 'No image: the homepage tile shows only the name, and the Shop banner uses the standard picture.'
      : 'No image: the Collections page uses a default photo, and the Shop banner uses the standard picture.');
    if (dims && dims.w < IMG_MIN_W) out.image.warnings.push(`The image is ${dims.w} px wide. Use at least ${IMG_MIN_W} px so the wide Shop banner stays sharp.`);
    if (dims && dims.h > dims.w * 1.05) out.image.warnings.push('This is a portrait (tall) photo. The wide Shop banner will crop most of it. A landscape photo works everywhere.');

    if (!sortValid) out.review.errors.push('Position must be a whole number, e.g. 1, 2, 3.');
    return out;
  }, [name, nameSlug, slug, others, text, file, imageUrl, preview, dims, sortValid, cfg]);

  const allErrors = STEPS.flatMap((s, i) => issues[s.id].errors.map((msg) => ({ msg, stepIndex: i })));
  const current = STEPS[step];

  const goTo = (i: number) => { setStep(i); setFurthest((f) => Math.max(f, i)); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const canOpen = (i: number) => isEdit || i <= furthest;
  const stepState = (i: number) => {
    const id = STEPS[i].id;
    if (i === step) return 'current';
    if (shown.has(id) && issues[id].errors.length) return 'error';
    return i <= furthest ? 'done' : 'todo';
  };

  const next = () => {
    if (issues[current.id].errors.length) { setShown((s) => new Set(s).add(current.id)); return; }
    goTo(Math.min(step + 1, STEPS.length - 1));
  };

  const submit = () => {
    if (allErrors.length) {
      setShown(new Set(STEPS.map((s) => s.id)));
      goTo(allErrors[0].stepIndex);
      return;
    }
    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append(cfg.textField, text.trim());
    fd.append('sortOrder', String(sortNum));
    if (file) fd.append('image', file);
    else if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());
    else if (isEdit && removeImage) fd.append('removeImage', 'true');
    if (isEdit && renamed && changeSlug) fd.append('changeSlug', 'true');
    onSave(fd);
  };

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (current.id === 'review') submit(); else next();
  };

  const pickFile = (f: File | null | undefined) => {
    if (!f) return;
    setFile(f);
    setImageUrl('');
    setRemoveImage(false);
  };

  const errorsHere = shown.has(current.id) ? issues[current.id].errors : [];
  const warningsHere = issues[current.id].warnings;
  const label = (txt: string, req?: boolean, rec?: boolean) => (
    <span className="block text-xs font-medium text-gray-700">
      {txt} {req && <span className="text-red-500">*</span>}
      {rec && <span className="ml-1 rounded bg-gray-100 px-1 py-px text-[10px] font-normal text-gray-500">Recommended</span>}
    </span>
  );

  return (
    <div>
      <PageHeader title={isEdit ? `Edit ${cfg.one}: ${item!.name}` : `New ${cfg.one}`}>
        <Btn variant="ghost" size="sm" onClick={onCancel}>← Back to {cfg.Many.toLowerCase()}</Btn>
      </PageHeader>

      <form onSubmit={onFormSubmit} noValidate className="max-w-3xl">
        {/* ── Progress ── */}
        <nav aria-label={`${cfg.One} steps`} className="mb-4">
          <div className="sm:hidden">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-gray-800">{current.title}</span>
              <span className="text-gray-500">Step {step + 1} of {STEPS.length}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-gray-200">
              <div className="h-1.5 rounded-full bg-indigo-600 transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
          </div>
          <ol className="hidden sm:flex items-start">
            {STEPS.map((s, i) => {
              const st = stepState(i);
              const open = canOpen(i);
              return (
                <li key={s.id} className="flex flex-1 items-start last:flex-none">
                  <button
                    type="button"
                    onClick={() => open && goTo(i)}
                    disabled={!open}
                    aria-current={st === 'current' ? 'step' : undefined}
                    className="group flex flex-col items-center gap-1.5 text-center disabled:cursor-not-allowed"
                  >
                    <span className={`grid h-8 w-8 place-items-center rounded-full border-2 text-xs font-semibold transition-colors ${
                      st === 'current' ? 'border-indigo-600 bg-indigo-600 text-white'
                      : st === 'done'  ? 'border-indigo-600 bg-white text-indigo-600 group-hover:bg-indigo-50'
                      : st === 'error' ? 'border-red-500 bg-red-50 text-red-600'
                      : 'border-gray-300 bg-white text-gray-400'
                    }`}>
                      {st === 'done' ? <Check className="h-4 w-4" /> : st === 'error' ? '!' : i + 1}
                    </span>
                    <span className={`w-28 text-[11px] font-medium leading-tight ${
                      st === 'current' ? 'text-indigo-700' : st === 'error' ? 'text-red-600' : open ? 'text-gray-700' : 'text-gray-400'
                    }`}>{s.title}</span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className={`mt-4 h-0.5 flex-1 rounded ${i < furthest ? 'bg-indigo-600' : 'bg-gray-200'}`} />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-5">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-sm font-semibold text-gray-900">{step + 1}. {current.title}</h2>
            <p className="mt-0.5 text-[11px] text-gray-500">
              {current.hint}. Fields marked <span className="text-red-500">*</span> are required.
            </p>
          </div>

          {errorsHere.length > 0 && (
            <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              <p className="font-semibold">Please fix before continuing:</p>
              <ul className="mt-1 list-disc pl-4">{errorsHere.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
          )}

          {/* ── Step 1: Name & Text ── */}
          {current.id === 'basics' && (
            <>
              <label className="block">
                {label(`${cfg.One} name`, true)}
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={NAME_MAX + 20}
                  placeholder={cfg.namePlaceholder}
                  aria-invalid={shown.has('basics') && issues.basics.errors.length > 0}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <span className="mt-1 flex justify-between gap-3 text-[11px] text-gray-500">
                  <span>{cfg.nameExample} Shown in menus, the Shop filter and on product pages.</span>
                  <span className={name.trim().length > NAME_MAX ? 'text-red-600' : ''}>{name.trim().length}/{NAME_MAX}</span>
                </span>
              </label>

              {/* Web address */}
              <div className="rounded-md bg-gray-50 px-3 py-2.5 text-xs">
                <p className="font-medium text-gray-700">Web address</p>
                <p className="mt-0.5 break-all font-mono text-[12px] text-gray-900" data-testid="slug-preview">{slug ? shopPath(cfg, slug) : '—'}</p>
                {!isEdit && <p className="mt-0.5 text-[11px] text-gray-500">Created from the name. It stays the same if you rename this {cfg.one} later.</p>}
                {renamed && (
                  <div className="mt-2 space-y-1.5 border-t border-gray-200 pt-2">
                    <p className="text-[11px] text-gray-600">
                      {changeSlug
                        ? <>The address will change from <span className="break-all font-mono">{shopPath(cfg, item!.slug)}</span>.</>
                        : <>You renamed this {cfg.one}. The address stays <span className="break-all font-mono">{item!.slug}</span> so existing links keep working.</>}
                    </p>
                    <label className="flex items-start gap-2 text-[11px] text-gray-700">
                      <input type="checkbox" checked={changeSlug} onChange={(e) => setChangeSlug(e.target.checked)} className="mt-0.5" />
                      <span>Also change the web address to <span className="break-all font-mono">{nameSlug}</span></span>
                    </label>
                    {changeSlug && (
                      <p className="flex items-start gap-1.5 rounded bg-amber-50 px-2 py-1.5 text-[11px] text-amber-800">
                        <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                        <span>
                          Old links will open an empty Shop page: bookmarks, links customers shared, search results
                          {item!.linkedFrom.length > 0 && <>, and {plural(item!.linkedFrom.length, 'homepage section')} ({item!.linkedFrom.map((h) => `"${h.title}"`).join(', ')})</>}.
                          The header, footer and homepage tiles update by themselves.
                        </span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              <label className="block">
                {label(cfg.textLabel, false, true)}
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={3}
                  placeholder={`e.g. ${cfg.textExample}`}
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <span className="mt-1 flex justify-between gap-3 text-[11px] text-gray-500">
                  <span>{cfg.textHint}</span>
                  <span className={text.trim().length > TEXT_IDEAL ? 'text-amber-600' : ''}>{text.trim().length}/{TEXT_IDEAL}</span>
                </span>
              </label>

              <WhereTextShows cfg={cfg} slug={slug} name={name.trim() || `${cfg.One} name`} text={text} />
            </>
          )}

          {/* ── Step 2: Image ── */}
          {current.id === 'image' && (
            <>
              <div className="rounded-md border border-indigo-100 bg-indigo-50/50 px-3 py-2.5 text-[11px] text-gray-700">
                <p className="font-semibold text-gray-900">Image requirements</p>
                <ul className="mt-1 grid grid-cols-1 gap-x-4 gap-y-0.5 sm:grid-cols-2">
                  <li>• Formats: JPG, PNG, WebP or GIF, up to {IMG_MAX_MB} MB</li>
                  <li>• Best: <b>1600 × 1200 px landscape</b> (at least {IMG_MIN_W} px wide)</li>
                  <li>• Keep the instrument in the centre with plain space around it</li>
                  <li>• Each place crops it differently. Check the previews below</li>
                  <li className="sm:col-span-2">• We automatically resize to 1200 px and convert to WebP for fast loading</li>
                </ul>
              </div>

              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); pickFile(e.dataTransfer.files?.[0]); }}
                onClick={() => fileInput.current?.click()}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.current?.click(); } }}
                role="button"
                tabIndex={0}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed px-4 py-6 text-center transition-colors ${
                  dragOver ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
                }`}
              >
                <Upload className="h-5 w-5 text-gray-400" />
                <p className="mt-1.5 max-w-full text-sm font-medium text-gray-700 [overflow-wrap:anywhere]">{file ? file.name : 'Drag a photo here, or click to choose'}</p>
                <p className="text-[11px] text-gray-500">
                  {file ? `${fileSize(file.size)}${dims ? ` · ${dims.w} × ${dims.h} px` : ''}` : 'JPG, PNG, WebP or GIF'}
                </p>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="hidden"
                  data-testid="image-input"
                  onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ''; }}
                />
              </div>

              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 shrink-0 text-gray-500" />
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => { setImageUrl(e.target.value); if (e.target.value) { setFile(null); setRemoveImage(false); } }}
                  placeholder="Or paste an image link (https://… or /uploads/…)"
                  className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                {(file || imageUrl) && (
                  <Btn size="sm" variant="ghost" onClick={() => { setFile(null); setImageUrl(''); }}>
                    <X className="h-3 w-3" /> {isEdit && item?.image ? 'Keep the current image' : 'Clear'}
                  </Btn>
                )}
                {isEdit && item?.image && !file && !imageUrl && (
                  removeImage
                    ? <Btn size="sm" variant="secondary" onClick={() => setRemoveImage(false)}>Undo remove</Btn>
                    : <Btn size="sm" variant="ghost" onClick={() => setRemoveImage(true)}><Trash2 className="h-3 w-3" /> Remove image</Btn>
                )}
                {removeImage && <span className="text-amber-700">The image will be removed when you save.</span>}
                {dims && !file && <span className="text-gray-500">{dims.w} × {dims.h} px</span>}
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-gray-700">Preview: how customers will see it</p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
                  {cfg.kind === 'category'
                    ? <HomeTilePreview src={preview} name={name.trim() || 'Category name'} index={position} />
                    : <CollectionsPagePreview src={preview} name={name.trim() || 'Collection name'} text={text} index={position} />}
                  <ShopBannerPreview src={preview} name={name.trim() || `${cfg.One} name`} text={text} kind={cfg.kind} />
                </div>
              </div>
            </>
          )}

          {/* ── Step 3: Position & Review ── */}
          {current.id === 'review' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                <label className="block">
                  {label('Position number', true)}
                  <input
                    type="number"
                    step={1}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                  <span className="mt-1 block text-[11px] text-gray-500">Lower numbers come first. Equal numbers are sorted A–Z.</span>
                </label>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-700">Order on the website</p>
                  <ol className="mt-1 overflow-hidden rounded-md border border-gray-200 text-xs" data-testid="order-preview">
                    {ordered.map((r, i) => (
                      <li key={r.id} className={`flex items-start gap-2 border-b border-gray-100 px-2.5 py-2 last:border-b-0 ${r.self ? 'bg-indigo-50 font-semibold text-indigo-800' : 'text-gray-700'}`}>
                        <span className="w-5 shrink-0 text-right leading-5 text-gray-400">{i + 1}</span>
                        <span className="min-w-0 flex-1 break-words leading-5 [overflow-wrap:anywhere]">
                          {r.name}
                          {r.self && <span className="ml-1.5 inline-block rounded bg-indigo-600 px-1.5 py-px align-middle text-[10px] font-medium text-white">this one</span>}
                        </span>
                        <span className="flex shrink-0 flex-wrap items-center justify-end gap-1 pt-0.5">
                          <span className="text-[10px] text-gray-400" title="Position number">{r.sortOrder}</span>
                          {cfg.kind === 'category' && i < HOME_TILES && gridEnabled && <span className="rounded bg-green-100 px-1 text-[10px] font-normal text-green-700">Home</span>}
                          {cfg.kind === 'category' && i < FOOTER_MAX && <span className="rounded bg-blue-100 px-1 text-[10px] font-normal text-blue-700">Footer</span>}
                          {cfg.kind === 'collection' && i === 0 && <span className="rounded bg-green-100 px-1 text-[10px] font-normal text-green-700">Menu card</span>}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-gray-700">Where it will appear</p>
                <ul className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2" data-testid="placements">
                  {places.map((p) => (
                    <li key={p.label} className={`flex items-start gap-1.5 text-[11px] ${p.on ? 'text-gray-700' : 'text-gray-400'}`}>
                      {p.on ? <Check className="mt-0.5 h-3 w-3 shrink-0 text-green-600" /> : <X className="mt-0.5 h-3 w-3 shrink-0" />}
                      <span><b className="font-medium">{p.label}:</b> {p.why}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-md border border-gray-200 px-3 py-2.5 text-xs">
                <p className="font-medium text-gray-700">Products</p>
                {isEdit ? (
                  <div className="mt-1.5 space-y-1.5">
                    <CountBadges counts={item!.productCounts} />
                    <EmptyNotice counts={item!.productCounts} />
                  </div>
                ) : (
                  <p className="mt-1 flex items-start gap-1.5 text-[11px] text-amber-800">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                    A new {cfg.one} starts empty. Until you add products, customers who open it see "No instruments match".
                  </p>
                )}
                <p className="mt-1.5 text-[11px] text-gray-500">To add products: <b>Products → Edit a product → Basic Information → {cfg.One}</b>. Only Active products are shown to customers.</p>
              </div>

              {/* Summary */}
              <section className="rounded-md border border-gray-200">
                <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-3 py-1.5">
                  <h3 className="text-xs font-semibold text-gray-800">Summary</h3>
                </div>
                <dl className="divide-y divide-gray-100 text-xs">
                  <SummaryRow label="Name" value={name.trim()} onEdit={() => goTo(0)} />
                  <SummaryRow label="Web address" value={slug ? shopPath(cfg, slug) : ''} mono onEdit={() => goTo(0)} />
                  <SummaryRow label={cfg.textLabel} value={text.trim()} onEdit={() => goTo(0)} />
                  <SummaryRow
                    label="Image"
                    value={preview ? (file ? file.name : imageUrl ? 'Image link' : 'Current image') : removeImage ? 'Will be removed' : ''}
                    thumb={preview}
                    onEdit={() => goTo(1)}
                  />
                  <SummaryRow label="Position" value={sortValid ? `${position + 1} of ${ordered.length} (number ${sortNum})` : ''} />
                </dl>
              </section>

              {allErrors.length > 0 && (
                <div role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  <p className="font-semibold">Fix these before saving:</p>
                  <ul className="mt-1 space-y-0.5">
                    {allErrors.map((e) => (
                      <li key={e.msg}>
                        <button type="button" className="text-left underline" onClick={() => { setShown((s) => new Set(s).add(STEPS[e.stepIndex].id)); goTo(e.stepIndex); }}>
                          {STEPS[e.stepIndex].title}: {e.msg}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {warningsHere.length > 0 && (
            <ul className="space-y-1">
              {warningsHere.map((w) => (
                <li key={w} className="flex items-start gap-1.5 text-[11px] text-amber-700">
                  <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />{w}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {step > 0
            ? <Btn variant="secondary" onClick={() => goTo(step - 1)}><ChevronLeft className="h-3.5 w-3.5" /> Back</Btn>
            : <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {step > 0 && <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>}
            {current.id !== 'review' && (
              isEdit
                ? <Btn variant="secondary" onClick={next}>Next <ChevronRight className="h-3.5 w-3.5" /></Btn>
                : <Btn type="submit">Next: {STEPS[step + 1].title} <ChevronRight className="h-3.5 w-3.5" /></Btn>
            )}
            {(isEdit || current.id === 'review') && (
              <Btn
                type={current.id === 'review' ? 'submit' : 'button'}
                onClick={current.id === 'review' ? undefined : submit}
                disabled={saving || (current.id === 'review' && allErrors.length > 0)}
              >
                {saving ? 'Saving…' : isEdit ? 'Save changes' : `Create ${cfg.one}`}
              </Btn>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}

function SummaryRow({ label, value, mono, thumb, onEdit }: { label: string; value: string; mono?: boolean; thumb?: string; onEdit?: () => void }) {
  return (
    <div className="flex items-start gap-3 px-3 py-2">
      <dt className="w-24 shrink-0 text-gray-500 sm:w-28">{label}</dt>
      <dd className={`flex min-w-0 flex-1 items-start gap-2 ${value ? 'text-gray-900' : 'italic text-gray-400'} ${mono ? 'break-all font-mono' : ''}`}>
        {thumb && <img src={thumb} alt="" className="h-8 w-8 shrink-0 rounded object-cover" />}
        <span className="min-w-0 break-words [overflow-wrap:anywhere]">{value || 'Not set'}</span>
      </dd>
      {onEdit && <button type="button" onClick={onEdit} className="text-[11px] font-medium text-indigo-600 hover:underline">Edit</button>}
    </div>
  );
}

/* ═══════════════════════════════════════
   Live previews (simplified copies of the storefront blocks)
═══════════════════════════════════════ */
function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <figure className="min-w-0">
      {children}
      <figcaption className="mt-1 text-[10px] font-medium uppercase tracking-wide text-gray-500">{title}</figcaption>
    </figure>
  );
}

function WhereTextShows({ cfg, slug, name, text }: { cfg: KindConfig; slug: string; name: string; text: string }) {
  const line = menuNote(slug, text);
  const first = text.trim().split(/(?<=[.!?])\s/)[0]?.replace(/\.$/, '') ?? '';
  const usesOwn = !!first && first.length <= MENU_NOTE_MAX;
  return (
    <div className="rounded-md border border-gray-200 p-3 text-[11px] text-gray-600">
      <p className="font-medium text-gray-700">Where this text shows</p>
      <ul className="mt-1 space-y-0.5">
        <li>• <b>Shop banner</b> when customers open this {cfg.one}</li>
        {cfg.kind === 'collection' && <li>• <b>Collections page</b>, under the collection name</li>}
        <li>• <b>Header menu</b>: the first sentence, if it is {MENU_NOTE_MAX} characters or fewer</li>
      </ul>
      <div className="mt-2 rounded bg-[#0b1a33] px-3 py-2" data-testid="menu-preview">
        <p className="text-[10px] uppercase tracking-wider text-white/40">Header menu preview</p>
        <p className="mt-1 text-[13px] text-white [overflow-wrap:anywhere]">{name}</p>
        <p className="text-[11px] text-white/60">{line || '—'}</p>
      </div>
      <p className="mt-1 text-[10px] text-gray-500">
        {usesOwn ? 'The menu uses your first sentence.'
          : first ? `Your first sentence is ${first.length} characters, too long for the menu, so a short built-in line is used${line ? '' : ' (none for this item)'}.`
          : 'Nothing written yet, so the menu uses a short built-in line if there is one.'}
      </p>
    </div>
  );
}

function HomeTilePreview({ src, name, index }: { src: string; name: string; index: number }) {
  const n = String(Math.max(index, 0) + 1).padStart(2, '0');
  return (
    <PreviewFrame title="Homepage tile (4:5)">
      <div className="relative w-40 overflow-hidden rounded-xl bg-gray-200" style={{ aspectRatio: '4 / 5' }} data-testid="preview-tile">
        {src && <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1a33]/85 via-[#0b1a33]/20 to-transparent" />
        <span className="absolute left-2 top-2 rounded-full border border-white/25 bg-white/10 px-1.5 py-px font-mono text-[8px] text-white">{n}</span>
        <div className="absolute inset-x-2 bottom-2 flex items-end justify-between gap-1 text-white">
          <span className="min-w-0 line-clamp-3 text-[12px] font-medium leading-tight [overflow-wrap:anywhere]">{name}</span>
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15"><ArrowUpRight className="h-3 w-3" /></span>
        </div>
      </div>
    </PreviewFrame>
  );
}

function CollectionsPagePreview({ src, name, text, index }: { src: string; name: string; text: string; index: number }) {
  const n = String(Math.max(index, 0) + 1).padStart(2, '0');
  return (
    <PreviewFrame title="Collections page (4:3)">
      <div className="w-52" data-testid="preview-collection">
        <div className="relative overflow-hidden rounded-lg bg-gray-200" style={{ aspectRatio: '4 / 3' }}>
          <img src={src || imgSrc('/uploads/library/instrument-tray-gauze.webp')} alt="" className="absolute inset-0 h-full w-full object-cover" />
          {!src && <span className="absolute bottom-1 left-1 rounded bg-black/50 px-1 text-[9px] text-white">default photo</span>}
        </div>
        <p className="mt-1.5 font-mono text-[9px] text-gray-400">{n}</p>
        <p className="line-clamp-2 text-[13px] font-medium text-gray-900 [overflow-wrap:anywhere]">{name}</p>
        <p className="line-clamp-2 text-[10px] text-gray-500">{text.trim() || 'Intro note appears here.'}</p>
      </div>
    </PreviewFrame>
  );
}

function ShopBannerPreview({ src, name, text, kind }: { src: string; name: string; text: string; kind: Kind }) {
  const bg = src || imgSrc('/uploads/library/forceps-sterile-packs.webp');
  return (
    <PreviewFrame title="Shop banner (wide)">
      <div className="relative h-36 w-full overflow-hidden rounded-lg bg-[#0b1a33] sm:h-40" data-testid="preview-banner">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url('${bg}')` }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, #0b1a33 0%, rgba(11,26,51,0.92) 38%, rgba(11,26,51,0.55) 68%, rgba(11,26,51,0) 100%)' }} />
        <div className="relative z-10 flex h-full flex-col justify-center px-4 py-3">
          <p className="truncate font-mono text-[8px] uppercase tracking-widest text-white/55">Home › Shop › {name}</p>
          <p className="mt-1 line-clamp-2 max-w-[75%] text-[16px] font-medium leading-tight text-white [overflow-wrap:anywhere]">{name}</p>
          <p className="mt-0.5 line-clamp-2 max-w-[60%] text-[10px] text-white/70">
            {text.trim() || 'precision-crafted from medical-grade stainless steel · ISO 13485 certified.'}
          </p>
        </div>
        {!src && <span className="absolute bottom-1 right-1 rounded bg-black/50 px-1 text-[9px] text-white">standard shop picture</span>}
      </div>
      <p className="mt-1 text-[10px] text-gray-500">
        {kind === 'collection' ? 'Shown when a customer opens this collection.' : 'Shown when a customer opens this category (a selected collection\'s picture wins).'}
      </p>
    </PreviewFrame>
  );
}
