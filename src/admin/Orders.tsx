import { useCallback, useEffect, useState } from 'react';
import { Archive, ChevronLeft, History, Printer, RotateCcw, Truck } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import {
  PageHeader, SearchInput, Btn, Loading, ErrorBox, Empty,
  Pagination, Badge, ConfirmDialog, DateRangePicker, Toast,
} from './components';

interface OrderItem {
  id: string; productName: string; unitPrice: number; quantity: number; variant: string | null;
}
interface OrderRow {
  id: string; email: string; fullName: string; address: string; apartment?: string | null; city: string;
  postalCode: string; country: string; phone: string | null;
  shippingMethod?: string; paymentMethod?: string; paymentStatus?: string;
  billingAddress?: BillingAddress | null;
  subtotal: number; shipping: number; total: number; currency: string;
  status: string; notes: string | null;
  trackingNumber: string | null; trackingCarrier: string | null;
  createdAt: string; updatedAt: string; deletedAt?: string | null; items: OrderItem[];
  statusEvents?: StatusEvent[];
}
interface BillingAddress {
  fullName: string; address: string; apartment: string | null; city: string;
  postalCode: string; country: string; phone: string | null;
}
const PAYMENT_LABEL: Record<string, string> = { cod: 'Cash on Delivery', bank_transfer: 'Bank Transfer' };
const PAYMENT_STATUSES = ['unpaid', 'paid', 'refunded'] as const;
const payColor = (s?: string): 'green' | 'yellow' | 'gray' =>
  s === 'paid' ? 'green' : s === 'refunded' ? 'gray' : 'yellow';
const cap = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

interface StatusEvent {
  id: string; status: string; changedBy: string | null; createdAt: string;
}

/** Escape customer-entered text before it goes into the printable invoice HTML. */
const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!
));

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const;

const statusColor = (s: string): 'green' | 'yellow' | 'blue' | 'red' | 'gray' => {
  const m: Record<string, 'green' | 'yellow' | 'blue' | 'red' | 'gray'> = {
    delivered: 'green', shipped: 'blue', confirmed: 'yellow', pending: 'gray', cancelled: 'red',
  };
  return m[s] ?? 'gray';
};

