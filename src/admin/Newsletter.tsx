import { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, Loading, ErrorBox, Empty, Pagination, Badge, ConfirmDialog } from './components';

interface SubRow { id: string; email: string; active: boolean; createdAt: string }

export default function Newsletter() {
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterActive, setFilterActive] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<SubRow | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '50' });
    if (filterActive) params.set('active', filterActive);
    adminApi.get<{ subscribers: SubRow[]; total: number }>(`/newsletter?${params}`)
      .then((d) => { setSubs(d.subscribers); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, filterActive]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleting) return;
    await adminApi.del(`/newsletter/${deleting.id}`);
    setDeleting(null);
    load();
  };

  return (
    <>
      <PageHeader title="Newsletter Subscribers" subtitle="People who signed up for your newsletter. You can export this list for your email tool." />

      <div className="mb-4">
        <select value={filterActive} onChange={(e) => { setFilterActive(e.target.value); setPage(1); }} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
          <option value="">All subscribers</option>
          <option value="true">Active</option>
          <option value="false">Unsubscribed</option>
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : subs.length === 0 ? <Empty message="No subscribers found" /> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {subs.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{s.email}</td>
                  <td className="px-4 py-3"><Badge color={s.active ? 'green' : 'gray'}>{s.active ? 'Active' : 'Unsubscribed'}</Badge></td>
                  <td className="px-4 py-3 text-xs text-gray-500">{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setDeleting(s)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={total} limit={50} onChange={setPage} />
      <ConfirmDialog open={!!deleting} title="Delete Subscriber" message={`Remove "${deleting?.email}" permanently?`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
