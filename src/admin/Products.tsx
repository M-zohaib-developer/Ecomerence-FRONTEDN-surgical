import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, Check, ChevronLeft, ChevronRight, Copy, Image as ImageIcon, Info,
  Link2, Pencil, Plus, Trash2, Upload,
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
    const params = new URLSearchParams({ page: String(page), limit: '20', q });   // URLSearchParams already encodes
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
   Product Form — 5-step stepper
   Same fields and the same save request as before (FormData to
   POST/PUT /api/admin/products); only the layout and the checks are new.
═══════════════════════════════════════ */
type StepId = 'basic' | 'details' | 'images' | 'seo' | 'review';
const STEPS: { id: StepId; title: string; hint: string }[] = [
  { id: 'basic',   title: 'Basic Information', hint: 'Name, category, price and stock' },
  { id: 'details', title: 'Product Details',   hint: 'Specifications and full description' },
  { id: 'images',  title: 'Product Images',    hint: 'Main and hover photos' },
  { id: 'seo',     title: 'SEO & Meta',        hint: 'How it appears in search results' },
  { id: 'review',  title: 'Review & Publish',  hint: 'Check everything, then save' },
];

/* Limits the server already enforces (upload middleware + column sizes). */
const IMG_TYPES     = /^image\/(jpeg|jpg|png|gif|webp)$/i;
const IMG_MAX_MB    = 10;
const IMG_MAX_FILES = 10;     // per save (multer array limit)
const IMG_MIN_W     = 800;    // below this the card photo looks soft
const LIMITS = {
  name: 160, shortDescription: 300, badge: 50, sku: 100, metaTitle: 200, metaDescription: 400,
} as const;
const SEO_TITLE_IDEAL = 60;
const SEO_DESC_IDEAL  = 160;

type FormState = {
  name: string; categoryId: string; collectionId: string; price: string; compareAtPrice: string;
  shortDescription: string; description: string; material: string; dimensions: string;
  finish: string; care: string; sku: string; metaTitle: string; metaDescription: string;
  badge: string; stock: string; sortOrder: string; status: string; featured: boolean;
};
type TextKey = Exclude<keyof FormState, 'featured'>;
interface NewImage { file: File; preview: string; w?: number; h?: number }
interface Issues { errors: Partial<Record<TextKey, string>>; warnings: string[] }

function checkStep(id: StepId, f: FormState, imageCount: number): Issues {
  const errors: Issues['errors'] = {};
  const warnings: string[] = [];
  const tooLong = (k: keyof typeof LIMITS, label: string) => {
    if (f[k].length > LIMITS[k]) errors[k] = `${label} must be ${LIMITS[k]} characters or fewer.`;
  };

  if (id === 'basic') {
    if (!f.name.trim()) errors.name = 'Product name is required.';
    else tooLong('name', 'Product name');
    if (!f.categoryId) errors.categoryId = 'Choose a category.';

    const price = Number(f.price);
    if (!f.price.trim()) errors.price = 'Price is required.';
    else if (!Number.isFinite(price) || price <= 0) errors.price = 'Enter a price above 0.';

    if (f.compareAtPrice.trim()) {
      const c = Number(f.compareAtPrice);
      if (!Number.isFinite(c) || c < 0) errors.compareAtPrice = 'Enter a valid amount, or leave it empty.';
      else if (!errors.price && c <= price)
        warnings.push('Compare at Price is not higher than Price, so no discount will be shown.');
    }

    const stock = f.stock.trim() === '' ? 0 : Number(f.stock);
    if (!Number.isInteger(stock) || stock < 0) errors.stock = 'Stock must be a whole number, 0 or more.';
    else if (stock === 0 && f.status === 'active')
      warnings.push('Stock is 0: the product will show "Sold Out" and cannot be bought.');

    if (f.sortOrder.trim() && !Number.isInteger(Number(f.sortOrder)))
      errors.sortOrder = 'Sort Order must be a whole number.';
    tooLong('shortDescription', 'Short description');
    tooLong('badge', 'Badge');
    if (!f.shortDescription.trim())
      warnings.push('No short description: product cards will show only the name.');
  }

  if (id === 'details') tooLong('sku', 'SKU');

  if (id === 'images') {
    if (imageCount === 0) warnings.push('No images: the product card will have no picture.');
    else if (imageCount === 1) warnings.push('Only 1 image: add a second one to show when customers hover.');
  }

  if (id === 'seo') {
    tooLong('metaTitle', 'Meta title');
    tooLong('metaDescription', 'Meta description');
    if (!errors.metaTitle && f.metaTitle.length > SEO_TITLE_IDEAL)
      warnings.push(`Meta title is over ${SEO_TITLE_IDEAL} characters; search engines may cut it off.`);
    if (!errors.metaDescription && f.metaDescription.length > SEO_DESC_IDEAL)
      warnings.push(`Meta description is over ${SEO_DESC_IDEAL} characters; search engines may cut it off.`);
  }

  return { errors, warnings };
}

