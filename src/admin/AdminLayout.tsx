import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3, Box, ChevronLeft, ChevronRight, FileText, FolderOpen,
  LayoutDashboard, Layers, LogOut, Mail, Menu, MessageSquare, Package,
  Settings, Star, Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

/* ── Nav grouped for compact sidebar ── */
type NavItem = { to: string; icon: typeof LayoutDashboard; label: string; end?: boolean };

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: 'Overview',
    items: [
      { to: '/admin',          icon: LayoutDashboard, label: 'Dashboard', end: true },
    ],
  },
  {
    label: 'Store',
    items: [
      { to: '/admin/products',    icon: Package,   label: 'Products' },
      { to: '/admin/categories',  icon: FolderOpen, label: 'Categories' },
      { to: '/admin/collections', icon: Box,        label: 'Collections' },
      { to: '/admin/orders',      icon: BarChart3,  label: 'Orders' },
      { to: '/admin/users',       icon: Users,      label: 'Customers' },
      { to: '/admin/reviews',     icon: Star,       label: 'Reviews' },
    ],
  },
  {
    label: 'Content',
    items: [
      { to: '/admin/content',           icon: FileText,     label: 'Website Text' },
      { to: '/admin/homepage-sections', icon: Layers,       label: 'Homepage' },
      { to: '/admin/contact',           icon: MessageSquare, label: 'Messages' },
      { to: '/admin/newsletter',        icon: Mail,         label: 'Newsletter' },
    ],
  },
  {
    label: 'Settings',
    items: [
      { to: '/admin/store-settings', icon: Settings, label: 'Store Settings' },
    ],
  },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (user.role !== 'admin') navigate('/', { replace: true });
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
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-xl bg-indigo-100">
            <LayoutDashboard className="h-6 w-6 text-indigo-600" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">Admin Panel</h1>
          <p className="mt-1.5 text-sm text-gray-500">Sign in with an admin account</p>
          <Link
            to="/login"
            className="mt-5 inline-block rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== 'admin') return null;

  /* Shared sidebar content */
  const SidebarContent = ({ mobile }: { mobile: boolean }) => (
    <nav className="flex flex-col h-full">
      {/* Logo row */}
      <div className="flex items-center gap-2.5 px-3 py-3.5 border-b border-gray-100">
        <img
          src="/logo-icon.png"
          alt="SurgiPro"
          className="h-7 w-7 rounded-lg object-contain shrink-0"
        />
        {(mobile || !collapsed) && (
          <span className="font-semibold text-gray-900 text-sm truncate">SurgiPro Admin</span>
        )}
      </div>

      {/* Nav groups */}
      <div className="flex-1 overflow-y-auto py-2 space-y-3 px-2">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {/* Group label — hidden when collapsed */}
            {(mobile || !collapsed) && (
              <p className="mb-0.5 px-2 text-[9.5px] font-semibold uppercase tracking-widest text-gray-400">
                {group.label}
              </p>
            )}
            {group.items.map(({ to, icon: Icon, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                title={collapsed && !mobile ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-md px-2 py-[7px] text-[13px] transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-medium'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {(mobile || !collapsed) && <span className="leading-none">{label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* User row */}
      <div className="border-t border-gray-100 p-2">
        <div className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${!collapsed || mobile ? 'justify-start' : 'justify-center'}`}>
          <div className="h-6 w-6 rounded-full bg-indigo-100 grid place-items-center text-[10px] font-semibold text-indigo-700 shrink-0">
            {user.name.charAt(0).toUpperCase()}
          </div>
          {(mobile || !collapsed) && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-gray-900 truncate leading-tight">{user.name}</p>
              <p className="text-[10px] text-gray-500 truncate leading-tight">{user.email}</p>
            </div>
          )}
        </div>
        <button
          onClick={() => { signOut(); navigate('/login'); }}
          title={collapsed && !mobile ? 'Sign Out' : undefined}
          className={`mt-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors ${collapsed && !mobile ? 'justify-center' : ''}`}
        >
          <LogOut className="h-3.5 w-3.5" />
          {(mobile || !collapsed) && <span>Sign Out</span>}
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900" data-lenis-prevent>
      {/* Desktop sidebar */}
      <aside
        className={`relative hidden lg:flex flex-col shrink-0 border-r border-gray-200 bg-white transition-[width] duration-200 ${
          collapsed ? 'w-[52px]' : 'w-52'
        }`}
      >
        <SidebarContent mobile={false} />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute top-[52px] -right-3 z-20 grid h-5.5 w-5.5 place-items-center rounded-full border border-gray-200 bg-white text-gray-400 hover:text-gray-700 shadow-sm transition-colors"
          style={{ height: 22, width: 22 }}
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-64 bg-white shadow-xl">
            <SidebarContent mobile={true} />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 border-b border-gray-200 bg-white px-4 py-2.5 lg:px-5 shrink-0">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="lg:hidden grid h-8 w-8 place-items-center rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Menu className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
          </button>
          <span className="hidden sm:block text-xs text-gray-400 font-medium">Admin</span>
          <Link
            to="/"
            target="_blank"
            rel="noopener"
            className="ml-auto text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
          >
            View Store →
          </Link>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
