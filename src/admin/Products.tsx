import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Copy, Image as ImageIcon, Link2, Pencil, Plus, Trash2, Upload,
} from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import {
  PageHeader, SearchInput, Btn, Loading, ErrorBox, Empty,
  Pagination, Badge, ConfirmDialog, BulkActionBar, Toast,
} from './components';

interface ImageDetail { id: string; url: string; isPrimary: boolean }
interface ProductRow {
  id: string; slug: string; name: string; category: string | null;
  collection: string | null; price: number; compareAtPrice: number | null;
  stock: number; status: string; featured: boolean; badge: string | null;
  images: string[]; imageDetails?: ImageDetail[];
  shortDescription: string; description: string; material: string;
  dimensions: string; finish: string; care: string;
  sku: string | null; metaTitle: string | null; metaDescription: string | null;
  categoryId?: string; collectionId?: string;
  rating: number; reviewCount: number; sortOrder: number;
}
interface Category   { id: string; name: string }
interface Collection { id: string; name: string }

function imgSrc(url: string) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_BASE.replace('/api', '')}${url}`;
}

const STATUS_TABS = ['all', 'active', 'draft', 'archived'] as const;

export default function Products() {
  const [products, setProducts]       = useState<ProductRow[]>([]);
  const [total, setTotal]             = useState(0);
  const [page, setPage]               = useState(1);
  const [q, setQ]                     = useState('');
  const [statusTab, setStatusTab]     = useState<string>('all');
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [categories, setCategories]   = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [editing, setEditing]         = useState<ProductRow | null>(null);
  const [creating, setCreating]       = useState(false);
  const [deleting, setDeleting]       = useState<ProductRow | null>(null);
  const [saving, setSaving]           = useState(false);
  const [selected, setSelected]       = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction]   = useState('');
  const [toast, setToast]             = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    setSelected(new Set());
    const params = new URLSearchParams({ page: String(page), limit: '20', q: encodeURIComponent(q) });
    if (statusTab !== 'all') params.set('status', statusTab);
    adminApi.get<{ products: ProductRow[]; total: number }>(`/products?${params}`)
      .then((d) => { setProducts(d.products); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, q, statusTab]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    adminApi.get<Category[]>('/categories').then(setCategories).catch(() => {});
    adminApi.get<Collection[]>('/collections').then(setCollections).catch(() => {});
  }, []);

  /* ── Selection helpers ── */
  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const selectAll  = () => setSelected(new Set(products.map((p) => p.id)));
  const clearSelect = () => setSelected(new Set());

  /* ── Bulk action ── */
  const handleBulk = async () => {
    if (!bulkAction || selected.size === 0) return;
    const ids = Array.from(selected);
    try {
      if (bulkAction === 'delete') {
        const r = await adminApi.post<{ deleted: number; skipped: number }>(
          '/products/bulk',
          { action: 'delete', ids },
        );
        showToast(
          `Deleted ${r.deleted}${r.skipped ? `, skipped ${r.skipped} (in orders)` : ''}`,
          true,
        );
      } else {
        await adminApi.post('/products/bulk', { action: 'setStatus', ids, value: bulkAction });
        showToast(`Set ${ids.length} products to "${bulkAction}"`, true);
      }
    } catch (e: any) {
      showToast(e.message, false);
    }
    clearSelect();
    load();
  };

  /* ── Single delete ── */
  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.del(`/products/${deleting.id}`);
      showToast(`Deleted "${deleting.name}"`, true);
    } catch (e: any) {
      showToast(e.message, false);
    }
    setDeleting(null);
    load();
  };

  /* ── Duplicate ── */
  const handleDuplicate = async (p: ProductRow) => {
    try {
      await adminApi.post(`/products/${p.id}/duplicate`);
      showToast(`Duplicated "${p.name}"`, true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    }
  };

  /* ── Save (create / update) ── */
  const handleSave = async (form: FormData) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.upload(`/products/${editing.id}`, form, 'PUT');
        showToast(`Updated "${editing.name}"`, true);
      } else {
        await adminApi.upload('/products', form, 'POST');
        showToast('Product created', true);
      }
      setEditing(null);
      setCreating(false);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    } finally {
      setSaving(false);
    }
  };

  if (editing || creating) {
    return (
      <ProductForm
        product={editing}
        categories={categories}
        collections={collections}
        saving={saving}
        onSave={handleSave}
        onCancel={() => { setEditing(null); setCreating(false); }}
        toast={toast}
      />
    );
  }

  return (
    <>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}

      <PageHeader title="Products">
        <Btn onClick={() => setCreating(true)}>
          <Plus className="h-3.5 w-3.5" /> Add Product
        </Btn>
      </PageHeader>

      {/* Status tabs */}
      <div className="mb-3 flex gap-0.5 border-b border-gray-200">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => { setStatusTab(tab); setPage(1); }}
            className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors border-b-2 -mb-px ${
              statusTab === tab
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search + bulk action */}
      <div className="mb-3 flex flex-wrap gap-2 items-center">
        <div className="w-56">
          <SearchInput
            value={q}
            onChange={(v) => { setQ(v); setPage(1); }}
            placeholder="Search products…"
          />
        </div>
        {selected.size > 0 && (
          <div className="flex items-center gap-2 ml-auto">
            <select
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value)}
              className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Bulk action…</option>
              <option value="active">Set Active</option>
              <option value="draft">Set Draft</option>
              <option value="archived">Set Archived</option>
              <option value="delete">Delete selected</option>
            </select>
            <Btn
              size="sm"
              variant={bulkAction === 'delete' ? 'danger' : 'primary'}
              disabled={!bulkAction}
              onClick={handleBulk}
            >
              Apply
            </Btn>
          </div>
        )}
      </div>

      {/* Bulk bar */}
      <BulkActionBar
        selected={selected.size}
        total={total}
        onSelectAll={selectAll}
        onClear={clearSelect}
      />

      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : loading ? (
        <Loading />
      ) : products.length === 0 ? (
        <Empty message="No products found" />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                <th className="px-3 py-2.5 w-8">
                  <input
                    type="checkbox"
                    checked={selected.size === products.length && products.length > 0}
                    onChange={(e) => e.target.checked ? selectAll() : clearSelect()}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                </th>
                <th className="px-3 py-2.5 w-10" />
                <th className="px-3 py-2.5">Name</th>
                <th className="px-3 py-2.5 hidden md:table-cell">SKU</th>
                <th className="px-3 py-2.5">Price</th>
                <th className="px-3 py-2.5">Stock</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.map((p) => (
                <tr
                  key={p.id}
                  className={`hover:bg-gray-50 ${selected.has(p.id) ? 'bg-indigo-50/40' : ''}`}
                >
                  <td className="px-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={selected.has(p.id)}
                      onChange={() => toggleSelect(p.id)}
                      className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    {p.images[0] ? (
                      <img
                        src={imgSrc(p.images[0])}
                        alt=""
                        className="h-9 w-9 rounded-md object-cover"
                      />
                    ) : (
                      <div className="grid h-9 w-9 place-items-center rounded-md bg-gray-100">
                        <ImageIcon className="h-3.5 w-3.5 text-gray-400" />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="text-xs font-medium text-gray-900 leading-tight">{p.name}</p>
                    {p.badge && (
                      <Badge color="indigo">{p.badge}</Badge>
                    )}
                  </td>
                  <td className="px-3 py-2.5 hidden md:table-cell">
                    <span className="font-mono text-[11px] text-gray-500">
                      {p.sku || <span className="text-gray-300">—</span>}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-xs font-medium">
                    ${Number(p.price).toFixed(2)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className={`text-xs font-medium ${p.stock <= 5 ? 'text-red-600' : 'text-gray-700'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge
                      color={
                        p.status === 'active' ? 'green'
                        : p.status === 'draft' ? 'yellow'
                        : 'gray'
                      }
                    >
                      {p.status}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-0.5">
                      <button
                        onClick={() => setEditing(p)}
                        title="Edit"
                        className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDuplicate(p)}
                        title="Duplicate"
                        className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleting(p)}
                        title="Delete"
                        className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />
      <ConfirmDialog
        open={!!deleting}
        title="Delete Product"
        message={`Delete "${deleting?.name}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

/* ═══════════════════════════════════════
   Product Form
═══════════════════════════════════════ */
function ProductForm({
  product, categories, collections, saving, onSave, onCancel, toast,
}: {
  product: ProductRow | null;
  categories: Category[];
  collections: Collection[];
  saving: boolean;
  onSave: (f: FormData) => void;
  onCancel: () => void;
  toast: { msg: string; ok: boolean } | null;
}) {
  const [form, setForm] = useState({
    name:             product?.name             ?? '',
    categoryId:       product?.categoryId       ?? (categories[0]?.id || ''),
    collectionId:     product?.collectionId     ?? '',
    price:            product?.price?.toString() ?? '',
    compareAtPrice:   product?.compareAtPrice?.toString() ?? '',
    shortDescription: product?.shortDescription ?? '',
    description:      product?.description      ?? '',
    material:         product?.material         ?? '',
    dimensions:       product?.dimensions       ?? '',
    finish:           product?.finish           ?? '',
    care:             product?.care             ?? '',
    sku:              product?.sku              ?? '',
    metaTitle:        product?.metaTitle        ?? '',
    metaDescription:  product?.metaDescription  ?? '',
    badge:            product?.badge            ?? '',
    stock:            product?.stock?.toString() ?? '0',
    sortOrder:        product?.sortOrder?.toString() ?? '0',
    status:           product?.status           ?? 'active',
    featured:         product?.featured         ?? false,
  });
  const [files, setFiles]             = useState<File[]>([]);
  const [imageUrls, setImageUrls]     = useState<string[]>([]);
  const [urlInput, setUrlInput]       = useState('');
  const [existingImages, setExistingImages] = useState<ImageDetail[]>(
    product?.imageDetails ?? [],
  );
  const [removingId, setRemovingId]   = useState<string | null>(null);
  const [activeTab, setActiveTab]     = useState<'basic' | 'details' | 'seo' | 'images'>('basic');
  const fileRef = useRef<HTMLInputElement>(null);

  const set = (key: string, val: string | boolean) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleRemoveExisting = async (imageId: string) => {
    if (!product) return;
    setRemovingId(imageId);
    try {
      await adminApi.del(`/products/${product.id}/images/${imageId}`);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err: any) {
      alert('Failed to remove image: ' + err.message);
    } finally {
      setRemovingId(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) fd.append(k, String(v));
    });
    files.forEach((f) => fd.append('images', f));
    if (imageUrls.length > 0) fd.append('imageUrls', JSON.stringify(imageUrls));
    onSave(fd);
  };

  /* Shared input renderer */
  const field = (
    label: string, key: string,
    opts?: { type?: string; textarea?: boolean; rows?: number; required?: boolean; placeholder?: string },
  ) => (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">
        {label}{opts?.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {opts?.textarea ? (
        <textarea
          value={(form as any)[key]}
          onChange={(e) => set(key, e.target.value)}
          rows={opts.rows ?? 3}
          placeholder={opts.placeholder}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
        />
      ) : (
        <input
          type={opts?.type ?? 'text'}
          value={(form as any)[key]}
          onChange={(e) => set(key, e.target.value)}
          required={opts?.required}
          placeholder={opts?.placeholder}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        />
      )}
    </div>
  );

  const TABS = [
    { id: 'basic',   label: 'Basic' },
    { id: 'details', label: 'Details' },
    { id: 'seo',     label: 'SEO & Meta' },
    { id: 'images',  label: 'Images' },
  ] as const;

  return (
    <div>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}
      <PageHeader title={product ? `Edit: ${product.name}` : 'New Product'}>
        <Btn variant="ghost" size="sm" onClick={onCancel}>← Back</Btn>
      </PageHeader>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        {/* Tab nav */}
        <div className="mb-4 flex gap-0.5 border-b border-gray-200">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4">

          {/* ── Basic tab ── */}
          {activeTab === 'basic' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {field('Product Name', 'name', { required: true })}
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => set('categoryId', e.target.value)}
                    required
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">Select…</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {field('Price ($)', 'price', { type: 'number', required: true })}
                {field('Compare at Price', 'compareAtPrice', { type: 'number' })}
                {field('Stock', 'stock', { type: 'number' })}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Collection</label>
                  <select
                    value={form.collectionId}
                    onChange={(e) => set('collectionId', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="">None</option>
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => set('status', e.target.value)}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              {field('Short Description', 'shortDescription', { textarea: true, rows: 2 })}
              {field('Full Description', 'description', { textarea: true, rows: 4 })}
              <div className="grid gap-4 sm:grid-cols-2">
                {field('Badge', 'badge', { placeholder: 'e.g. New, Bestseller' })}
                {field('Sort Order', 'sortOrder', { type: 'number' })}
              </div>
              <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => set('featured', e.target.checked)}
                  className="rounded border-gray-300 text-indigo-600"
                />
                Featured product
              </label>
            </>
          )}

          {/* ── Details tab ── */}
          {activeTab === 'details' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {field('SKU', 'sku', { placeholder: 'e.g. SP-001' })}
              {field('Material', 'material')}
              {field('Dimensions', 'dimensions')}
              {field('Finish', 'finish')}
              {field('Care Instructions', 'care')}
            </div>
          )}

          {/* ── SEO tab ── */}
          {activeTab === 'seo' && (
            <>
              <p className="text-xs text-gray-500">
                These fields control how this product appears in search engine results.
              </p>
              {field('Meta Title', 'metaTitle', {
                placeholder: 'Page title for search results (50–60 chars)',
              })}
              {form.metaTitle && (
                <p className={`text-[11px] mt-1 ${form.metaTitle.length > 60 ? 'text-red-500' : 'text-gray-400'}`}>
                  {form.metaTitle.length} / 60 chars
                </p>
              )}
              {field('Meta Description', 'metaDescription', {
                textarea: true, rows: 2,
                placeholder: 'Brief description for search results (120–160 chars)',
              })}
              {form.metaDescription && (
                <p className={`text-[11px] mt-1 ${form.metaDescription.length > 160 ? 'text-red-500' : 'text-gray-400'}`}>
                  {form.metaDescription.length} / 160 chars
                </p>
              )}
            </>
          )}

          {/* ── Images tab ── */}
          {activeTab === 'images' && (
            <>
              {/* Existing images */}
              {existingImages.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    Current images ({existingImages.length})
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {existingImages.map((img, i) => (
                      <div key={img.id} className="relative group">
                        <img
                          src={imgSrc(img.url)}
                          alt=""
                          className="h-18 w-18 rounded-lg object-cover border border-gray-200"
                          style={{ width: 72, height: 72 }}
                        />
                        {i === 0 && (
                          <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                            MAIN
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={removingId === img.id}
                          onClick={() => handleRemoveExisting(img.id)}
                          className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                        >
                          {removingId === img.id ? '…' : '×'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Upload new */}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  const newFiles = Array.from(e.target.files || []);
                  if (newFiles.length) setFiles((prev) => [...prev, ...newFiles]);
                  setTimeout(() => { if (fileRef.current) fileRef.current.value = ''; }, 0);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full rounded-lg border-2 border-dashed border-gray-300 py-6 text-center hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
              >
                <Upload className="mx-auto h-6 w-6 text-gray-400" />
                <p className="mt-2 text-xs font-medium text-gray-600">Click to upload images</p>
                <p className="mt-0.5 text-[11px] text-gray-400">Multiple allowed · first image becomes main</p>
              </button>

              {files.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-gray-600 mb-2">
                    New uploads ({files.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {files.map((f, i) => (
                      <div key={i} className="relative group">
                        <img
                          src={URL.createObjectURL(f)}
                          alt=""
                          className="rounded-lg object-cover border border-indigo-200"
                          style={{ width: 72, height: 72 }}
                        />
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* URL images */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div className="flex items-center gap-1.5 mb-2">
                  <Link2 className="h-3.5 w-3.5 text-gray-500" />
                  <p className="text-xs font-medium text-gray-700">Add image by URL</p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="flex-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
                  />
                  <Btn
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const url = urlInput.trim();
                      if (url.startsWith('http')) {
                        setImageUrls((prev) => [...prev, url]);
                        setUrlInput('');
                      }
                    }}
                  >
                    Add
                  </Btn>
                </div>
                {imageUrls.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {imageUrls.map((url, i) => (
                      <div key={i} className="flex items-center gap-2 rounded border border-gray-200 bg-white p-1.5">
                        <img
                          src={url}
                          alt=""
                          className="h-10 w-10 rounded object-cover shrink-0"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                        <p className="flex-1 text-[11px] text-gray-500 truncate">{url}</p>
                        <button
                          type="button"
                          onClick={() => setImageUrls((prev) => prev.filter((_, idx) => idx !== i))}
                          className="shrink-0 h-5 w-5 rounded-full bg-red-100 text-red-600 text-xs grid place-items-center hover:bg-red-500 hover:text-white transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-4 flex gap-2">
          <Btn type="submit" disabled={saving}>
            {saving ? 'Saving…' : product ? 'Update Product' : 'Create Product'}
          </Btn>
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        </div>
      </form>
    </div>
  );
}
