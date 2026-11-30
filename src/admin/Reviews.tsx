import { useCallback, useEffect, useState } from 'react';
import { Check, Star, Trash2, X } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, Btn, Loading, ErrorBox, Empty, Pagination, Badge, ConfirmDialog } from './components';

interface ReviewRow {
  id: string; author: string; rating: number; title: string | null; body: string;
  approved: boolean; createdAt: string;
  product?: { id: string; name: string; slug: string };
}

export default function Reviews() {
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterApproved, setFilterApproved] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<ReviewRow | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (filterApproved) params.set('approved', filterApproved);
    adminApi.get<{ reviews: ReviewRow[]; total: number }>(`/reviews?${params}`)
      .then((d) => { setReviews(d.reviews); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, filterApproved]);

  useEffect(() => { load(); }, [load]);

  const toggleApproval = async (r: ReviewRow) => {
    await adminApi.put(`/reviews/${r.id}`, { approved: !r.approved });
    load();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await adminApi.del(`/reviews/${deleting.id}`);
    setDeleting(null);
    load();
  };

  return (
    <>
      <PageHeader title="Reviews" subtitle="Approve or delete product reviews from customers." />

      <div className="mb-4">
        <select value={filterApproved} onChange={(e) => { setFilterApproved(e.target.value); setPage(1); }} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
          <option value="">All reviews</option>
          <option value="true">Approved</option>
          <option value="false">Pending</option>
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : reviews.length === 0 ? <Empty message="No reviews found" /> : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{r.author}</p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                    <Badge color={r.approved ? 'green' : 'yellow'}>{r.approved ? 'Approved' : 'Pending'}</Badge>
                  </div>
                  {r.product && <p className="mt-0.5 text-xs text-gray-500">on {r.product.name}</p>}
                  {r.title && <p className="mt-2 text-sm font-medium text-gray-800">{r.title}</p>}
                  <p className="mt-1 text-sm text-gray-600 line-clamp-3">{r.body}</p>
                  <p className="mt-2 text-xs text-gray-400">{new Date(r.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => toggleApproval(r)}
                    className={`grid h-8 w-8 place-items-center rounded-lg ${r.approved ? 'text-yellow-600 hover:bg-yellow-50' : 'text-green-600 hover:bg-green-50'}`}
                    title={r.approved ? 'Unapprove' : 'Approve'}
                  >
                    {r.approved ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  </button>
                  <button onClick={() => setDeleting(r)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />
      <ConfirmDialog open={!!deleting} title="Delete Review" message={`Delete review by "${deleting?.author}"? This cannot be undone.`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