const inputCls = (bad?: boolean) =>
  `w-full rounded-md border px-3 py-2 text-xs focus:outline-none focus:ring-1 ${
    bad
      ? 'border-red-400 focus:border-red-500 focus:ring-red-500'
      : 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500'
  }`;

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
  const isEdit = !!product;
  const [form, setForm] = useState<FormState>({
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
  const [newImages, setNewImages]   = useState<NewImage[]>([]);
  const [imageUrls, setImageUrls]   = useState<string[]>([]);
  const [urlInput, setUrlInput]     = useState('');
  const [urlError, setUrlError]     = useState('');
  const [rejected, setRejected]     = useState<string[]>([]);
  const [dragOver, setDragOver]     = useState(false);
  const [existingImages, setExistingImages] = useState<ImageDetail[]>(product?.imageDetails ?? []);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [step, setStep]             = useState(0);
  const [furthest, setFurthest]     = useState(isEdit ? STEPS.length - 1 : 0);
  const [shownErrors, setShownErrors] = useState<Set<StepId>>(new Set());
  const fileRef = useRef<HTMLInputElement>(null);
  const topRef  = useRef<HTMLDivElement>(null);

  /* Free the preview URLs when the form closes. */
  const imagesRef = useRef(newImages);
  imagesRef.current = newImages;
  useEffect(() => () => imagesRef.current.forEach((i) => URL.revokeObjectURL(i.preview)), []);

  const set = (key: keyof FormState, val: string | boolean) =>
    setForm((f) => ({ ...f, [key]: val }));

  const imageCount = existingImages.length + newImages.length + imageUrls.length;
  const issues = useMemo(() => {
    const out = {} as Record<StepId, Issues>;
    STEPS.forEach((s) => { out[s.id] = checkStep(s.id, form, imageCount); });
    return out;
  }, [form, imageCount]);
  const hasErrors = (id: StepId) => Object.keys(issues[id].errors).length > 0;
  const allErrors = STEPS.flatMap((s, i) =>
    Object.values(issues[s.id].errors).map((msg) => ({ msg: msg as string, stepIndex: i })));
  const allWarnings = STEPS.flatMap((s, i) => issues[s.id].warnings.map((msg) => ({ msg, stepIndex: i })));
  const current = STEPS[step];

  const errorFor = (stepId: StepId, key: TextKey) =>
    shownErrors.has(stepId) ? issues[stepId].errors[key] : undefined;

  const goTo = (i: number) => {
    setStep(i);
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const next = () => {
    if (hasErrors(current.id)) {
      setShownErrors((s) => new Set(s).add(current.id));
      return;
    }
    const n = Math.min(step + 1, STEPS.length - 1);
    setFurthest((f) => Math.max(f, n));
    goTo(n);
  };

  const canOpen = (i: number) => isEdit || i <= furthest;

  /* ── Images ── */
  const addFiles = (list: FileList | null) => {
    const incoming = Array.from(list || []);
    if (!incoming.length) return;
    const bad: string[] = [];
    const ok: NewImage[] = [];
    const room = IMG_MAX_FILES - newImages.length;
    for (const file of incoming) {
      if (!IMG_TYPES.test(file.type)) { bad.push(`${file.name}: not a JPG, PNG, WebP or GIF image.`); continue; }
      if (file.size > IMG_MAX_MB * 1024 * 1024) { bad.push(`${file.name}: larger than ${IMG_MAX_MB} MB.`); continue; }
      if (ok.length >= room) { bad.push(`${file.name}: up to ${IMG_MAX_FILES} new images can be uploaded per save.`); continue; }
      ok.push({ file, preview: URL.createObjectURL(file) });
    }
    setRejected(bad);
    if (!ok.length) return;
    setNewImages((prev) => [...prev, ...ok]);
    ok.forEach((img) => {
      const el = new window.Image();
      el.onload = () => setNewImages((prev) => prev.map((p) =>
        p.preview === img.preview ? { ...p, w: el.naturalWidth, h: el.naturalHeight } : p));
      el.src = img.preview;
    });
  };

  const removeNew = (i: number) => {
    setNewImages((prev) => {
      URL.revokeObjectURL(prev[i].preview);
      return prev.filter((_, idx) => idx !== i);
    });
  };
  const moveNew = (i: number, dir: -1 | 1) => {
    setNewImages((prev) => {
      const j = i + dir;
      if (j < 0 || j >= prev.length) return prev;
      const copy = [...prev];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  };

  const addUrl = () => {
    const url = urlInput.trim();
    if (!/^https?:\/\/\S+$/i.test(url)) { setUrlError('Enter a full link starting with http:// or https://'); return; }
    setImageUrls((prev) => [...prev, url]);
    setUrlInput('');
    setUrlError('');
  };

  const handleRemoveExisting = async (imageId: string) => {
    if (!product) return;
    if (!window.confirm('Remove this image now? This cannot be undone.')) return;
    setRemovingId(imageId);
    try {
      await adminApi.del(`/products/${product.id}/images/${imageId}`);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      alert('Failed to remove image: ' + (err instanceof Error ? err.message : String(err)));
    } finally {
      setRemovingId(null);
    }
  };

  /* The server stores images in this order: existing ones, then uploaded
     files, then links. Position 1 is the main image, position 2 the hover. */
  type Shown = { key: string; src: string; kind: 'existing' | 'new' | 'url'; index: number; w?: number; h?: number; label: string };
  const shown: Shown[] = [
    ...existingImages.map((img, i) => ({ key: img.id, src: imgSrc(img.url), kind: 'existing' as const, index: i, label: 'Saved image' })),
    ...newImages.map((img, i) => ({ key: img.preview, src: img.preview, kind: 'new' as const, index: i, w: img.w, h: img.h, label: img.file.name })),
    ...imageUrls.map((u, i) => ({ key: `url-${i}-${u}`, src: u, kind: 'url' as const, index: i, label: u })),
  ];
  const roleOf = (pos: number) => (pos === 0 ? 'Main' : pos === 1 ? 'Hover' : `Extra ${pos - 1}`);
  const qualityNote = (img: Shown) => {
    if (!img.w || !img.h) return null;
    if (img.w < IMG_MIN_W) return `Small (${img.w}×${img.h}px): may look blurry`;
    if (img.w > img.h) return `Landscape (${img.w}×${img.h}px): sides will be cropped`;
    return null;
  };

  /* ── Save ── */
  const submit = () => {
    if (allErrors.length) {
      setShownErrors(new Set(STEPS.map((s) => s.id)));
      goTo(allErrors[0].stepIndex);
      return;
    }
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (v !== '' && v !== null && v !== undefined) fd.append(k, String(v));
    });
    newImages.forEach((img) => fd.append('images', img.file));
    if (imageUrls.length > 0) fd.append('imageUrls', JSON.stringify(imageUrls));
    onSave(fd);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEdit && current.id !== 'review') next();   // Enter in a field = Next
    else submit();
  };

  /* ── Field renderer ── */
  const field = (
    stepId: StepId, label: string, key: TextKey,
    opts?: {
      type?: string; textarea?: boolean; rows?: number; required?: boolean; recommended?: boolean;
      placeholder?: string; hint?: string; max?: number; list?: string; min?: string; step?: string;
    },
  ) => {
    const err = errorFor(stepId, key);
    const id = `pf-${key}`;
    const value = form[key];
    return (
      <div>
        <label htmlFor={id} className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-700">
          {label}
          {opts?.required ? (
            <span className="text-red-500" aria-label="required">*</span>
          ) : opts?.recommended ? (
            <span className="rounded bg-indigo-50 px-1.5 py-px text-[10px] font-medium text-indigo-600">Recommended</span>
          ) : (
            <span className="text-[10px] font-normal text-gray-400">Optional</span>
          )}
        </label>
        {opts?.textarea ? (
          <textarea
            id={id}
            value={value}
            onChange={(e) => set(key, e.target.value)}
            rows={opts.rows ?? 3}
            placeholder={opts.placeholder}
            aria-invalid={!!err}
            aria-describedby={err ? `${id}-err` : undefined}
            className={`${inputCls(!!err)} resize-y`}
          />
        ) : (
          <input
            id={id}
            type={opts?.type ?? 'text'}
            value={value}
            onChange={(e) => set(key, e.target.value)}
            placeholder={opts?.placeholder}
            list={opts?.list}
            min={opts?.min}
            step={opts?.step}
            inputMode={opts?.type === 'number' ? 'decimal' : undefined}
            aria-invalid={!!err}
            aria-describedby={err ? `${id}-err` : undefined}
            className={inputCls(!!err)}
          />
        )}
        <div className="mt-1 flex items-start justify-between gap-2">
          {err ? (
            <p id={`${id}-err`} className="text-[11px] text-red-600">{err}</p>
          ) : opts?.hint ? (
            <p className="text-[11px] text-gray-400">{opts.hint}</p>
          ) : <span />}
          {opts?.max && (
            <p className={`shrink-0 text-[11px] tabular-nums ${value.length > opts.max ? 'text-amber-600' : 'text-gray-400'}`}>
              {value.length} / {opts.max}
            </p>
          )}
        </div>
      </div>
    );
  };

  const selectField = (
    stepId: StepId, label: string, key: 'categoryId' | 'collectionId' | 'status',
    options: { value: string; label: string }[], opts?: { required?: boolean; recommended?: boolean; hint?: string },
  ) => {
    const err = errorFor(stepId, key);
    const id = `pf-${key}`;
    return (
      <div>
        <label htmlFor={id} className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-700">
          {label}
          {opts?.required ? <span className="text-red-500" aria-label="required">*</span>
            : opts?.recommended ? <span className="rounded bg-indigo-50 px-1.5 py-px text-[10px] font-medium text-indigo-600">Recommended</span>
            : <span className="text-[10px] font-normal text-gray-400">Optional</span>}
        </label>
        <select
          id={id}
          value={form[key]}
          onChange={(e) => set(key, e.target.value)}
          aria-invalid={!!err}
          className={inputCls(!!err)}
        >
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {err ? <p className="mt-1 text-[11px] text-red-600">{err}</p>
          : opts?.hint ? <p className="mt-1 text-[11px] text-gray-400">{opts.hint}</p> : null}
      </div>
    );
  };

  const warningsBox = (list: string[]) => list.length > 0 && (
    <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
      {list.map((w) => (
        <p key={w} className="flex items-start gap-1.5 text-[11px] text-amber-800">
          <AlertTriangle className="mt-px h-3.5 w-3.5 shrink-0" /> {w}
        </p>
      ))}
    </div>
  );

  const stepState = (i: number): 'current' | 'error' | 'done' | 'todo' => {
    const id = STEPS[i].id;
    if (i === step) return 'current';
    if (hasErrors(id) && (shownErrors.has(id) || i < furthest)) return 'error';
    if (id !== 'review' && (i < furthest || isEdit)) return 'done';
    return 'todo';
  };

  const categoryName   = categories.find((c) => c.id === form.categoryId)?.name;
  const collectionName = collections.find((c) => c.id === form.collectionId)?.name;
  const money = (v: string) => (v.trim() && Number.isFinite(Number(v)) ? `$${Number(v).toFixed(2)}` : '');

  const summary: { stepIndex: number; rows: [string, string, boolean?][] }[] = [
    { stepIndex: 0, rows: [
      ['Product Name', form.name, true],
      ['Category', categoryName ?? '', true],
      ['Price', money(form.price), true],
      ['Compare at Price', money(form.compareAtPrice)],
      ['Stock', form.stock || '0'],
      ['Status', form.status.charAt(0).toUpperCase() + form.status.slice(1)],
      ['Collection', collectionName ?? ''],
      ['Badge', form.badge],
      ['Sort Order', form.sortOrder],
      ['Featured', form.featured ? 'Yes' : 'No'],
      ['Short Description', form.shortDescription],
    ] },
    { stepIndex: 1, rows: [
      ['SKU', form.sku], ['Material', form.material], ['Dimensions', form.dimensions],
      ['Finish', form.finish], ['Care Instructions', form.care], ['Full Description', form.description],
    ] },
    { stepIndex: 3, rows: [['Meta Title', form.metaTitle], ['Meta Description', form.metaDescription]] },
  ];

  return (
    <div>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}
      <div ref={topRef} className="scroll-mt-4" />
      <PageHeader title={product ? `Edit: ${product.name}` : 'New Product'}>
        <Btn variant="ghost" size="sm" onClick={onCancel}>← Back to products</Btn>
      </PageHeader>

      <form onSubmit={handleFormSubmit} noValidate className="max-w-3xl">
        {/* ── Progress ── */}
        <nav aria-label="Product steps" className="mb-4">
          {/* Phones: compact */}
          <div className="sm:hidden">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold text-gray-800">{current.title}</span>
              <span className="text-gray-500">Step {step + 1} of {STEPS.length}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-gray-200">
              <div className="h-1.5 rounded-full bg-indigo-600 transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
          </div>
          {/* Tablet and up: full stepper */}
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
                    <span className={`w-24 text-[11px] font-medium leading-tight ${
                      st === 'current' ? 'text-indigo-700' : st === 'error' ? 'text-red-600' : open ? 'text-gray-700' : 'text-gray-400'
                    }`}>
                      {s.title}
                    </span>
                  </button>
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className={`mt-4 h-0.5 flex-1 rounded ${i < furthest ? 'bg-indigo-600' : 'bg-gray-200'}`} />
                  )}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="rounded-lg border border-gray-200 bg-white p-5 space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-sm font-semibold text-gray-900">{step + 1}. {current.title}</h2>
            <p className="mt-0.5 text-[11px] text-gray-500">
              {current.hint}. Fields marked <span className="text-red-500">*</span> are required.
            </p>
          </div>

          {/* ── Step 1: Basic ── */}
          {current.id === 'basic' && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {field('basic', 'Product Name', 'name', { required: true, max: LIMITS.name, placeholder: 'e.g. Mayo Dissecting Scissors — Straight' })}
                {selectField('basic', 'Category', 'categoryId',
                  [{ value: '', label: 'Select a category…' }, ...categories.map((c) => ({ value: c.id, label: c.name }))],
                  { required: true, hint: 'The instrument type. Sets the Shop filter and the label on cards.' })}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {field('basic', 'Price ($)', 'price', { type: 'number', required: true, min: '0', step: '0.01', placeholder: '0.00' })}
                {field('basic', 'Compare at Price ($)', 'compareAtPrice', { type: 'number', min: '0', step: '0.01', hint: 'Old price, shown crossed out. Leave empty if not on sale.' })}
                {field('basic', 'Stock', 'stock', { type: 'number', recommended: true, min: '0', step: '1', hint: '0 shows "Sold Out".' })}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {selectField('basic', 'Status', 'status', [
                  { value: 'active', label: 'Active — visible on the website' },
                  { value: 'draft', label: 'Draft — hidden, still being prepared' },
                  { value: 'archived', label: 'Archived — hidden, kept for records' },
                ], { recommended: true })}
                {selectField('basic', 'Collection', 'collectionId',
                  [{ value: '', label: 'None' }, ...collections.map((c) => ({ value: c.id, label: c.name }))],
                  { hint: 'A curated set, e.g. General Surgery Set.' })}
              </div>
              {field('basic', 'Short Description', 'shortDescription', { textarea: true, rows: 2, recommended: true, max: LIMITS.shortDescription, hint: 'One or two lines shown on product cards.' })}
              <div className="grid gap-4 sm:grid-cols-2">
                {field('basic', 'Badge', 'badge', { list: 'pf-badge-options', max: LIMITS.badge, placeholder: 'e.g. Bestseller', hint: '"Bestseller" adds it to the homepage Bestselling row.' })}
                {field('basic', 'Sort Order', 'sortOrder', { type: 'number', step: '1', hint: 'Lower numbers appear first.' })}
              </div>
              <datalist id="pf-badge-options">
                <option value="Bestseller" /><option value="New" /><option value="Sale" />
              </datalist>
              <label className="flex items-start gap-2 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => set('featured', e.target.checked)}
                  className="mt-0.5 rounded border-gray-300 text-indigo-600"
                />
                <span>
                  Featured product <span className="text-[10px] text-gray-400">Optional</span>
                  <span className="block text-[11px] text-gray-400">Shows it in homepage rows set to "featured products".</span>
                </span>
              </label>
              {warningsBox(issues.basic.warnings)}
            </>
          )}

          {/* ── Step 2: Details ── */}
          {current.id === 'details' && (
            <>
              <p className="rounded-md bg-gray-50 p-3 text-[11px] text-gray-600">
                Everything here is optional. Material, Dimensions, Finish and Care appear in the
                specifications box on the product page. SKU is for your own records.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {field('details', 'SKU', 'sku', { placeholder: 'e.g. SP-001', max: LIMITS.sku })}
                {field('details', 'Material', 'material', { placeholder: 'e.g. German stainless steel' })}
                {field('details', 'Dimensions', 'dimensions', { placeholder: 'e.g. 17 cm' })}
                {field('details', 'Finish', 'finish', { placeholder: 'e.g. Satin' })}
              </div>
              {field('details', 'Care Instructions', 'care', { placeholder: 'e.g. Autoclave up to 134 °C' })}
              {field('details', 'Full Description', 'description', { textarea: true, rows: 6, hint: 'The long text on the product page.' })}
            </>
          )}

          {/* ── Step 3: Images ── */}
          {current.id === 'images' && (
            <>
              <div className="rounded-md border border-indigo-100 bg-indigo-50/60 p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-indigo-900">
                  <Info className="h-3.5 w-3.5" /> Image requirements
                </p>
                <ul className="mt-1.5 grid gap-1 text-[11px] text-indigo-900/80 sm:grid-cols-2">
                  <li><b>How many:</b> at least 2 — 1st is the main image, 2nd shows on hover.</li>
                  <li><b>Size:</b> 1000 × 1250 px or larger, portrait (4:5).</li>
                  <li><b>Format:</b> JPG, PNG or WebP (GIF also accepted).</li>
                  <li><b>File size:</b> up to {IMG_MAX_MB} MB each, {IMG_MAX_FILES} per save.</li>
                  <li><b>Quality:</b> sharp, well lit, instrument centred on a plain background.</li>
                  <li><b>Automatic:</b> the server resizes and converts to WebP for fast loading.</li>
                </ul>
              </div>

              {/* Main + Hover slots */}
              <div className="grid max-w-sm grid-cols-2 gap-3">
                {[0, 1].map((pos) => {
                  const img = shown[pos];
                  return (
                    <div key={pos}>
                      <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-gray-700">
                        {pos === 0 ? 'Main image' : 'Hover image'}
                        <span className="rounded bg-indigo-50 px-1.5 py-px text-[10px] font-medium text-indigo-600">Recommended</span>
                      </p>
                      {img ? (
                        <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-gray-50" style={{ aspectRatio: '4 / 5' }}>
                          <img src={img.src} alt="" className="h-full w-full object-cover" />
                          <span className="absolute left-2 top-2 rounded bg-indigo-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                            {roleOf(pos)}
                          </span>
                          {qualityNote(img) && (
                            <span className="absolute inset-x-2 bottom-2 rounded bg-amber-500/95 px-1.5 py-1 text-[10px] font-medium text-white">
                              {qualityNote(img)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className="grid w-full place-items-center rounded-lg border-2 border-dashed border-gray-300 text-center text-gray-400 hover:border-indigo-400 hover:bg-indigo-50"
                          style={{ aspectRatio: '4 / 5' }}
                        >
                          <span>
                            <Upload className="mx-auto h-5 w-5" />
                            <span className="mt-1 block text-[11px]">
                              {pos === 0 ? 'Add main image' : 'Add hover image'}
                            </span>
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Upload zone */}
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(e.target.files);
                  setTimeout(() => { if (fileRef.current) fileRef.current.value = ''; }, 0);
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
                className={`w-full rounded-lg border-2 border-dashed py-5 text-center transition-colors ${
                  dragOver ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400 hover:bg-indigo-50'
                }`}
              >
                <Upload className="mx-auto h-6 w-6 text-gray-400" />
                <p className="mt-2 text-xs font-medium text-gray-600">Click to upload, or drag images here</p>
                <p className="mt-0.5 text-[11px] text-gray-400">You can choose several at once. They are added in order.</p>
              </button>

              {rejected.length > 0 && (
                <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3">
                  <p className="text-[11px] font-semibold text-red-700">Not added:</p>
                  {rejected.map((r) => <p key={r} className="text-[11px] text-red-700">{r}</p>)}
                </div>
              )}

              {/* All images, in saved order */}
              {shown.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-medium text-gray-700">
                    All images ({shown.length}) <span className="font-normal text-gray-400">— in the order they will appear</span>
                  </p>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {shown.map((img, pos) => (
                      <div key={img.key} className="group relative">
                        <div className="overflow-hidden rounded-lg border border-gray-200 bg-gray-50" style={{ aspectRatio: '4 / 5' }}>
                          <img
                            src={img.src}
                            alt=""
                            className="h-full w-full object-cover"
                            onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.2'; }}
                          />
                        </div>
                        <span className={`absolute left-1 top-1 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          pos < 2 ? 'bg-indigo-600 text-white' : 'bg-white/90 text-gray-600'
                        }`}>
                          {roleOf(pos)}
                        </span>
                        <button
                          type="button"
                          title={img.kind === 'existing' ? 'Remove now' : 'Remove'}
                          aria-label={`Remove image ${pos + 1}`}
                          disabled={removingId === img.key}
                          onClick={() => {
                            if (img.kind === 'existing') handleRemoveExisting(img.key);
                            else if (img.kind === 'new') removeNew(img.index);
                            else setImageUrls((prev) => prev.filter((_, idx) => idx !== img.index));
                          }}
                          className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-red-500 text-xs text-white shadow disabled:opacity-50"
                        >
                          {removingId === img.key ? '…' : '×'}
                        </button>
                        {img.kind === 'new' && newImages.length > 1 && (
                          <div className="mt-1 flex justify-center gap-1">
                            <button
                              type="button"
                              aria-label="Move earlier"
                              disabled={img.index === 0}
                              onClick={() => moveNew(img.index, -1)}
                              className="grid h-6 w-6 place-items-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                            >
                              <ChevronLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label="Move later"
                              disabled={img.index === newImages.length - 1}
                              onClick={() => moveNew(img.index, 1)}
                              className="grid h-6 w-6 place-items-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-30"
                            >
                              <ChevronRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                        <p className="mt-1 truncate text-[10px] text-gray-400" title={img.label}>
                          {img.kind === 'existing' ? 'Saved' : img.kind === 'url' ? 'Link' : 'New'}{img.w ? ` · ${img.w}×${img.h}` : ''}
                        </p>
                        {qualityNote(img) && <p className="text-[10px] leading-tight text-amber-600">{qualityNote(img)}</p>}
                      </div>
                    ))}
                  </div>
                  {isEdit && existingImages.length > 0 && (
                    <p className="mt-2 text-[11px] text-gray-400">
                      New images are added after the saved ones. Removing a saved image happens immediately.
                    </p>
                  )}
                </div>
              )}

              {/* Image by link */}
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
                <div className="mb-2 flex items-center gap-1.5">
                  <Link2 className="h-3.5 w-3.5 text-gray-500" />
                  <p className="text-xs font-medium text-gray-700">Add image by link</p>
                  <span className="text-[10px] text-gray-400">Optional — added after uploaded images</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => { setUrlInput(e.target.value); setUrlError(''); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }}
                    placeholder="https://example.com/image.jpg"
                    aria-invalid={!!urlError}
                    className={`flex-1 ${inputCls(!!urlError)} py-1.5`}
                  />
                  <Btn type="button" variant="secondary" size="sm" onClick={addUrl}>Add</Btn>
                </div>
                {urlError && <p className="mt-1 text-[11px] text-red-600">{urlError}</p>}
              </div>

              {warningsBox(issues.images.warnings)}
            </>
          )}

          {/* ── Step 4: SEO ── */}
          {current.id === 'seo' && (
            <>
              <p className="rounded-md bg-gray-50 p-3 text-[11px] text-gray-600">
                Optional. Controls how this product can appear in search results.
                Leave empty to use the product name and short description.
              </p>
              {field('seo', 'Meta Title', 'metaTitle', { max: SEO_TITLE_IDEAL, placeholder: 'Page title for search results (50–60 characters)' })}
              {field('seo', 'Meta Description', 'metaDescription', { textarea: true, rows: 3, max: SEO_DESC_IDEAL, placeholder: 'Short summary for search results (120–160 characters)' })}
              {(form.metaTitle || form.name) && (
                <div className="rounded-md border border-gray-200 p-3">
                  <p className="text-[10px] uppercase tracking-wider text-gray-400">Search preview</p>
                  <p className="mt-1 truncate text-sm text-[#1a0dab]">{(form.metaTitle || form.name).slice(0, 70)}</p>
                  <p className="line-clamp-2 text-[11px] text-gray-600">
                    {(form.metaDescription || form.shortDescription || 'No description yet.').slice(0, 170)}
                  </p>
                </div>
              )}
              {warningsBox(issues.seo.warnings)}
            </>
          )}

          {/* ── Step 5: Review ── */}
          {current.id === 'review' && (
            <>
              {allErrors.length > 0 ? (
                <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3">
                  <p className="text-xs font-semibold text-red-700">
                    Fix {allErrors.length} required {allErrors.length === 1 ? 'item' : 'items'} before saving:
                  </p>
                  <ul className="mt-1 space-y-0.5">
                    {allErrors.map((e) => (
                      <li key={e.msg}>
                        <button
                          type="button"
                          onClick={() => { setShownErrors((s) => new Set(s).add(STEPS[e.stepIndex].id)); goTo(e.stepIndex); }}
                          className="text-left text-[11px] text-red-700 underline-offset-2 hover:underline"
                        >
                          {STEPS[e.stepIndex].title}: {e.msg}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 rounded-md border border-green-200 bg-green-50 p-3 text-xs font-medium text-green-800">
                  <Check className="h-4 w-4" /> All required information is filled in.
                </div>
              )}
              {warningsBox(allWarnings.map((w) => w.msg))}

              {summary.map((sec) => (
                <section key={sec.stepIndex} className="rounded-md border border-gray-200">
                  <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
                    <h3 className="text-xs font-semibold text-gray-800">{STEPS[sec.stepIndex].title}</h3>
                    <button type="button" onClick={() => goTo(sec.stepIndex)} className="text-[11px] font-medium text-indigo-600 hover:underline">
                      Edit
                    </button>
                  </div>
                  <dl className="divide-y divide-gray-50">
                    {sec.rows.map(([k, v, req]) => (
                      <div key={k} className="grid grid-cols-[130px_1fr] gap-2 px-3 py-1.5 text-[11px]">
                        <dt className="text-gray-500">{k}{req && <span className="text-red-500"> *</span>}</dt>
                        <dd className={`whitespace-pre-line break-words ${v ? 'text-gray-800' : req ? 'font-medium text-red-600' : 'text-gray-300'}`}>
                          {v ? (v.length > 220 ? `${v.slice(0, 220)}…` : v) : req ? 'Missing' : '—'}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ))}

              <section className="rounded-md border border-gray-200">
                <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2">
                  <h3 className="text-xs font-semibold text-gray-800">Product Images ({shown.length})</h3>
                  <button type="button" onClick={() => goTo(2)} className="text-[11px] font-medium text-indigo-600 hover:underline">Edit</button>
                </div>
                <div className="flex flex-wrap gap-2 p-3">
                  {shown.length === 0 && <p className="text-[11px] text-gray-400">No images added.</p>}
                  {shown.map((img, pos) => (
                    <div key={img.key} className="relative overflow-hidden rounded border border-gray-200" style={{ width: 56, aspectRatio: '4 / 5' }}>
                      <img src={img.src} alt="" className="h-full w-full object-cover" />
                      {pos < 2 && (
                        <span className="absolute inset-x-0 bottom-0 bg-indigo-600/90 text-center text-[8px] font-bold uppercase text-white">
                          {roleOf(pos)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>

        {/* ── Footer ── */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {step > 0 ? (
            <Btn variant="secondary" onClick={() => goTo(step - 1)}>
              <ChevronLeft className="h-3.5 w-3.5" /> Back
            </Btn>
          ) : (
            <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {step > 0 && <Btn variant="ghost" onClick={onCancel}>Cancel</Btn>}
            {current.id !== 'review' && (
              isEdit ? (
                <Btn variant="secondary" onClick={next}>
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </Btn>
              ) : (
                <Btn type="submit">
                  Next: {STEPS[step + 1].title} <ChevronRight className="h-3.5 w-3.5" />
                </Btn>
              )
            )}
            {(isEdit || current.id === 'review') && (
              <Btn type={isEdit && current.id !== 'review' ? 'button' : 'submit'} onClick={isEdit && current.id !== 'review' ? submit : undefined} disabled={saving || (current.id === 'review' && allErrors.length > 0)}>
                {saving ? 'Saving…' : isEdit ? 'Update Product' : form.status === 'active' ? 'Create & Publish' : 'Create Product'}
              </Btn>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
