import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Plus, Trash2, Image as ImageIcon, Upload, Link2 } from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import { PageHeader, SearchInput, Btn, Loading, ErrorBox, Empty, Pagination, Badge, ConfirmDialog } from './components';

interface ProductImage { id: string; url: string; isPrimary: boolean; sortOrder: number }
interface ImageDetail { id: string; url: string; isPrimary: boolean }
interface ProductRow {
  id: string; slug: string; name: string; category: string | null; collection: string | null;
  price: number; compareAtPrice: number | null; stock: number; status: string;
  featured: boolean; badge: string | null; images: string[]; imageDetails?: ImageDetail[];
  shortDescription: string; description: string; material: string; dimensions: string;
  finish: string; care: string; categoryId?: string; collectionId?: string;
  rating: number; reviewCount: number; sortOrder: number;
}
interface Category { id: string; name: string }
interface Collection { id: string; name: string }

function imgSrc(url: string) {
  if (url.startsWith('http')) return url;
  return `${API_BASE.replace('/api', '')}${url}`;
}

export default function Products() {
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ProductRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok: boolean) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi.get<{ products: ProductRow[]; total: number }>(`/products?page=${page}&limit=20&q=${encodeURIComponent(q)}`)
      .then((d) => { setProducts(d.products); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, q]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    adminApi.get<Category[]>('/categories').then(setCategories).catch(() => {});
    adminApi.get<Collection[]>('/collections').then(setCollections).catch(() => {});
  }, []);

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
    return <ProductForm product={editing} categories={categories} collections={collections} saving={saving} onSave={handleSave} onCancel={() => { setEditing(null); setCreating(false); }} />;
  }

  return (
    <>
      {toast && (
        <div className={`fixed top-4 right-4 z-[200] rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}
      <PageHeader title="Products" subtitle="Add, edit, and manage your store products. Upload images, set prices, and control stock.">
        <Btn onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add Product</Btn>
      </PageHeader>

      <div className="mb-4 max-w-xs">
        <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search products…" />
      </div>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : products.length === 0 ? <Empty message="No products found" /> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3 w-12"></th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    {p.images[0] ? (
                      <img src={imgSrc(p.images[0])} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <div className="grid h-10 w-10 place-items-center rounded-lg bg-gray-100"><ImageIcon className="h-4 w-4 text-gray-400" /></div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.name}</p>
                    {p.badge && <Badge color="indigo">{p.badge}</Badge>}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{p.category || '—'}</td>
                  <td className="px-4 py-3 font-medium">${Number(p.price).toFixed(2)}</td>
                  <td className="px-4 py-3">{p.stock}</td>
                  <td className="px-4 py-3">
                    <Badge color={p.status === 'active' ? 'green' : p.status === 'draft' ? 'yellow' : 'gray'}>{p.status}</Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setEditing(p)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"><Pencil className="h-4 w-4" /></button>
                      <button onClick={() => setDeleting(p)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />
      <ConfirmDialog open={!!deleting} title="Delete Product" message={`Delete "${deleting?.name}"? This cannot be undone.`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}

/* ── Product form ── */
function ProductForm({ product, categories, collections, saving, onSave, onCancel }: {
  product: ProductRow | null; categories: Category[]; collections: Collection[];
  saving: boolean; onSave: (f: FormData) => void; onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name ?? '',
    categoryId: product?.categoryId ?? (categories[0]?.id || ''),
    collectionId: product?.collectionId ?? '',
    price: product?.price?.toString() ?? '',
    compareAtPrice: product?.compareAtPrice?.toString() ?? '',
    shortDescription: product?.shortDescription ?? '',
    description: product?.description ?? '',
    material: product?.material ?? '',
    dimensions: product?.dimensions ?? '',
    finish: product?.finish ?? '',
    care: product?.care ?? '',
    badge: product?.badge ?? '',
    stock: product?.stock?.toString() ?? '0',
    sortOrder: product?.sortOrder?.toString() ?? '0',
    status: product?.status ?? 'active',
    featured: product?.featured ?? false,
  });
  const [files, setFiles] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [existingImages, setExistingImages] = useState<ImageDetail[]>(product?.imageDetails ?? []);
  const [removingImageId, setRemovingImageId] = useState<string | null>(null);

  const handleRemoveExisting = async (imageId: string) => {
    if (!product) return;
    setRemovingImageId(imageId);
    try {
      await adminApi.del(`/products/${product.id}/images/${imageId}`);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err: any) {
      alert('Failed to remove image: ' + err.message);
    } finally {
      setRemovingImageId(null);
    }
  };

  const set = (key: string, val: string | boolean) => setForm((f) => ({ ...f, [key]: val }));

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

  const field = (label: string, key: string, type = 'text', opts?: { textarea?: boolean; required?: boolean }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700">{label}{opts?.required && ' *'}</label>
      {opts?.textarea ? (
        <textarea value={(form as any)[key]} onChange={(e) => set(key, e.target.value)} rows={3}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
      ) : (
        <input type={type} value={(form as any)[key]} onChange={(e) => set(key, e.target.value)} required={opts?.required}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
      )}
    </div>
  );

  return (
    <div>
      <PageHeader title={product ? `Edit: ${product.name}` : 'New Product'}>
        <Btn variant="ghost" onClick={onCancel}>← Back</Btn>
      </PageHeader>
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-6 rounded-xl border border-gray-200 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {field('Name', 'name', 'text', { required: true })}
          <div>
            <label className="block text-sm font-medium text-gray-700">Category *</label>
            <select value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
              <option value="">Select…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {field('Price', 'price', 'number', { required: true })}
          {field('Compare at Price', 'compareAtPrice', 'number')}
          {field('Stock', 'stock', 'number')}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Collection</label>
          <select value={form.collectionId} onChange={(e) => set('collectionId', e.target.value)}
            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            <option value="">None</option>
            {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        {field('Short Description', 'shortDescription', 'text', { textarea: true })}
        {field('Full Description', 'description', 'text', { textarea: true })}
        <div className="grid gap-4 sm:grid-cols-2">
          {field('Material', 'material')}
          {field('Dimensions', 'dimensions')}
          {field('Finish', 'finish')}
          {field('Care', 'care')}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {field('Badge', 'badge')}
          {field('Sort Order', 'sortOrder', 'number')}
          <div>
            <label className="block text-sm font-medium text-gray-700">Status</label>
            <select value={form.status} onChange={(e) => set('status', e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="rounded border-gray-300 text-indigo-600" />
          Featured product
        </label>
        <div>
          <label className="block text-sm font-medium text-gray-700">Images</label>
          <p className="text-xs text-gray-500 mt-0.5">Pick one or more images each time — they add up. The first image is the main product photo.</p>
          {existingImages.length > 0 && (
            <div className="mt-2">
              <p className="text-xs font-medium text-gray-500 mb-1">Current images ({existingImages.length}):</p>
              <div className="flex flex-wrap gap-3">
                {existingImages.map((img, i) => (
                  <div key={img.id} className="relative group">
                    <img src={imgSrc(img.url)} alt="" className="h-20 w-20 rounded-lg object-cover border border-gray-200" />
                    {i === 0 && <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">MAIN</span>}
                    <button
                      type="button"
                      disabled={removingImageId === img.id}
                      onClick={() => handleRemoveExisting(img.id)}
                      className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-50"
                      title="Remove this image"
                    >{removingImageId === img.id ? '…' : '×'}</button>
                    <p className="mt-0.5 text-[10px] text-gray-500 truncate w-20" title={img.url}>{img.url.startsWith('http') ? new URL(img.url).pathname.split('/').pop() : img.url.split('/').pop()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => { const newFiles = Array.from(e.target.files || []); if (newFiles.length) setFiles((prev) => [...prev, ...newFiles]); setTimeout(() => { if (fileRef.current) fileRef.current.value = ''; }, 0); }} />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-3 w-full rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 py-6 px-4 text-center hover:border-indigo-400 hover:bg-indigo-50 transition-colors"
          >
            <Upload className="mx-auto h-8 w-8 text-gray-400" />
            <p className="mt-2 text-sm font-medium text-gray-700">Click to select images</p>
            <p className="mt-1 text-xs text-gray-500">You can select multiple images. Click again to add more.</p>
          </button>
          {files.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-500 mb-1">New images to upload ({files.length}):</p>
              <div className="flex flex-wrap gap-2">
                {files.map((f, i) => (
                  <div key={i} className="relative group">
                    <img src={URL.createObjectURL(f)} alt="" className="h-20 w-20 rounded-lg object-cover border border-indigo-200" />
                    {i === 0 && !product?.images.length && <span className="absolute top-1 left-1 bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">MAIN</span>}
                    <button
                      type="button"
                      onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-red-500 text-white text-xs grid place-items-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >×</button>
                    <p className="mt-0.5 text-[10px] text-gray-500 truncate w-20">{f.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* OR add by URL */}
          <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Link2 className="h-4 w-4 text-gray-500" />
              <p className="text-sm font-medium text-gray-700">Or add image by URL</p>
            </div>
            <div className="flex gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
              <Btn
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  const url = urlInput.trim();
                  if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
                    setImageUrls((prev) => [...prev, url]);
                    setUrlInput('');
                  }
                }}
              >Add</Btn>
            </div>
            {imageUrls.length > 0 && (
              <div className="mt-3">
                <p className="text-xs font-medium text-gray-500 mb-1">Image URLs ({imageUrls.length}):</p>
                <div className="space-y-2">
                  {imageUrls.map((url, i) => (
                    <div key={i} className="flex items-center gap-3 rounded-lg border border-green-200 bg-white p-2">
                      <img src={url} alt="" className="h-14 w-14 rounded-lg object-cover shrink-0" onError={(e) => { (e.target as HTMLImageElement).src = ''; }} />
                      <p className="flex-1 text-xs text-gray-600 break-all min-w-0">{url}</p>
                      <button
                        type="button"
                        onClick={() => setImageUrls((prev) => prev.filter((_, idx) => idx !== i))}
                        className="shrink-0 h-6 w-6 rounded-full bg-red-100 text-red-600 text-xs grid place-items-center hover:bg-red-500 hover:text-white transition-colors"
                      >×</button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : product ? 'Update Product' : 'Create Product'}</Btn>
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        </div>
      </form>
    </div>
  );
}
