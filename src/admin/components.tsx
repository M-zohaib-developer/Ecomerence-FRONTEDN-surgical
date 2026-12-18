import { type ReactNode, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Loader, Search, X } from 'lucide-react';

/* ── Page header ── */
export function PageHeader({
  title, subtitle, children,
}: {
  title: string; subtitle?: string; children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[18px] font-semibold text-gray-900 leading-tight [overflow-wrap:anywhere]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-xs text-gray-500 max-w-xl">{subtitle}</p>}
      </div>
      {children && <div className="flex items-center gap-2 shrink-0">{children}</div>}
    </div>
  );
}

/* ── Stats card ── */
export function StatCard({
  label, value, icon: Icon, sub, trend, color = 'default',
}: {
  label: string;
  value: string | number;
  icon?: React.ComponentType<{ className?: string }>;
  sub?: string;
  trend?: { value: string; up: boolean };
  color?: 'default' | 'blue' | 'green' | 'amber' | 'rose';
}) {
  const iconBg: Record<string, string> = {
    default: 'bg-gray-100 text-gray-500',
    blue:    'bg-blue-50  text-blue-500',
    green:   'bg-green-50 text-green-500',
    amber:   'bg-amber-50 text-amber-500',
    rose:    'bg-rose-50  text-rose-500',
  };
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-gray-500 leading-tight">{label}</p>
        {Icon && (
          <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${iconBg[color]}`}>
            <Icon className="h-3.5 w-3.5" />
          </span>
        )}
      </div>
      <p className="mt-2 text-[22px] font-semibold text-gray-900 leading-none tracking-tight">{value}</p>
      {(sub || trend) && (
        <div className="mt-1.5 flex items-center gap-2">
          {trend && (
            <span className={`text-[11px] font-medium ${trend.up ? 'text-green-600' : 'text-rose-500'}`}>
              {trend.up ? '↑' : '↓'} {trend.value}
            </span>
          )}
          {sub && <span className="text-[11px] text-gray-400">{sub}</span>}
        </div>
      )}
    </div>
  );
}

/* ── Search input ── */
export function SearchInput({
  value, onChange, placeholder = 'Search…',
}: {
  value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-gray-300 bg-white py-1.5 pl-8 pr-7 text-sm text-gray-900 placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ── Button variants ── */
export function Btn({
  children, onClick, variant = 'primary', size = 'md', disabled, type = 'button', className = '',
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md';
  disabled?: boolean;
  type?: 'button' | 'submit';
  className?: string;
}) {
  const base = 'inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const sizes = { sm: 'px-2.5 py-1 text-xs', md: 'px-3 py-1.5 text-sm' };
  const variants = {
    primary:   'bg-indigo-600 text-white hover:bg-indigo-700',
    secondary: 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50',
    danger:    'bg-red-600 text-white hover:bg-red-700',
    ghost:     'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/* ── Loading spinner ── */
export function Loading() {
  return (
    <div className="flex items-center justify-center py-16">
      <Loader className="h-5 w-5 animate-spin text-indigo-500" />
    </div>
  );
}

/* ── Empty state ── */
export function Empty({ message = 'No items found' }: { message?: string }) {
  return (
    <div className="rounded-lg border border-dashed border-gray-300 bg-white p-10 text-center">
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

/* ── Error display ── */
export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-center">
      <p className="text-sm text-red-700">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 text-sm font-medium text-red-600 hover:text-red-700 underline">
          Retry
        </button>
      )}
    </div>
  );
}

/* ── Pagination ── */
export function Pagination({
  page, total, limit, onChange,
}: {
  page: number; total: number; limit: number; onChange: (p: number) => void;
}) {
  const pages = Math.ceil(total / limit);
  if (pages <= 1) return null;
  return (
    <div className="mt-3 flex items-center justify-between">
      <p className="text-xs text-gray-500">{total} total · page {page} of {pages}</p>
      <div className="flex gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="grid h-7 w-7 place-items-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          className="grid h-7 w-7 place-items-center rounded border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

/* ── Confirm dialog ── */
export function ConfirmDialog({
  open, title, message, onConfirm, onCancel, variant = 'danger',
}: {
  open: boolean; title: string; message: string;
  onConfirm: () => void; onCancel: () => void;
  variant?: 'danger' | 'primary';
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[1px]"
      onClick={onCancel}
    >
      <div
        className="mx-4 w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        <p className="mt-1.5 text-sm text-gray-600">{message}</p>
        <div className="mt-4 flex justify-end gap-2">
          <Btn variant="secondary" size="sm" onClick={onCancel}>Cancel</Btn>
          <Btn variant={variant} size="sm" onClick={onConfirm}>Confirm</Btn>
        </div>
      </div>
    </div>
  );
}

/* ── Badge ── */
export function Badge({
  children, color = 'gray',
}: {
  children: ReactNode;
  color?: 'gray' | 'green' | 'yellow' | 'red' | 'blue' | 'indigo' | 'purple';
}) {
  const colors: Record<string, string> = {
    gray:   'bg-gray-100  text-gray-700',
    green:  'bg-green-100 text-green-700',
    yellow: 'bg-amber-100 text-amber-700',
    red:    'bg-red-100   text-red-700',
    blue:   'bg-blue-100  text-blue-700',
    indigo: 'bg-indigo-100 text-indigo-700',
    purple: 'bg-purple-100 text-purple-700',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${colors[color]}`}>
      {children}
    </span>
  );
}

