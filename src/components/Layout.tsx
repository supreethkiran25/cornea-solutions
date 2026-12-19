import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Barcode,
  ClipboardList,
  Users,
  Eye,
  Truck,
  ShoppingBag,
  Receipt,
  BarChart3,
  CalendarCheck,
  Wrench,
  Settings,
  ScanLine,
  Sun,
  Moon,
  WifiOff,
  MoreHorizontal,
  LogOut,
  X,
} from 'lucide-react';
import { useStore } from '../lib/store';
import { useAuth } from '../lib/auth';
import { useAccess } from '../lib/access';
import { DEFAULT_ROLE_TEMPLATES, PermissionKey } from '../lib/permissions';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { cn } from './ui';
import { ScannerModal } from './ScannerModal';

const NAV_GROUPS: {
  label: string;
  items: { to: string; label: string; icon: typeof LayoutDashboard; permission: PermissionKey }[];
}[] = [
  {
    label: 'WORKSPACE',
    items: [
      { to: '/', label: 'Overview', icon: LayoutDashboard, permission: 'overview.view' },
      { to: '/pos', label: 'Point of Sale', icon: ShoppingCart, permission: 'pos.view' },
      { to: '/orders', label: 'Optical Orders', icon: ClipboardList, permission: 'orders.view' },
    ],
  },
  {
    label: 'PRODUCTS',
    items: [
      { to: '/inventory', label: 'Inventory', icon: Package, permission: 'inventory.view' },
      { to: '/barcodes', label: 'Barcode Studio', icon: Barcode, permission: 'barcodes.view' },
      { to: '/purchases', label: 'Purchases', icon: ShoppingBag, permission: 'purchases.view' },
      { to: '/suppliers', label: 'Suppliers', icon: Truck, permission: 'suppliers.view' },
    ],
  },
  {
    label: 'CUSTOMERS',
    items: [
      { to: '/customers', label: 'Customers', icon: Users, permission: 'customers.view' },
      { to: '/prescriptions', label: 'Prescriptions', icon: Eye, permission: 'prescriptions.view' },
      { to: '/repairs', label: 'Repairs & Warranty', icon: Wrench, permission: 'repairs.view' },
    ],
  },
  {
    label: 'BUSINESS',
    items: [
      { to: '/expenses', label: 'Expenses', icon: Receipt, permission: 'expenses.view' },
      { to: '/reports', label: 'Reports', icon: BarChart3, permission: 'reports.view' },
      { to: '/closing', label: 'Daily Closing', icon: CalendarCheck, permission: 'closing.view' },
    ],
  },
  {
    label: 'SYSTEM',
    items: [{ to: '/settings', label: 'Settings', icon: Settings, permission: 'settings.view' }],
  },
];

const NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function Layout({ children }: { children: React.ReactNode }) {
  const { state, mode, setMode, darkMode, toggleDarkMode, role } = useStore();
  const { signOut } = useAuth();
  const { can, activeRole, setActiveRole } = useAccess();
  const [scanOpen, setScanOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-3.5 dark:border-slate-800">
          <img
            src="/cornea-logo.png"
            alt="Cornea Solutions"
            className="h-10 w-auto max-w-[78px] shrink-0 object-contain"
          />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              Cornea Solutions
            </div>
            <div className="truncate text-[11px] font-medium text-optical-500">
              Cornea OS
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto p-3">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((i) => can(i.permission));
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label}>
                <div className="mb-1 px-3 text-[10px] font-semibold tracking-wider text-slate-400 dark:text-slate-500">
                  {group.label}
                </div>
                <div className="space-y-0.5">
                  {visibleItems.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors',
                          isActive
                            ? 'bg-optical-50 text-optical-600 dark:bg-optical-500/15 dark:text-blue-300'
                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                        )
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-3 dark:border-slate-800">
          <div className="rounded-xl bg-slate-50 p-2.5 text-xs dark:bg-slate-800/70">
            <div className="font-medium text-slate-800 dark:text-slate-200">
              {state.settings.businessName}
            </div>
            <div className="mt-0.5 text-slate-500 dark:text-slate-400">
              Role: <span className="capitalize">{activeRole.name}</span> · {mode.toUpperCase()}
            </div>
          </div>
          <button
            onClick={async () => {
              if (isSupabaseConfigured && supabase) {
                await supabase.auth.signOut();
              }
              signOut();
              setActiveRole(DEFAULT_ROLE_TEMPLATES[0]);
              navigate('/login');
            }}
            className="mt-2 flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-60">
        {/* Top Bar */}
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 lg:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <img
              src="/cornea-logo.png"
              alt="Cornea Solutions"
              className="h-7 w-auto object-contain"
            />
            <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-white">
              Cornea Solutions
            </span>
          </div>

          <div className="hidden items-center gap-2 text-xs text-slate-500 dark:text-slate-400 lg:flex">
            <span>Saraswathipuram, Mysuru · {state.settings.plusCode}</span>
            {!isSupabaseConfigured && (
              <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                Local Mode
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!online && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">
                <WifiOff className="h-3.5 w-3.5" /> Offline
              </span>
            )}

            {/* Explicit Live vs Demo workspace switcher */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
              <button
                onClick={() => setMode('live')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition-colors',
                  mode === 'live'
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                )}
              >
                Live
              </button>
              <button
                onClick={() => setMode('demo')}
                className={cn(
                  'rounded-md px-2.5 py-1 font-medium transition-colors',
                  mode === 'demo'
                    ? 'bg-amber-500 text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                )}
              >
                Demo
              </button>
            </div>

            <button
              onClick={() => setScanOpen(true)}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:inline-flex"
            >
              <ScanLine className="h-3.5 w-3.5 text-optical-500" />
              Scan
            </button>

            <button
              onClick={toggleDarkMode}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {mode === 'demo' && (
          <div className="no-print border-b border-amber-200 bg-amber-50 px-4 py-1.5 text-center text-xs font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
            Demo Mode Active — Viewing fictional sample data. Switch to <strong>Live</strong> for real store records.
          </div>
        )}

        {!activeRole.isSuperAdmin && (
          <div className="no-print flex items-center justify-center gap-3 border-b border-blue-200 bg-blue-50 px-4 py-1.5 text-xs font-medium text-optical-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-200">
            <span>
              Employee Access Preview: <strong>{activeRole.name}</strong>
            </span>
            <button
              onClick={() => setActiveRole(DEFAULT_ROLE_TEMPLATES[0])}
              className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-optical-600 shadow-sm hover:bg-blue-50 dark:bg-slate-900"
            >
              Exit Preview
            </button>
          </div>
        )}

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 lg:px-6 lg:pb-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-slate-200/80 bg-white/95 px-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-optical-500' : 'text-slate-500')
          }
        >
          <LayoutDashboard className="h-5 w-5" />
          Home
        </NavLink>
        <NavLink
          to="/inventory"
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-optical-500' : 'text-slate-500')
          }
        >
          <Package className="h-5 w-5" />
          Inventory
        </NavLink>

        {/* Central Scan Action */}
        <button
          onClick={() => setScanOpen(true)}
          className="-mt-6 flex h-14 w-14 flex-col items-center justify-center rounded-full bg-optical-500 text-white shadow-lg ring-4 ring-white dark:ring-slate-900"
          aria-label="Scan barcode"
        >
          <ScanLine className="h-6 w-6" />
        </button>

        <NavLink
          to="/orders"
          className={({ isActive }) =>
            cn('flex flex-col items-center gap-0.5 text-[11px] font-medium', isActive ? 'text-optical-500' : 'text-slate-500')
          }
        >
          <ClipboardList className="h-5 w-5" />
          Orders
        </NavLink>
        <button
          onClick={() => setMoreOpen(true)}
          className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-slate-500"
        >
          <MoreHorizontal className="h-5 w-5" />
          More
        </button>
      </nav>

      {/* Mobile More Sheet */}
      {moreOpen && (
        <div className="no-print fixed inset-0 z-40 flex items-end bg-slate-950/40 lg:hidden">
          <div className="w-full rounded-t-3xl bg-white p-5 pb-8 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold">All Modules</span>
              <button onClick={() => setMoreOpen(false)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <button
                  key={to}
                  onClick={() => {
                    navigate(to);
                    setMoreOpen(false);
                  }}
                  className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-100 bg-slate-50 p-3 text-center text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-200"
                >
                  <Icon className="h-5 w-5 text-optical-500" />
                  <span className="line-clamp-1">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <ScannerModal
        open={scanOpen}
        onClose={() => setScanOpen(false)}
        onSelectProduct={(product) => {
          navigate(`/pos?sku=${encodeURIComponent(product.sku)}`);
        }}
      />
    </div>
  );
}
