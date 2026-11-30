import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, Eye } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, SearchInput, Btn, Loading, ErrorBox, Empty, Pagination, Badge, ConfirmDialog } from './components';

interface OrderItem { id: string; productName: string; unitPrice: number; quantity: number; variant: string | null }
interface OrderRow {
  id: string; email: string; fullName: string; address: string; city: string; postalCode: string;
  country: string; phone: string | null; subtotal: number; shipping: number; total: number;
  status: string; notes: string | null; createdAt: string; items: OrderItem[];
}

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;
const statusColor = (s: string): 'green' | 'yellow' | 'blue' | 'red' | 'gray' => {
  const map: Record<string, 'green' | 'yellow' | 'blue' | 'red' | 'gray'> = {
    delivered: 'green', shipped: 'blue', confirmed: 'yellow', pending: 'gray', cancelled: 'red',
  };
  return map[s] ?? 'gray';
};

export default function Orders() {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewing, setViewing] = useState<OrderRow | null>(null);
  const [deleting, setDeleting] = useState<OrderRow | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (q) params.set('q', q);
    if (statusFilter) params.set('status', statusFilter);
    adminApi.get<{ orders: OrderRow[]; total: number }>(`/orders?${params}`)
      .then((d) => { setOrders(d.orders); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, q, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    await adminApi.put(`/orders/${id}`, { status });
    load();
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await adminApi.del(`/orders/${deleting.id}`);
    setDeleting(null);
    load();
  };

  if (viewing) {
    return (
      <div>
        <PageHeader title={`Order #${viewing.id.slice(0, 8)}`}>
          <Btn variant="ghost" onClick={() => setViewing(null)}><ChevronLeft className="h-4 w-4" /> Back</Btn>
        </PageHeader>
        <div className="max-w-3xl space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Customer</h3>
              <p className="text-sm text-gray-700">{viewing.fullName}</p>
              <p className="text-sm text-gray-500">{viewing.email}</p>
              {viewing.phone && <p className="text-sm text-gray-500">{viewing.phone}</p>}
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="text-sm font-semibold text-gray-900 mb-3">Shipping Address</h3>
              <p className="text-sm text-gray-700">{viewing.address}</p>
              <p className="text-sm text-gray-700">{viewing.city}, {viewing.postalCode}</p>
              <p className="text-sm text-gray-700">{viewing.country}</p>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-900">Status</h3>
              <select
                value={viewing.status}
                onChange={(e) => { updateStatus(viewing.id, e.target.value); setViewing({ ...viewing, status: e.target.value }); }}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
              </select>
            </div>
            <Badge color={statusColor(viewing.status)}>{viewing.status}</Badge>
            <p className="mt-2 text-xs text-gray-500">Placed {new Date(viewing.createdAt).toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {viewing.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-3 font-medium text-gray-900">{item.productName}{item.variant && <span className="text-xs text-gray-500 ml-1">({item.variant})</span>}</td>
                    <td className="px-5 py-3">{item.quantity}</td>
                    <td className="px-5 py-3">${Number(item.unitPrice).toFixed(2)}</td>
                    <td className="px-5 py-3 font-medium">${(Number(item.unitPrice) * item.quantity).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-gray-200">
                <tr><td className="px-5 py-2 text-right text-gray-500" colSpan={3}>Subtotal</td><td className="px-5 py-2 font-medium">${Number(viewing.subtotal).toFixed(2)}</td></tr>
                <tr><td className="px-5 py-2 text-right text-gray-500" colSpan={3}>Shipping</td><td className="px-5 py-2 font-medium">${Number(viewing.shipping).toFixed(2)}</td></tr>
                <tr className="text-base"><td className="px-5 py-3 text-right font-semibold text-gray-900" colSpan={3}>Total</td><td className="px-5 py-3 font-semibold text-gray-900">${Number(viewing.total).toFixed(2)}</td></tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Orders" subtitle="View all customer orders. Click the eye icon to see order details and change status." />

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="w-64"><SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search by name or email…" /></div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : orders.length === 0 ? <Empty message="No orders found" /> : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 w-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-gray-500">#{o.id.slice(0, 8)}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{o.fullName}</p>
                    <p className="text-xs text-gray-500">{o.email}</p>
                  </td>
                  <td className="px-4 py-3 font-medium">${Number(o.total).toFixed(2)}</td>
                  <td className="px-4 py-3"><Badge color={statusColor(o.status)}>{o.status}</Badge></td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => setViewing(o)} className="grid h-8 w-8 place-items-center rounded-lg text-gray-500 hover:bg-indigo-50 hover:text-indigo-600">
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />
      <ConfirmDialog open={!!deleting} title="Delete Order" message="Delete this order? This cannot be undone." onConfirm={handleDelete} onCancel={() => setDeleting(null)} />
    </>
  );
}
