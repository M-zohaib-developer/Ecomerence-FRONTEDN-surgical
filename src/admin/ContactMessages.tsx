import { useCallback, useEffect, useState } from 'react';
import { Check, Trash2, X } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, Loading, ErrorBox, Empty, Pagination, Badge, ConfirmDialog } from './components';

interface MessageRow { id: string; name: string; email: string; subject: string | null; message: string; handled: boolean; createdAt: string }

export default function ContactMessages() {
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filterHandled, setFilterHandled] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<MessageRow | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (filterHandled) params.set('handled', filterHandled);
    adminApi.get<{ messages: MessageRow[]; total: number }>(`/contact?${params}`)
      .then((d) => { setMessages(d.messages); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, filterHandled]);

  useEffect(() => { load(); }, [load]);

  const toggleHandled = async (m: MessageRow) => {
    await adminApi.put(`/contact/${m.id}`, { handled: !m.handled });
    load();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await adminApi.del(`/contact/${deleting.id}`);
    setDeleting(null);
    load();
  };

  return (
    <>
      <PageHeader title="Customer Messages" subtitle="Messages sent through your contact form. Mark them as handled when you've replied." />

      <div className="mb-4">
        <select value={filterHandled} onChange={(e) => { setFilterHandled(e.target.value); setPage(1); }} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
          <option value="">All messages</option>
          <option value="false">Unhandled</option>
          <option value="true">Handled</option>
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : messages.length === 0 ? <Empty message="No messages found" /> : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-gray-900">{m.name}</p>
                    <span className="text-xs text-gray-500">{m.email}</span>
                    <Badge color={m.handled ? 'green' : 'yellow'}>{m.handled ? 'Handled' : 'New'}</Badge>
                  </div>
                  {m.subject && <p className="mt-1 text-sm font-medium text-gray-800">{m.subject}</p>}
                  <p className="mt-2 text-sm text-gray-600 whitespace-pre-wrap">{m.message}</p>
                  <p className="mt-2 text-xs text-gray-400">{new Date(m.createdAt).toLocaleString()}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => toggleHandled(m)}
                    className={`grid h-8 w-8 place-items-center rounded-lg ${m.handled ? 'text-yellow-600 hover:bg-yellow-50' : 'text-green-600 hover:bg-green-50'}`}
                    title={m.handled ? 'Mark as unhandled' : 'Mark as handled'}
                  >
                    {m.handled ? <X className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                  </button>
                  <button onClick={() => setDeleting(m)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />
      <ConfirmDialog open={!!deleting} title="Delete Message" message={`Delete message from "${deleting?.name}"?`} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