export default function Orders() {
  const [orders, setOrders]       = useState<OrderRow[]>([]);
  const [total, setTotal]         = useState(0);
  const [page, setPage]           = useState(1);
  const [q, setQ]                 = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [from, setFrom]           = useState('');
  const [to, setTo]               = useState('');
  const [archived, setArchived]   = useState(false);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState('');
  const [viewing, setViewing]     = useState<OrderRow | null>(null);
  const [deleting, setDeleting]   = useState<OrderRow | null>(null);
  const [toast, setToast]         = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const params = new URLSearchParams({ page: String(page), limit: '20' });
    if (q) params.set('q', q);
    if (statusFilter) params.set('status', statusFilter);
    if (from) params.set('from', from);
    if (to)   params.set('to', to);
    if (archived) params.set('archived', '1');
    adminApi.get<{ orders: OrderRow[]; total: number }>(`/orders?${params}`)
      .then((d) => { setOrders(d.orders); setTotal(d.total); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, q, statusFilter, from, to, archived]);

  useEffect(() => { load(); }, [load]);

  // Open the detail view, then load the full order (with its status timeline).
  const openOrder = (o: OrderRow) => {
    setViewing(o);
    adminApi.get<OrderRow>(`/orders/${o.id}`)
      .then((full) => setViewing((v) => (v?.id === full.id ? full : v)))
      .catch((e) => showToast(e.message, false));
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      const full = await adminApi.put<OrderRow>(`/orders/${id}`, { status });
      setViewing((v) => (v?.id === id ? full : v));
      showToast(`Status set to ${status}`, true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    }
  };

  const updatePayment = async (id: string, paymentStatus: string) => {
    try {
      const full = await adminApi.put<OrderRow>(`/orders/${id}`, { paymentStatus });
      setViewing((v) => (v?.id === id ? full : v));
      showToast(`Payment marked ${paymentStatus}`, true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    }
  };

  const restoreOrder = async (id: string) => {
    try {
      const full = await adminApi.post<OrderRow>(`/orders/${id}/restore`);
      setViewing((v) => (v?.id === id ? full : v));
      showToast('Order restored', true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    }
  };

  const updateTracking = async (id: string, trackingNumber: string, trackingCarrier: string) => {
    try {
      await adminApi.put(`/orders/${id}/tracking`, { trackingNumber, trackingCarrier });
      showToast('Tracking saved', true);
      load();
      if (viewing?.id === id) {
        setViewing((v) => v ? { ...v, trackingNumber, trackingCarrier } : null);
      }
    } catch (e: any) {
      showToast(e.message, false);
    }
  };

  const updateNotes = async (id: string, notes: string) => {
    try {
      await adminApi.put(`/orders/${id}`, { notes });
      showToast('Notes saved', true);
      load();
      if (viewing?.id === id) setViewing((v) => v ? { ...v, notes } : null);
    } catch (e: any) {
      showToast(e.message, false);
    }
  };

  // "Delete" archives: the order is hidden from lists and dashboard totals but kept.
  const handleArchive = async () => {
    if (!deleting) return;
    const id = deleting.id;
    try {
      await adminApi.del(`/orders/${id}`);
      setDeleting(null);
      setViewing(null);
      showToast('Order archived', true);
      load();
    } catch (e: any) {
      setDeleting(null);
      showToast(e.message, false);
    }
  };

  const archiveDialog = (
    <ConfirmDialog
      open={!!deleting}
      title="Archive Order"
      message="Archive this order? It is hidden from the order list and dashboard totals, but nothing is erased: you can restore it from “Show archived”."
      onConfirm={handleArchive}
      onCancel={() => setDeleting(null)}
    />
  );

  const handlePrint = (o: OrderRow) => {
    const html = printInvoice(o);
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 400);
  };

  /* ── Order detail view ── */
  if (viewing) {
    return (
      <>
        <OrderDetail
          key={viewing.id}
          order={viewing}
          onBack={() => setViewing(null)}
          onStatusChange={(status) => updateStatus(viewing.id, status)}
          onPaymentChange={(ps) => updatePayment(viewing.id, ps)}
          onTrackingChange={updateTracking}
          onNotesChange={updateNotes}
          onPrint={() => handlePrint(viewing)}
          onArchive={() => setDeleting(viewing)}
          onRestore={() => restoreOrder(viewing.id)}
          toast={toast}
        />
        {archiveDialog}
      </>
    );
  }

  return (
    <>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}
      <PageHeader title="Orders" subtitle="Manage customer orders, update status, add tracking." />

      {/* Filters */}
      <div className="mb-3 flex flex-wrap gap-2 items-center">
        <div className="w-56">
          <SearchInput value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Search name or email…" />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
          ))}
        </select>
        <DateRangePicker
          from={from}
          to={to}
          onChange={(f, t) => { setFrom(f); setTo(t); setPage(1); }}
        />
        <label className="ml-1 inline-flex items-center gap-1.5 text-xs text-gray-600">
          <input
            type="checkbox"
            checked={archived}
            onChange={(e) => { setArchived(e.target.checked); setPage(1); }}
            className="h-3.5 w-3.5 rounded border-gray-300"
          />
          Show archived
        </label>
      </div>

      {error ? (
        <ErrorBox message={error} onRetry={load} />
      ) : loading ? (
        <Loading />
      ) : orders.length === 0 ? (
        <Empty message={archived ? 'No archived orders' : 'No orders found'} />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                <th className="px-3 py-2.5">Order</th>
                <th className="px-3 py-2.5">Customer</th>
                <th className="px-3 py-2.5">Total</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5 hidden lg:table-cell">Payment</th>
                <th className="px-3 py-2.5 hidden md:table-cell">Tracking</th>
                <th className="px-3 py-2.5 hidden sm:table-cell">Date</th>
                <th className="px-3 py-2.5 w-16">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2.5 font-mono text-[11px] text-gray-500">
                    #{o.id.slice(0, 8)}
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="text-xs font-medium text-gray-900">{o.fullName}</p>
                    <p className="text-[11px] text-gray-500">{o.email}</p>
                  </td>
                  <td className="px-3 py-2.5 text-sm font-medium">${Number(o.total).toFixed(2)}</td>
                  <td className="px-3 py-2.5">
                    <Badge color={statusColor(o.status)}>{o.status}</Badge>
                  </td>
                  <td className="px-3 py-2.5 hidden lg:table-cell">
                    <p className="text-[11px] text-gray-600">{PAYMENT_LABEL[o.paymentMethod ?? 'cod'] ?? o.paymentMethod}</p>
                    <Badge color={payColor(o.paymentStatus)}>{o.paymentStatus ?? 'unpaid'}</Badge>
                  </td>
                  <td className="px-3 py-2.5 hidden md:table-cell">
                    {o.trackingNumber ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-green-700">
                        <Truck className="h-3 w-3" />{o.trackingNumber}
                      </span>
                    ) : (
                      <span className="text-[11px] text-gray-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-gray-400 hidden sm:table-cell">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-3 py-2.5">
                    <button
                      onClick={() => openOrder(o)}
                      className="rounded-md px-2 py-1 text-[11px] font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} total={total} limit={20} onChange={setPage} />
      {archiveDialog}
    </>
  );
}

/* ── Order Detail ── */
function OrderDetail({
  order, onBack, onStatusChange, onPaymentChange, onTrackingChange, onNotesChange, onPrint, onArchive, onRestore, toast,
}: {
  order: OrderRow;
  onBack: () => void;
  onStatusChange: (status: string) => void;
  onPaymentChange: (paymentStatus: string) => void;
  onTrackingChange: (id: string, number: string, carrier: string) => void;
  onNotesChange: (id: string, notes: string) => void;
  onPrint: () => void;
  onArchive: () => void;
  onRestore: () => void;
  toast: { msg: string; ok: boolean } | null;
}) {
  const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber ?? '');
  const [trackingCarrier, setTrackingCarrier] = useState(order.trackingCarrier ?? '');
  const [notes, setNotes] = useState(order.notes ?? '');

  return (
    <div>
      {toast && <Toast msg={toast.msg} ok={toast.ok} />}
      <PageHeader title={`Order #${order.id.slice(0, 8).toUpperCase()}`}>
        <Btn variant="ghost" size="sm" onClick={onBack}><ChevronLeft className="h-3.5 w-3.5" /> Back</Btn>
        <Btn variant="secondary" size="sm" onClick={onPrint}><Printer className="h-3.5 w-3.5" /> Print Invoice</Btn>
        {order.deletedAt ? (
          <Btn variant="secondary" size="sm" onClick={onRestore}><RotateCcw className="h-3.5 w-3.5" /> Restore</Btn>
        ) : (
          <Btn variant="danger" size="sm" onClick={onArchive}><Archive className="h-3.5 w-3.5" /> Archive</Btn>
        )}
      </PageHeader>

      <div className="max-w-3xl space-y-4">
        {order.deletedAt && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-800">
            Archived {new Date(order.deletedAt).toLocaleString()}. It is hidden from the order list and
            dashboard totals. Restore it to bring it back.
          </div>
        )}
        {/* Customer + shipping side-by-side */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Customer</h4>
            <p className="text-sm text-gray-800">{order.fullName}</p>
            <p className="text-xs text-gray-500 mt-0.5">{order.email}</p>
            {order.phone && <p className="text-xs text-gray-500">{order.phone}</p>}
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Shipping Address</h4>
            <p className="text-xs text-gray-700 leading-relaxed">
              {order.address}<br />
              {order.apartment && <>{order.apartment}<br /></>}
              {order.city}, {order.postalCode}<br />
              {order.country}
            </p>
            <p className="mt-2 text-[11px] text-gray-500">Method: {cap(order.shippingMethod ?? 'standard')}</p>
          </div>
        </div>

        {/* Payment + billing */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Payment</h4>
            <p className="text-sm text-gray-800">{PAYMENT_LABEL[order.paymentMethod ?? 'cod'] ?? order.paymentMethod}</p>
            <div className="mt-2 flex items-center gap-2">
              <label htmlFor="pay-status" className="text-[11px] text-gray-500">Payment status</label>
              <select
                id="pay-status"
                value={order.paymentStatus ?? 'unpaid'}
                onChange={(e) => onPaymentChange(e.target.value)}
                className="rounded-md border border-gray-300 px-2 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              >
                {PAYMENT_STATUSES.map((p) => <option key={p} value={p}>{cap(p)}</option>)}
              </select>
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h4 className="text-xs font-semibold text-gray-700 mb-2">Billing Address</h4>
            {order.billingAddress ? (
              <p className="text-xs text-gray-700 leading-relaxed">
                {order.billingAddress.fullName}<br />
                {order.billingAddress.address}<br />
                {order.billingAddress.apartment && <>{order.billingAddress.apartment}<br /></>}
                {order.billingAddress.city}, {order.billingAddress.postalCode}<br />
                {order.billingAddress.country}
                {order.billingAddress.phone && <><br />{order.billingAddress.phone}</>}
              </p>
            ) : (
              <p className="text-xs text-gray-500">Same as shipping address</p>
            )}
          </div>
        </div>

        {/* Status + date */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-gray-700">Status</label>
              <select
                value={order.status}
                onChange={(e) => onStatusChange(e.target.value)}
                className="rounded-md border border-gray-300 px-2.5 py-1 text-xs focus:border-indigo-500 focus:outline-none"
              >
                {(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'] as const).map((s) => (
                  <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-400 ml-auto">
              Placed {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Status timeline */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
            <History className="h-3.5 w-3.5" /> Status History
          </h4>
          {!order.statusEvents ? (
            <p className="text-xs text-gray-400">Loading…</p>
          ) : order.statusEvents.length === 0 ? (
            <p className="text-xs text-gray-400">No status changes recorded.</p>
          ) : (
            <ol className="space-y-2">
              {order.statusEvents.map((ev) => (
                <li key={ev.id} className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge color={statusColor(ev.status)}>{ev.status}</Badge>
                  <span className="text-gray-500">{new Date(ev.createdAt).toLocaleString()}</span>
                  {ev.changedBy && <span className="text-gray-400">· {ev.changedBy}</span>}
                </li>
              ))}
            </ol>
          )}
        </div>

        {/* Tracking */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
            <Truck className="h-3.5 w-3.5" /> Fulfillment Tracking
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-gray-600 mb-1">Tracking Number</label>
              <input
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. DHL-123456789"
                className="w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-600 mb-1">Carrier</label>
              <input
                value={trackingCarrier}
                onChange={(e) => setTrackingCarrier(e.target.value)}
                placeholder="e.g. DHL Express"
                className="w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-3">
            <Btn size="sm" onClick={() => onTrackingChange(order.id, trackingNumber, trackingCarrier)}>
              Save Tracking
            </Btn>
          </div>
        </div>

        {/* Notes */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="text-xs font-semibold text-gray-700 mb-2">Order Notes</h4>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Add a note about this order…"
            className="w-full rounded-md border border-gray-300 px-2.5 py-1.5 text-xs focus:border-indigo-500 focus:outline-none resize-none"
          />
          <div className="mt-2">
            <Btn size="sm" variant="secondary" onClick={() => onNotesChange(order.id, notes)}>
              Save Note
            </Btn>
          </div>
        </div>

        {/* Items table */}
        <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5 text-right">Qty</th>
                <th className="px-4 py-2.5 text-right">Price</th>
                <th className="px-4 py-2.5 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2.5">
                    <span className="font-medium text-gray-800 text-xs">{item.productName}</span>
                    {item.variant && (
                      <span className="ml-1.5 text-[11px] text-gray-400">({item.variant})</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-xs text-right">{item.quantity}</td>
                  <td className="px-4 py-2.5 text-xs text-right">${Number(item.unitPrice).toFixed(2)}</td>
                  <td className="px-4 py-2.5 text-xs font-medium text-right">
                    ${(Number(item.unitPrice) * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="border-t border-gray-200 text-xs">
              <tr>
                <td className="px-4 py-2 text-right text-gray-500" colSpan={3}>Subtotal</td>
                <td className="px-4 py-2 text-right font-medium">${Number(order.subtotal).toFixed(2)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2 text-right text-gray-500" colSpan={3}>Shipping</td>
                <td className="px-4 py-2 text-right font-medium">${Number(order.shipping).toFixed(2)}</td>
              </tr>
              <tr className="text-sm font-semibold text-gray-900">
                <td className="px-4 py-2.5 text-right" colSpan={3}>Total</td>
                <td className="px-4 py-2.5 text-right">${Number(order.total).toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ── Print invoice HTML ── */
function printInvoice(o: OrderRow): string {
  const rows = o.items.map((it) => `
    <tr>
      <td style="padding:8px 12px;border-bottom:1px solid #eee">${esc(it.productName)}${it.variant ? ` (${esc(it.variant)})` : ''}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right">${it.quantity}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right">$${Number(it.unitPrice).toFixed(2)}</td>
      <td style="padding:8px 12px;border-bottom:1px solid #eee;text-align:right;font-weight:600">$${(Number(it.unitPrice) * it.quantity).toFixed(2)}</td>
    </tr>`).join('');

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice #${o.id.slice(0, 8).toUpperCase()}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111; padding: 48px; font-size: 13px; line-height: 1.5; }
    h1 { font-size: 28px; font-weight: 700; letter-spacing: -0.02em; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; }
    .label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #666; margin-bottom: 4px; }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 32px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: #666; padding: 10px 12px; border-bottom: 2px solid #111; text-align: left; }
    th:last-child, td:last-child { text-align: right; }
    th:nth-child(2), td:nth-child(2), th:nth-child(3), td:nth-child(3) { text-align: right; }
    tfoot tr td { padding: 8px 12px; }
    tfoot tr:last-child td { font-weight: 700; font-size: 15px; border-top: 2px solid #111; }
    .tracking { margin-top: 24px; padding: 12px 16px; background: #f5f5f5; border-radius: 6px; font-size: 12px; }
    @media print { body { padding: 24px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.14em;color:#0D9488;margin-bottom:8px">SurgiPro</div>
      <h1>Invoice</h1>
      <p style="margin-top:4px;color:#666">#${o.id.slice(0, 8).toUpperCase()}</p>
    </div>
    <div style="text-align:right">
      <p class="label">Date</p>
      <p>${new Date(o.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
      <p style="margin-top:12px" class="label">Status</p>
      <p style="font-weight:600;text-transform:capitalize">${esc(o.status)}</p>
      <p style="margin-top:12px" class="label">Payment</p>
      <p>${esc(PAYMENT_LABEL[o.paymentMethod ?? 'cod'] ?? o.paymentMethod)} · <span style="text-transform:capitalize">${esc(o.paymentStatus ?? 'unpaid')}</span></p>
    </div>
  </div>
  <div class="grid2">
    <div>
      <p class="label">Bill To</p>
      ${o.billingAddress ? `
      <p style="font-weight:600">${esc(o.billingAddress.fullName)}</p>
      <p>${esc(o.email)}</p>
      <p>${esc(o.billingAddress.address)}</p>
      ${o.billingAddress.apartment ? `<p>${esc(o.billingAddress.apartment)}</p>` : ''}
      <p>${esc(o.billingAddress.city)}, ${esc(o.billingAddress.postalCode)}</p>
      <p>${esc(o.billingAddress.country)}</p>
      ${o.billingAddress.phone ? `<p>${esc(o.billingAddress.phone)}</p>` : ''}` : `
      <p style="font-weight:600">${esc(o.fullName)}</p>
      <p>${esc(o.email)}</p>
      ${o.phone ? `<p>${esc(o.phone)}</p>` : ''}`}
    </div>
    <div>
      <p class="label">Ship To</p>
      <p>${esc(o.address)}</p>
      ${o.apartment ? `<p>${esc(o.apartment)}</p>` : ''}
      <p>${esc(o.city)}, ${esc(o.postalCode)}</p>
      <p>${esc(o.country)}</p>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Qty</th>
        <th>Unit Price</th>
        <th>Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
    <tfoot>
      <tr><td colspan="3" style="text-align:right;color:#666">Subtotal</td><td>$${Number(o.subtotal).toFixed(2)}</td></tr>
      <tr><td colspan="3" style="text-align:right;color:#666">Shipping</td><td>$${Number(o.shipping).toFixed(2)}</td></tr>
      <tr><td colspan="3" style="text-align:right">Total (${esc(o.currency || 'USD')})</td><td>$${Number(o.total).toFixed(2)}</td></tr>
    </tfoot>
  </table>
  ${o.trackingNumber ? `
  <div class="tracking">
    <strong>Tracking:</strong> ${esc(o.trackingNumber)}${o.trackingCarrier ? ` via ${esc(o.trackingCarrier)}` : ''}
  </div>` : ''}
  ${o.notes ? `<div class="tracking" style="margin-top:8px"><strong>Notes:</strong> ${esc(o.notes)}</div>` : ''}
  <p style="margin-top:40px;font-size:11px;color:#999;text-align:center">Thank you for your business — SurgiPro Surgical Instruments</p>
</body>
</html>`;
}
