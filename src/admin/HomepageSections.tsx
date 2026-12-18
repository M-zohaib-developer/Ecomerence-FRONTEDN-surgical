import { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, Btn, Loading, ErrorBox, Empty, ConfirmDialog } from './components';
import FeaturedCollectionsEditor from './FeaturedCollectionsEditor';
import { FEATURED_KEY, parseFeaturedConfig, toEditable, fromEditable, validateFeaturedConfig, type EditableConfig } from '@/lib/featuredCollections';

interface Category { id: string; name: string }
interface Collection { id: string; name: string }
interface SectionRow {
  id: string; sectionKey: string; title: string; type: string;
  categoryId: string | null; collectionId: string | null;
  filterBadge: string | null; filterFeatured: boolean | null;
  maxProducts: number; enabled: boolean; sortOrder: number;
  config: string | null;
  category: { id: string; name: string } | null;
  collection: { id: string; name: string } | null;
}

const SECTION_TYPES = [
  { value: 'hero', label: 'Hero Banner' },
  { value: 'trusted_by', label: 'Trusted By' },
  { value: 'category_products', label: 'Category Products' },
  { value: 'featured', label: 'Featured / Badge Filter' },
  { value: 'collection', label: 'Collection Products' },
  { value: 'craft_story', label: 'Craft Story' },
  { value: 'stats', label: 'Stats Band' },
  { value: 'process', label: 'Our Process' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'gallery', label: 'Lifestyle Gallery' },
  { value: 'promises', label: 'Promises Bar' },
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'custom', label: 'Custom Block (e.g. Featured Collections)' },
];

/* Mirrors pages/Home.tsx: which rows the homepage actually renders. */
const RENDERED_TYPES = new Set(['hero', 'trusted_by', 'craft_story', 'testimonials', 'newsletter']);
const PRODUCT_TYPES  = new Set(['featured', 'category_products', 'collection']);
const isGrid = (s: SectionRow) => { try { return !!JSON.parse(s.config || '{}')?.showCategoryGrid; } catch { return false; } };
function homepageNote(s: SectionRow, firstProductId: string | undefined): string {
  if (RENDERED_TYPES.has(s.type)) return '';
  if (s.type === 'custom') return s.sectionKey === FEATURED_KEY ? '' : 'The homepage has no component for this custom block.';
  if (s.type === 'category_products' && isGrid(s)) return '';
  if (PRODUCT_TYPES.has(s.type)) return s.id === firstProductId ? '' : 'Only the first enabled product section appears (as the Bestselling carousel).';
  if (s.type === 'promises') return 'Its text (Website Content → Our Promises) appears inside Our Quality; this row itself is not displayed.';
  return 'This block is no longer on the homepage.';
}

