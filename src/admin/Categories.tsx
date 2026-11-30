import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Image as ImageIcon, Link2 } from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import { PageHeader, Btn, Loading, ErrorBox, Empty, ConfirmDialog } from './components';

interface CategoryRow { id: string; name: string; slug: string; description: string | null; image: string | null; sortOrder: number }

function imgSrc(url: string | null) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_BASE.replace('/api', '')}${url}`;
}

export default function Categories() {
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<CategoryRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok: boolean) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi.get<CategoryRow[]>('/categories')
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.del(`/categories/${deleting.id}`);
      showToast(`Deleted "${deleting.name}"`, true);
    } catch (e: any) {
      showToast(e.message, false);
    }
    setDeleting(null);
    load();
  };

  const handleSave = async (fd: FormData) => {
    setSaving(true);
    try {
      if (editing) {
        await adminApi.upload(`/categories/${editing.id}`, fd, 'PUT');
        showToast(`Updated "${editing.name}"`, true);
      } else {
        await adminApi.upload('/categories', fd, 'POST');
        showToast('Category created', true);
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
    return <CategoryForm item={editing} saving={saving} onSave={handleSave} onCancel={() => { setEditing(null); setCreating(false); }} />;
  }

  return (
    <>
      {toast && (
        <div className={`fixed top-4 right-4 z-[200] rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}
      <PageHeader title="Categories" subtitle="Organize your products into categories. Customers use these to browse your store.">
        <Btn onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add Category</Btn>
      </PageHeader>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : items.length === 0 ? <Empty message="No categories found" /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <div key={c.id} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-start gap-3">
                {c.image ? (
                  <img src={imgSrc(c.image)} alt="" className="h-14 w-14 rounded-lg object-cover" />
                ) : (
                  <div className="grid h-14 w-14 place-items-center rounded-lg bg-gray-100 shrink-0"><ImageIcon className="h-5 w-5 text-gray-400" /></div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.slug}</p>
                  {c.description && <p className="mt-1 text-xs text-gray-500 line-clamp-2">{c.description}</p>}
                </div>
              </div>
              <div className="mt-4 flex gap-2">
                <Btn size="sm" variant="secondary" onClick={() => setEditing(c)}><Pencil className="h-3 w-3" /> Edit</Btn>
                <Btn size="sm" variant="ghost" onClick={() => setDeleting(c)}><Trash2 className="h-3 w-3" /></Btn>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog open={!!deleting} title="Delete Category" message={`Delete "${deleting?.name}"? Products in this category may be affected.`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}

function CategoryForm({ item, saving, onSave, onCancel }: {
  item: CategoryRow | null; saving: boolean; onSave: (fd: FormData) => void; onCancel: () => void;
}) {
  const [name, setName] = useState(item?.name ?? '');
  const [description, setDescription] = useState(item?.description ?? '');
  const [sortOrder, setSortOrder] = useState(item?.sortOrder?.toString() ?? '0');
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('name', name);
    fd.append('description', description);
    fd.append('sortOrder', sortOrder);
    if (file) fd.append('image', file);
    else if (imageUrl.trim()) fd.append('imageUrl', imageUrl.trim());
    onSave(fd);
  };

  return (
    <div>
      <PageHeader title={item ? `Edit: ${item.name}` : 'New Category'}>
        <Btn variant="ghost" onClick={onCancel}>← Back</Btn>
      </PageHeader>
      <form onSubmit={handleSubmit} className="max-w-lg space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Name *</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Sort Order</label>
          <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Image</label>
          {item?.image && <img src={imgSrc(item.image)} alt="" className="mt-1 h-20 w-20 rounded-lg object-cover" />}
          <input type="file" accept="image/*" onChange={(e) => { setFile(e.target.files?.[0] || null); if (e.target.files?.[0]) setImageUrl(''); }} className="mt-2 block text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700" />
          {file && <img src={URL.createObjectURL(file)} alt="" className="mt-2 h-20 w-20 rounded-lg object-cover border border-indigo-200" />}
          <div className="mt-3 flex items-center gap-2">
            <Link2 className="h-4 w-4 text-gray-500 shrink-0" />
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => { setImageUrl(e.target.value); if (e.target.value) setFile(null); }}
              placeholder="Or paste image URL here"
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          {imageUrl && !file && (
            <img src={imageUrl} alt="" className="mt-2 h-20 w-20 rounded-lg object-cover border border-green-200" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
          )}
        </div>
        <div className="flex gap-3 pt-2">
          <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : item ? 'Update' : 'Create'}</Btn>
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        </div>
      </form>
    </div>
  );
}
