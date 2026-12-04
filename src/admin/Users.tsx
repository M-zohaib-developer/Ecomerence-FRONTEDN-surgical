import { useCallback, useEffect, useState, Fragment } from 'react';
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import {
  PageHeader, SearchInput, Btn, Loading, ErrorBox, Empty,
  Pagination, Badge, ConfirmDialog, Toast,
} from './components';

interface OrderSummary {
  id: string; total: number; status: string; createdAt: string;
}
interface UserRow {
  id: string; name: string; email: string; role: string;
  phone: string | null; avatar: string | null;
  totalOrders: number; lifetimeSpend: number;
  createdAt: string;
}

const statusColor = (s: string): 'green' | 'yellow' | 'blue' | 'red' | 'gray' => {
  const m: Record<string, 'green' | 'yellow' | 'blue' | 'red' | 'gray'> = {
    delivered: 'green', shipped: 'blue', confirmed: 'yellow', pending: 'gray', cancelled: 'red',
  };
  return m[s] ?? 'gray';
};

export default function Users() {
  const [users, setUsers]           = useState<UserRow[]>([]);
  const [total, setTotal]           = useState(0);
  const [page, setPage]             = useState(1);
  const [q, setQ]                   = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const [editing, setEditing]       = useState<UserRow | null>(null);
  const [deleting, setDeleting]     = useState<UserRow | null>(null);
  const [saving, setSaving]         = useState(false);
  const [expanded, setExpanded]     = useState<string | null>(null);
  const [orderHistory, setOrderHistory] = useState<Record<string, OrderSummary[]>>({});
  const [toast, setToast]           = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (q) params.set('q', q);
    if (roleFilter) params.set('role', roleFilter);
    adminApi.get<{ users: UserRow[]; total: number }>(`/users?${params}`)
      .then((d) => { setUsers(d.users); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, q, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const toggleExpand = async (userId: string) => {
    if (expanded === userId) { setExpanded(null); return; }
    setExpanded(userId);
    if (!orderHistory[userId]) {
      try {
        const orders = await adminApi.get<OrderSummary[]>(`/users/${userId}/orders`);
        setOrderHistory((prev) => ({ ...prev, [userId]: orders }));
      } catch {
        setOrderHistory((prev) => ({ ...prev, [userId]: [] }));
      }
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.del(`/users/${deleting.id}`);
      showToast(`Deleted ${deleting.name}`, true);
      setDeleting(null);
      load();
    } catch (e: any) {
      showToast(e.message, false);
      setDeleting(null);
    }
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await adminApi.put(`/users/${editing.id}`, {
        name: editing.name, email: editing.email,
        role: editing.role, phone: editing.phone,
      });
      showToast('User updated', true);
      setEditing(null);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}

      <PageHeader
        title="Customers"
        subtitle="Registered users with order counts and lifetime spend."
      />

      <div className="mb-3 flex flex-wrap gap-2 items-center">
        <div className="w-56">
          <SearchInput
            value={q}
            onChange={(v) => { setQ(v); setPage(1); }}
            placeholder="Search by name or email…"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
          className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="customer">Customer</option>
        </select>
      </div>

      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : loading ? (
        <Loading />
      ) : users.length === 0 ? (
        <Empty message="No users found" />
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                <th className="px-3 py-2.5">Customer</th>
                <th className="px-3 py-2.5">Role</th>
                <th className="px-3 py-2.5 hidden sm:table-cell">Orders</th>
                <th className="px-3 py-2.5 hidden md:table-cell">Lifetime Spend</th>
                <th className="px-3 py-2.5 hidden lg:table-cell">Joined</th>
                <th className="px-3 py-2.5 w-24">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => (
                <Fragment key={u.id}>
                  <tr
                    className="hover:bg-gray-50 cursor-pointer"
                    onClick={() => toggleExpand(u.id)}
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-indigo-100 grid place-items-center text-[11px] font-semibold text-indigo-700 shrink-0">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-gray-900 leading-tight">{u.name}</p>
                          <p className="text-[11px] text-gray-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <Badge color={u.role === 'admin' ? 'indigo' : 'gray'}>{u.role}</Badge>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-gray-700 font-medium hidden sm:table-cell">
                      {u.totalOrders}
                    </td>
                    <td className="px-3 py-2.5 text-xs font-medium text-gray-700 hidden md:table-cell">
                      ${Number(u.lifetimeSpend).toFixed(2)}
                    </td>
                    <td className="px-3 py-2.5 text-[11px] text-gray-400 hidden lg:table-cell">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-0.5">
                        <button
                          onClick={() => toggleExpand(u.id)}
                          title="Order history"
                          className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                          {expanded === u.id
                            ? <ChevronUp className="h-3.5 w-3.5" />
                            : <ChevronDown className="h-3.5 w-3.5" />
                          }
                        </button>
                        <button
                          onClick={() => setEditing({ ...u })}
                          title="Edit"
                          className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleting(u)}
                          title="Delete"
                          className="grid h-7 w-7 place-items-center rounded text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Expanded order history */}
                  {expanded === u.id && (
                    <tr key={`${u.id}-orders`} className="bg-gray-50">
                      <td colSpan={6} className="px-4 py-3">
                        {!orderHistory[u.id] ? (
                          <p className="text-xs text-gray-400">Loading…</p>
                        ) : orderHistory[u.id].length === 0 ? (
                          <p className="text-xs text-gray-400">No orders for this customer.</p>
                        ) : (
                          <div>
                            <p className="text-[11px] font-semibold text-gray-500 mb-2 uppercase tracking-wider">
                              Order History
                            </p>
                            <div className="overflow-x-auto">
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="text-[11px] text-gray-400 text-left">
                                    <th className="pb-1.5 font-medium">Order ID</th>
                                    <th className="pb-1.5 font-medium">Total</th>
                                    <th className="pb-1.5 font-medium">Status</th>
                                    <th className="pb-1.5 font-medium">Date</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                  {orderHistory[u.id].map((o) => (
                                    <tr key={o.id}>
                                      <td className="py-1.5 font-mono text-[11px] text-gray-500">
                                        #{o.id.slice(0, 8)}
                                      </td>
                                      <td className="py-1.5 font-medium text-gray-800">
                                        ${Number(o.total).toFixed(2)}
                                      </td>
                                      <td className="py-1.5">
                                        <Badge color={statusColor(o.status)}>{o.status}</Badge>
                                      </td>
                                      <td className="py-1.5 text-gray-400">
                                        {new Date(o.createdAt).toLocaleDateString()}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />

      {/* Edit modal */}
      {editing && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[1px]"
          onClick={() => setEditing(null)}
        >
          <div
            className="mx-4 w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-semibold text-gray-900 mb-3">Edit User</h3>
            <div className="space-y-3">
              {[
                { label: 'Name', key: 'name', type: 'text' },
                { label: 'Email', key: 'email', type: 'email' },
                { label: 'Phone', key: 'phone', type: 'tel' },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
                  <input
                    type={type}
                    value={(editing as any)[key] ?? ''}
                    onChange={(e) => setEditing({ ...editing, [key]: e.target.value || null })}
                    className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Role</label>
                <select
                  value={editing.role}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                  className="w-full rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Btn variant="secondary" size="sm" onClick={() => setEditing(null)}>Cancel</Btn>
              <Btn size="sm" disabled={saving} onClick={handleSave}>
                {saving ? 'Saving…' : 'Save'}
              </Btn>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete User"
        message={`Delete "${deleting?.name}" (${deleting?.email})? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}