export default function HomepageSections() {
  const [items, setItems] = useState<SectionRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<SectionRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<SectionRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok: boolean) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi.get<SectionRow[]>('/homepage-sections')
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    adminApi.get<Category[]>('/categories').then(setCategories).catch(() => {});
    adminApi.get<Collection[]>('/collections').then(setCollections).catch(() => {});
  }, []);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.del(`/homepage-sections/${deleting.id}`);
      showToast(`Deleted "${deleting.title}"`, true);
    } catch (e: any) { showToast(e.message, false); }
    setDeleting(null);
    load();
  };

  const handleToggle = async (section: SectionRow) => {
    try {
      await adminApi.put(`/homepage-sections/${section.id}`, { enabled: !section.enabled });
      showToast(`${section.title} ${section.enabled ? 'disabled' : 'enabled'}`, true);
      load();
    } catch (e: any) { showToast(e.message, false); }
  };

  const handleMove = async (index: number, dir: -1 | 1) => {
    const newItems = [...items];
    const target = index + dir;
    if (target < 0 || target >= newItems.length) return;
    [newItems[index], newItems[target]] = [newItems[target], newItems[index]];
    setItems(newItems);
    try {
      await adminApi.put('/homepage-sections/reorder', { order: newItems.map((s) => s.id) });
      showToast('Order updated', true);
    } catch (e: any) { showToast(e.message, false); load(); }
  };

  const handleSave = async (data: any) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.put(`/homepage-sections/${editing.id}`, data);
        showToast(`Updated "${data.title}"`, true);
      } else {
        await adminApi.post('/homepage-sections', data);
        showToast('Section created', true);
      }
      setEditing(null);
      setCreating(false);
      load();
    } catch (e: any) { showToast(e.message, false); }
    finally { setSaving(false); }
  };

  if (editing || creating) {
    return (
      <SectionForm
        item={editing}
        categories={categories}
        collections={collections}
        saving={saving}
        onSave={handleSave}
        onCancel={() => { setEditing(null); setCreating(false); }}
      />
    );
  }

  return (
    <>
      {toast && (
        <div className={`fixed top-4 right-4 z-[200] rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}
      <PageHeader title="Homepage Layout" subtitle="Control what appears on your homepage. Use arrows to reorder, the eye icon to show/hide sections, and the pencil to edit.">
        <Btn onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add Section</Btn>
      </PageHeader>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : items.length === 0 ? <Empty message="No sections configured" /> : (
        <div className="space-y-2">
          {items.map((s, i) => {
            const note = homepageNote(s, items.find((x) => x.enabled && PRODUCT_TYPES.has(x.type) && !isGrid(x))?.id);
            return (
            <div
              key={s.id}
              className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition ${
                s.enabled ? 'border-gray-200' : 'border-gray-200 opacity-50'
              }`}
            >
              <GripVertical className="h-4 w-4 text-gray-400 shrink-0" />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-gray-900 text-sm truncate">{s.title}</p>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-mono text-gray-500 uppercase">{s.type}</span>
                  {note && <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200" title={note}>Not shown on site</span>}
                </div>
                {note && <p className="mt-0.5 text-[11px] text-amber-700/80">{note}</p>}
                <p className="text-xs text-gray-500 mt-0.5">
                  {s.category ? `Category: ${s.category.name}` : ''}
                  {s.collection ? `Collection: ${s.collection.name}` : ''}
                  {s.filterBadge ? `Badge: ${s.filterBadge}` : ''}
                  {s.filterFeatured ? 'Featured products' : ''}
                  {s.sectionKey === FEATURED_KEY
                    ? `${parseFeaturedConfig(s.config).cards.length} collection card(s)`
                    : !s.category && !s.collection && !s.filterBadge && !s.filterFeatured ? `Key: ${s.sectionKey}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => handleMove(i, -1)} disabled={i === 0} className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30" title="Move up">
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleMove(i, 1)} disabled={i === items.length - 1} className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-30" title="Move down">
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => handleToggle(s)} className={`grid h-7 w-7 place-items-center rounded transition ${s.enabled ? 'text-green-600 hover:bg-green-50' : 'text-gray-400 hover:bg-gray-100'}`} title={s.enabled ? 'Disable' : 'Enable'}>
                  {s.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => setEditing(s)} className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-indigo-50 hover:text-indigo-600" title="Edit">
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => setDeleting(s)} className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-red-50 hover:text-red-600" title="Delete">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog open={!!deleting} title="Delete Section" message={`Delete "${deleting?.title}"? This cannot be undone.`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}

function SectionForm({ item, categories, collections, saving, onSave, onCancel }: {
  item: SectionRow | null;
  categories: Category[];
  collections: Collection[];
  saving: boolean;
  onSave: (data: any) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    sectionKey: item?.sectionKey ?? '',
    title: item?.title ?? '',
    type: item?.type ?? 'category_products',
    categoryId: item?.categoryId ?? '',
    collectionId: item?.collectionId ?? '',
    filterBadge: item?.filterBadge ?? '',
    filterFeatured: item?.filterFeatured ?? false,
    maxProducts: item?.maxProducts?.toString() ?? '12',
    enabled: item?.enabled ?? true,
    sortOrder: item?.sortOrder?.toString() ?? '0',
  });

  const set = (key: string, val: string | boolean) => setForm((f) => ({ ...f, [key]: val }));
  const isFeatured = form.sectionKey.trim() === FEATURED_KEY;
  const lockKey    = item?.sectionKey === FEATURED_KEY;   // the homepage finds this block by its key
  const [featured, setFeatured] = useState<EditableConfig>(() => toEditable(parseFeaturedConfig(item?.config ?? null)));
  const [formError, setFormError] = useState('');
  const isProducts = ['category_products', 'featured', 'collection'].includes(form.type);
  const needsCategory = form.type === 'category_products';
  const needsCollection = form.type === 'collection';
  const needsBadge = form.type === 'featured';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    let config: string | undefined;
    if (isFeatured) {
      const problem = validateFeaturedConfig(featured);
      if (problem) { setFormError(problem); return; }
      config = JSON.stringify(fromEditable(featured));
    }
    onSave({
      ...form,
      sectionKey: form.sectionKey.trim(),
      ...(isFeatured ? { type: 'custom', config } : {}),
      categoryId: form.categoryId || null,
      collectionId: form.collectionId || null,
      filterBadge: form.filterBadge || null,
      maxProducts: Number(form.maxProducts),
      sortOrder: Number(form.sortOrder),
    });
  };

  return (
    <div>
      <PageHeader title={item ? `Edit: ${item.title}` : 'New Section'}>
        <Btn variant="ghost" onClick={onCancel}>← Back</Btn>
      </PageHeader>
      <form onSubmit={handleSubmit} className={`${isFeatured ? 'max-w-2xl' : 'max-w-lg'} space-y-4 rounded-xl border border-gray-200 bg-white p-6`}>
        <div>
          <label className="block text-sm font-medium text-gray-700">Section Key *</label>
          <input value={form.sectionKey} onChange={(e) => set('sectionKey', e.target.value)} required placeholder="e.g. bestsellers"
            readOnly={lockKey}
            className={`mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none ${lockKey ? 'bg-gray-50 text-gray-500' : ''}`} />
          {!item && (
            <p className="mt-1 text-xs text-gray-500">Use <code className="font-mono">{FEATURED_KEY}</code> to create the Featured Surgical Collections block.</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Title *</label>
          <input value={form.title} onChange={(e) => set('title', e.target.value)} required
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Type</label>
          <select value={isFeatured ? 'custom' : form.type} onChange={(e) => set('type', e.target.value)} disabled={isFeatured}
            className="mt-1 disabled:bg-gray-50 disabled:text-gray-500 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            {SECTION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
        </div>
        {needsCategory && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
              <option value="">None (shows category grid)</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
        {needsCollection && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Collection</label>
            <select value={form.collectionId} onChange={(e) => set('collectionId', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
              <option value="">Select…</option>
              {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        )}
        {needsBadge && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700">Filter by Badge</label>
              <input value={form.filterBadge} onChange={(e) => set('filterBadge', e.target.value)} placeholder="e.g. Bestseller, New, Sale"
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.filterFeatured as boolean} onChange={(e) => set('filterFeatured', e.target.checked)} className="rounded border-gray-300 text-indigo-600" />
              Filter by Featured flag
            </label>
          </>
        )}
        {isFeatured && <FeaturedCollectionsEditor value={featured} onChange={setFeatured} />}
        <div className="grid gap-4 sm:grid-cols-2">
          {isProducts && !isFeatured && (
          <div>
            <label className="block text-sm font-medium text-gray-700">Max Products</label>
            <input type="number" value={form.maxProducts} onChange={(e) => set('maxProducts', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">Sort Order</label>
            <input type="number" value={form.sortOrder} onChange={(e) => set('sortOrder', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.enabled} onChange={(e) => set('enabled', e.target.checked)} className="rounded border-gray-300 text-indigo-600" />
          Enabled (visible on homepage)
        </label>
        {formError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
        <div className="flex gap-3 pt-2">
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : item ? 'Update' : 'Create'}</Btn>
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        </div>
      </form>
    </div>
  );
}
