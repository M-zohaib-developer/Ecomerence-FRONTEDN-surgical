import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Box, ChevronLeft, ChevronRight, FileText, FolderOpen,
  LayoutDashboard, Layers, LogOut, Mail, Menu, MessageSquare, Package,
  Settings, Star, Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const NAV = [
  { to: '/admin',             icon: LayoutDashboard, label: 'Dashboard',         desc: 'Overview & stats', end: true },
  { to: '/admin/products',    icon: Package,         label: 'Products',          desc: 'Add & edit products' },
  { to: '/admin/categories',  icon: FolderOpen,      label: 'Categories',        desc: 'Organize products' },
  { to: '/admin/collections', icon: Box,             label: 'Collections',       desc: 'Group products' },
  { to: '/admin/orders',      icon: BarChart3,       label: 'Orders',            desc: 'Track customer orders' },
  { to: '/admin/content',           icon: FileText,  label: 'Website Text',      desc: 'Edit page content' },
  { to: '/admin/store-settings',   icon: Settings,   label: 'Store Settings',    desc: 'Logo, colors, policies' },
  { to: '/admin/homepage-sections',icon: Layers,     label: 'Homepage Layout',   desc: 'Arrange homepage' },
  { to: '/admin/users',            icon: Users,      label: 'Customers',         desc: 'View user accounts' },
  { to: '/admin/reviews',     icon: Star,            label: 'Reviews',           desc: 'Product reviews' },
  { to: '/admin/contact',     icon: MessageSquare,   label: 'Messages',          desc: 'Customer inquiries' },
  { to: '/admin/newsletter',  icon: Mail,            label: 'Newsletter',        desc: 'Email subscribers' },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'admin') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="max-w-sm text-center p-8">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-indigo-100">
            <LayoutDashboard className="h-7 w-7 text-indigo-600" />
          </div>
          <h1 className="text-xl font-semibold text-gray-900">Admin Panel</h1>
          <p className="mt-2 text-sm text-gray-500">Sign in with an admin account to continue</p>
          <Link to="/login" className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') return null;

  const navItems = (isMobile: boolean) => (
    <nav className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-200">
        <div className="h-9 w-9 rounded-xl bg-indigo-600 grid place-items-center text-white font-bold text-sm shrink-0">SP</div>
        {(isMobile || !collapsed) && <span className="font-semibold text-gray-900 text-[15px] truncate">Admin Panel</span>}
      </div>
      <div className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        {NAV.map(({ to, icon: Icon, label, desc, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
            title={collapsed && !isMobile ? `${label} — ${desc}` : undefined}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {(isMobile || !collapsed) && (
              <div className="min-w-0">
                <span className="block text-[13px] font-medium leading-tight">{label}</span>
                <span className="block text-[10px] leading-tight opacity-60">{desc}</span>
              </div>
            )}
          </NavLink>
        ))}
      </div>
      <div className="border-t border-gray-200 p-3">
        <div className="flex items-center gap-3 px-2 py-1">
          <div className="h-8 w-8 rounded-full bg-indigo-100 grid place-items-center text-xs font-semibold text-indigo-700 shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          {(isMobile || !collapsed) && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={() => { signOut(); navigate('/login'); }}
          className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          {(isMobile || !collapsed) && <span>Sign Out</span>}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900" data-lenis-prevent>
      {/* Desktop sidebar */}
      <aside className={`relative hidden lg:flex flex-col shrink-0 border-r border-gray-200 bg-white transition-[width] duration-200 ${collapsed ? 'w-[68px]' : 'w-60'}`}>
        {navItems(false)}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-[72px] -right-3 z-20 grid h-6 w-6 place-items-center rounded-full border border-gray-200 bg-white text-gray-400 hover:text-gray-700 shadow-sm transition-colors"
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-white shadow-xl animate-[slideIn_0.2s_ease-out]">
            {navItems(true)}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="flex items-center gap-4 border-b border-gray-200 bg-white px-4 py-3 lg:px-6 shrink-0">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden grid h-9 w-9 place-items-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors">
            <Menu className="h-5 w-5" />
          </button>
          <h2 className="hidden sm:block text-sm font-medium text-gray-500">Admin Panel</h2>
          <Link to="/" className="ml-auto text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors" target="_blank" rel="noopener">
            View Store →
          </Link>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
