import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, Package, ShoppingCart, TrendingUp, Users, AlertTriangle } from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, StatCard, Loading, ErrorBox, Badge, DateRangePicker, MiniLineChart } from './components';

/* ── Types ── */
interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalSubscribers: number;
  pendingReviews: number;
  unhandledMessages: number;
  revenue: number;
  aov: number;
}

interface TopProduct {
  productId: string;
  productName?: string;
  name?: string;
  totalQty?: number;
  sold?: number;
  totalRevenue?: number;
  revenue?: number;
}
interface LowStockProduct { id: string; name: string; stock: number }
interface RecentOrder {
  id: string; email: string; fullName: string;
  total: number; status: string; createdAt: string;
}

interface DashboardData {
  stats: DashboardStats;
  topProducts: TopProduct[];
  lowStock: LowStockProduct[];
  recentOrders: RecentOrder[];
  dateRange: { from: string; to: string };
}

interface ChartData {
  labels: string[];
  revenue: number[];
  orders: number[];
  interval: 'day' | 'week';
}

const statusColor = (s: string): 'green' | 'yellow' | 'blue' | 'red' | 'gray' => {
  const m: Record<string, 'green' | 'yellow' | 'blue' | 'red' | 'gray'> = {
    delivered: 'green', shipped: 'blue', confirmed: 'yellow', pending: 'gray', cancelled: 'red',
  };
  return m[s] ?? 'gray';
};

/* ── Today in YYYY-MM-DD ── */
const todayStr = () => new Date().toISOString().slice(0, 10);
const thirtyDaysAgo = () => {
  const d = new Date();
  d.setDate(d.getDate() - 30);
  return d.toISOString().slice(0, 10);
};

export default function Dashboard() {
  const [data, setData]       = useState<DashboardData | null>(null);
  const [chart, setChart]     = useState<ChartData | null>(null);
  const [error, setError]     = useState('');
  const [from, setFrom]       = useState('');
  const [to, setTo]           = useState('');
  const [interval, setInterval] = useState<'day' | 'week'>('day');

  const loadDashboard = (f: string, t: string) => {
    const params = new URLSearchParams();
    if (f) params.set('from', f);
    if (t) params.set('to', t);
    const qs = params.toString() ? `?${params}` : '';
    adminApi.get<DashboardData>(`/dashboard${qs}`)
      .then(setData)
      .catch((e) => setError(e.message));
  };

  const loadChart = (f: string, t: string, iv: string) => {
    const params = new URLSearchParams({ interval: iv });
    if (f) params.set('from', f);
    if (t) params.set('to', t);
    adminApi.get<ChartData>(`/dashboard/revenue-chart?${params}`)
      .then(setChart)
      .catch(() => {});
  };

  useEffect(() => {
    setError('');
    loadDashboard(from, to);
    loadChart(from || thirtyDaysAgo(), to || todayStr(), interval);
  }, [from, to, interval]);

  const handleDateChange = (f: string, t: string) => {
    setFrom(f);
    setTo(t);
  };

  if (error) return <ErrorBox message={error} onRetry={() => loadDashboard(from, to)} />;
  if (!data) return <Loading />;

  const { stats, topProducts: rawTopProducts, lowStock, recentOrders } = data;

  // Map backend shape to frontend shape
  const topProducts = (rawTopProducts ?? []).map((p: TopProduct) => ({
    productId: p.productId,
    name: p.name ?? p.productName ?? 'Unknown',
    sold: p.sold ?? p.totalQty ?? 0,
    revenue: p.revenue ?? p.totalRevenue ?? 0,
  }));

  return (
    <div className="space-y-5">
      {/* Header with date filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Dashboard" />
        <DateRangePicker from={from} to={to} onChange={handleDateChange} />
      </div>

      {/* KPI cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={`$${stats.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={DollarSign}
          color="green"
          sub={from || to ? 'filtered period' : 'all time'}
        />
        <StatCard
          label="Avg Order Value"
          value={`$${stats.aov.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          color="blue"
          sub="confirmed + shipped + delivered"
        />
        <StatCard
          label="Orders"
          value={stats.totalOrders}
          icon={ShoppingCart}
          color="amber"
        />
        <StatCard
          label="Products"
          value={stats.totalProducts}
          icon={Package}
          color="default"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Customers" value={stats.totalUsers} icon={Users} />
        <StatCard label="Newsletter" value={stats.totalSubscribers} sub="subscribers" />
        <StatCard
          label="Attention"
          value={`${stats.pendingReviews + stats.unhandledMessages}`}
          sub={`${stats.pendingReviews} reviews · ${stats.unhandledMessages} messages`}
          color={stats.pendingReviews + stats.unhandledMessages > 0 ? 'rose' : 'default'}
        />
      </div>

      {/* Revenue chart + top products */}
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        {/* Chart */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">Revenue</h3>
            <div className="flex gap-1">
              {(['day', 'week'] as const).map((iv) => (
                <button
                  key={iv}
                  onClick={() => setInterval(iv)}
                  className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    interval === iv
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {iv === 'day' ? 'Daily' : 'Weekly'}
                </button>
              ))}
            </div>
          </div>
          {chart ? (
            <MiniLineChart labels={chart.labels} data={chart.revenue} height={80} />
          ) : (
            <div className="h-20 flex items-center justify-center text-xs text-gray-400">
              Loading chart…
            </div>
          )}
          {chart && (
            <p className="mt-1 text-[10px] text-gray-400">
              {chart.labels.length} data points · interval: {chart.interval}
            </p>
          )}
        </div>

        {/* Top products */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">Top Products</h3>
          {topProducts.length === 0 ? (
            <p className="text-xs text-gray-400">No sales in this period.</p>
          ) : (
            <ol className="space-y-2.5">
              {topProducts.slice(0, 5).map((p, i) => (
                <li key={p.productId} className="flex items-start gap-2">
                  <span className="mt-0.5 text-[10px] font-semibold text-gray-400 w-4 shrink-0">
                    {i + 1}.
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-gray-800 truncate leading-tight">{p.name}</p>
                    <p className="text-[10px] text-gray-400">{p.sold} sold · ${p.revenue.toFixed(0)}</p>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {/* Low stock alert */}
      {lowStock.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h3 className="text-sm font-semibold text-amber-800">Low Stock ({lowStock.length})</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map((p) => (
              <Link
                key={p.id}
                to="/admin/products"
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-white px-2.5 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-50 transition-colors"
              >
                {p.name}
                <span className="text-amber-500">({p.stock})</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent orders */}
      <div className="rounded-lg border border-gray-200 bg-white overflow-hidden">
        <div className="border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-gray-900">Recent Orders</h3>
          <Link to="/admin/orders" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
            View all →
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">No orders yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-[11px] font-medium uppercase tracking-wider text-gray-400">
                <th className="px-4 py-2.5">Customer</th>
                <th className="px-4 py-2.5">Total</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 hidden sm:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-gray-900 text-xs">{o.fullName}</p>
                    <p className="text-[11px] text-gray-500">{o.email}</p>
                  </td>
                  <td className="px-4 py-2.5 text-sm font-medium">${Number(o.total).toFixed(2)}</td>
                  <td className="px-4 py-2.5">
                    <Badge color={statusColor(o.status)}>{o.status}</Badge>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-gray-400 hidden sm:table-cell">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