/* ── Date range picker ── */
export function DateRangePicker({
  from, to, onChange,
}: {
  from: string; to: string; onChange: (from: string, to: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <input
        type="date"
        value={from}
        onChange={(e) => onChange(e.target.value, to)}
        className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      <span className="text-xs text-gray-400">—</span>
      <input
        type="date"
        value={to}
        onChange={(e) => onChange(from, e.target.value)}
        className="rounded-md border border-gray-300 px-2.5 py-1.5 text-xs text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
      />
      {(from || to) && (
        <button
          onClick={() => onChange('', '')}
          className="grid h-6 w-6 place-items-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          title="Clear dates"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ── Bulk action bar ── */
export function BulkActionBar({
  selected, total, onSelectAll, onClear, children,
}: {
  selected: number; total: number;
  onSelectAll: () => void; onClear: () => void;
  children?: ReactNode;
}) {
  if (selected === 0) return null;
  return (
    <div className="mb-2 flex items-center gap-3 rounded-md border border-indigo-200 bg-indigo-50 px-3 py-2">
      <span className="text-xs font-medium text-indigo-700">
        {selected} of {total} selected
      </span>
      <button onClick={onSelectAll} className="text-xs text-indigo-600 hover:underline">
        Select all
      </button>
      <button onClick={onClear} className="text-xs text-gray-500 hover:underline">
        Clear
      </button>
      <div className="ml-auto flex items-center gap-2">{children}</div>
    </div>
  );
}

/* ── Mini SVG line chart ── */
export function MiniLineChart({
  labels, data, height = 56, color = '#6366f1',
}: {
  labels: string[]; data: number[]; height?: number; color?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);

  if (!data.length) return null;

  const w = 400;
  const h = height;
  const pad = 4;
  const max = Math.max(...data, 1);
  const min = 0;
  const range = max - min || 1;

  const pts = data.map((v, i) => {
    const x = pad + (i / Math.max(data.length - 1, 1)) * (w - 2 * pad);
    const y = h - pad - ((v - min) / range) * (h - 2 * pad);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pts.join(' L ')}`;
  const areaPath = `M ${pad},${h - pad} L ${pts.join(' L ')} L ${(w - pad).toFixed(1)},${h - pad} Z`;

  // Format tooltip labels — show only a few to avoid clutter
  const tickIndices = data.length <= 7
    ? data.map((_, i) => i)
    : [0, Math.floor(data.length / 4), Math.floor(data.length / 2), Math.floor((data.length * 3) / 4), data.length - 1];

  return (
    <div className="relative w-full" style={{ height: h + 20 }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${w} ${h}`}
        preserveAspectRatio="none"
        className="w-full"
        style={{ height: h }}
      >
        <defs>
          <linearGradient id="chart-area-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Area fill */}
        <path d={areaPath} fill="url(#chart-area-fill)" />
        {/* Line */}
        <path d={linePath} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        {/* Dots on data points */}
        {pts.map((pt, i) => {
          const [x, y] = pt.split(',').map(Number);
          return <circle key={i} cx={x} cy={y} r="2.5" fill={color} />;
        })}
      </svg>
      {/* X-axis labels */}
      <div className="flex justify-between mt-1 px-1">
        {tickIndices.map((i) => (
          <span key={i} className="text-[9px] text-gray-400 truncate max-w-[60px]">
            {labels[i]?.slice(5) /* strip year for space */}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Toast ── */
export function Toast({ msg, ok }: { msg: string; ok: boolean }) {
  return (
    <div
      className={`fixed top-4 right-4 z-[200] rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg animate-[fadeIn_0.2s_ease] ${
        ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
      }`}
    >
      {msg}
    </div>
  );
}

/* ── Section divider with label ── */
export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-gray-400">
      {children}
    </p>
  );
}
