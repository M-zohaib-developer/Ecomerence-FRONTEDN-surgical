import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, FileText, Layers, MessageSquare, Package, Settings,
  ShoppingCart, Star, Users,
} from 'lucide-react';
import { adminApi } from '@/lib/adminApi';
import { PageHeader, StatCard, Loading, ErrorBox, Badge } from './components';

interface DashboardData {
  stats: {
    totalProducts: number;
    totalOrders: number;
    totalUsers: number;
    totalSubscribers: number;
    pendingReviews: number;
    unhandledMessages: number;
    revenue: number;
  };
  recentOrders: { id: string; email: string; fullName: string; total: number; status: string; createdAt: string }[];
}

const statusColor = (s: string) => {
  const map: Record<string, 'green' | 'yellow' | 'blue' | 'red' | 'gray'> = {
    delivered: 'green', shipped: 'blue', confirmed: 'yellow', pending: 'gray', cancelled: 'red',
  };
  return map[s] ?? 'gray';
};

const QUICK_LINKS = [
  { to: '/admin/products',          icon: Package,       label: 'Products',        desc: 'Add or edit your products' },
  { to: '/admin/orders',            icon: ShoppingCart,   label: 'Orders',          desc: 'View and manage orders' },
  { to: '/admin/store-settings',    icon: Settings,       label: 'Store Settings',  desc: 'Logo, colors, policies' },
  { to: '/admin/content',           icon: FileText,       label: 'Website Text',    desc: 'Edit text on your pages' },
  { to: '/admin/homepage-sections', icon: Layers,         label: 'Homepage Layout', desc: 'Rearrange homepage sections' },
  { to: '/admin/users',             icon: Users,          label: 'Customers',       desc: 'View customer accounts' },
];

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    adminApi.get<DashboardData>('/dashboard')
      .then(setData)
      .catch((e) => setError(e.message));
  };
  useEffect(load, []);

  if (error) return <ErrorBox message={error} onRetry={load} />;
  if (!data) return <Loading />;

  const { stats, recentOrders } = data;

  return (
    <>
      <PageHeader title="Dashboard" />

      {/* Welcome banner */}
      <div className="mb-6 rounded-xl border border-indigo-100 bg-indigo-50 p-5">
        <h2 className="text-lg font-semibold text-indigo-900">Welcome to your Admin Panel</h2>
        <p className="mt-1 text-sm text-indigo-700">
          Manage your entire store from here — products, orders, website content, settings, and more. Use the menu on the left to navigate.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Revenue" value={`$${stats.revenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} icon={DollarSign} />
        <StatCard label="Total Orders" value={stats.totalOrders} icon={ShoppingCart} />
        <StatCard label="Total Products" value={stats.totalProducts} icon={Package} />
        <StatCard label="Total Customers" value={stats.totalUsers} icon={Users} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Newsletter Subscribers" value={stats.totalSubscribers} />
        <StatCard label="Pending Reviews" value={stats.pendingReviews} icon={Star} />
        <StatCard label="Unread Messages" value={stats.unhandledMessages} icon={MessageSquare} />
      </div>

      {/* Quick links */}
      <div className="mt-8">
        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Quick Actions</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_LINKS.map(({ to, icon: Icon, label, desc }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
            >
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 shrink-0">
                <Icon className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{label}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent orders */}
      <div className="mt-8 rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-gray-900">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-medium text-indigo-600 hover:text-indigo-700">
            View all orders →
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="p-5 text-sm text-gray-500">No orders yet. When customers place orders, they will appear here.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900">{o.fullName}</p>
                      <p className="text-xs text-gray-500">{o.email}</p>
                    </td>
                    <td className="px-5 py-3 font-medium">${Number(o.total).toFixed(2)}</td>
                    <td className="px-5 py-3"><Badge color={statusColor(o.status)}>{o.status}</Badge></td>
                    <td className="px-5 py-3 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
