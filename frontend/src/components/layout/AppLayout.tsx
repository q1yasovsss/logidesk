import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ShieldCheck,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { financeService } from '../../services/finance.service';
import { authService } from '../../services/auth.service';
import { BrandLogo } from '../ui/BrandLogo';

const SIDEBAR_STORAGE_KEY = 'logidesk.sidebar.collapsed';

const OPS_NAV_ITEMS = [
  { to: '/dashboard', label: 'Panel', icon: LayoutDashboard },
  { to: '/trips', label: 'Reyslər', icon: Truck },
  { to: '/zayavka', label: 'Zayavka', icon: FileText },
] as const;

const FINANCE_CRM_ITEMS = [
  { to: '/finance', label: 'Kassa', icon: Wallet },
  { to: '/crm', label: 'Baza', icon: Users },
] as const;

const MOBILE_TAB_ITEMS = [
  { to: '/dashboard', label: 'Panel', icon: LayoutDashboard },
  { to: '/trips', label: 'Reyslər', icon: Truck },
  { to: '/zayavka', label: 'Zayavka', icon: FileText },
  { to: '/finance', label: 'Kassa', icon: Wallet },
  { to: '/crm', label: 'Baza', icon: Users },
] as const;

const ROUTE_META: Record<string, { section: string; title: string }> = {
  '/dashboard': { section: 'Əməliyyatlar', title: 'Əməliyyat Paneli' },
  '/trips': { section: 'Əməliyyatlar', title: 'Reyslər və CMR Təqibi' },
  '/zayavka': { section: 'Sənədlər', title: 'Zayavka Generatoru' },
  '/finance': { section: 'Maliyyə', title: 'Kassa və Maliyyə Uçotu' },
  '/crm': { section: 'Baza', title: 'Baza və Kontaktlar' },
  '/admin/brokers': { section: 'İdarəetmə', title: 'Hesab Təsdiqi' },
};

const AZ_MONTHS_SHORT = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avqust',
  'sentyabr',
  'oktyabr',
  'noyabr',
  'dekabr',
];

function formatTodayBakuLabel(): string {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Baku',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = parts.find((p) => p.type === 'year')?.value || String(now.getFullYear());
  const monthIdx = Math.max(
    0,
    Math.min(11, Number(parts.find((p) => p.type === 'month')?.value || 1) - 1)
  );
  const day = Number(parts.find((p) => p.type === 'day')?.value || now.getDate());
  return `${day} ${AZ_MONTHS_SHORT[monthIdx]} ${year}`;
}

export function AppLayout() {
  const { broker, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  function toggleSidebar() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
      } catch {
        // Ignore storage restrictions
      }
      return next;
    });
  }

  const summaryQuery = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => financeService.getFinanceSummary(),
    staleTime: 30_000,
  });

  const pendingBrokersQuery = useQuery({
    queryKey: ['admin-brokers', 'PENDING_APPROVAL'],
    queryFn: () => authService.listBrokers('PENDING_APPROVAL'),
    enabled: isAdmin,
    staleTime: 30_000,
  });

  const activeTripsCount = summaryQuery.data?.active_trips_count ?? 0;
  const pendingBrokersCount = pendingBrokersQuery.data?.length ?? 0;
  const routeInfo = ROUTE_META[location.pathname] || { section: 'LogiDesk', title: 'LogiDesk' };

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  const railWidthClass = collapsed ? 'lg:w-[68px]' : 'lg:w-[216px] xl:w-[228px]';
  const mainOffsetClass = collapsed ? 'lg:pl-[68px]' : 'lg:pl-[216px] xl:pl-[228px]';

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Dark Precision Navigation Rail */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-rail-border bg-rail text-slate-300 transition-[width] duration-150 lg:flex ${railWidthClass}`}
      >
        {/* Rail Brand Header */}
        <div
          className={`flex h-14 items-center border-b border-white/[0.07] ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/dashboard"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400/60 rounded"
            title="LogiDesk Panel"
          >
            <BrandLogo size="sm" variant="dark" compact={collapsed} />
          </Link>
          {!collapsed && (
            <span className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400">
              v1.1
            </span>
          )}
        </div>

        {/* Navigation Sections */}
        <nav
          aria-label="Əsas menyu"
          className={`flex-1 space-y-5 overflow-y-auto py-4 ${collapsed ? 'px-2' : 'px-2.5'}`}
        >
          <div>
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Əməliyyatlar
              </div>
            )}
            <div className="space-y-0.5">
              {OPS_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `group relative flex min-h-[38px] items-center rounded-md text-[13px] transition-colors ${
                      collapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                    } ${
                      isActive
                        ? 'bg-white/[0.1] font-medium text-white'
                        : 'font-normal text-slate-300/90 hover:bg-white/[0.05] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2 left-0 w-[2.5px] rounded-r bg-teal-400"
                        />
                      )}
                      <span className="flex items-center gap-2.5">
                        <Icon
                          aria-hidden="true"
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-slate-200'
                          }`}
                        />
                        {!collapsed && <span>{label}</span>}
                      </span>
                      {!collapsed && to === '/trips' && activeTripsCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular ${
                            isActive
                              ? 'bg-teal-400/20 text-teal-200'
                              : 'bg-white/[0.08] text-slate-300'
                          }`}
                        >
                          {activeTripsCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          <div>
            {!collapsed && (
              <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                Maliyyə və Baza
              </div>
            )}
            <div className="space-y-0.5">
              {FINANCE_CRM_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  title={collapsed ? label : undefined}
                  className={({ isActive }) =>
                    `group relative flex min-h-[38px] items-center rounded-md text-[13px] transition-colors ${
                      collapsed ? 'justify-center px-2' : 'gap-2.5 px-2.5'
                    } ${
                      isActive
                        ? 'bg-white/[0.1] font-medium text-white'
                        : 'font-normal text-slate-300/90 hover:bg-white/[0.05] hover:text-white'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute inset-y-2 left-0 w-[2.5px] rounded-r bg-teal-400"
                        />
                      )}
                      <Icon
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      {!collapsed && <span>{label}</span>}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          {isAdmin && (
            <div>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                  İdarəetmə
                </div>
              )}
              <NavLink
                to="/admin/brokers"
                title={collapsed ? 'Hesab təsdiqi' : undefined}
                className={({ isActive }) =>
                  `group relative flex min-h-[38px] items-center rounded-md text-[13px] transition-colors ${
                    collapsed ? 'justify-center px-2' : 'justify-between px-2.5'
                  } ${
                    isActive
                      ? 'bg-white/[0.1] font-medium text-white'
                      : 'font-normal text-slate-300/90 hover:bg-white/[0.05] hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 left-0 w-[2.5px] rounded-r bg-teal-400"
                      />
                    )}
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck
                        aria-hidden="true"
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      {!collapsed && <span>Hesab təsdiqi</span>}
                    </span>
                    {!collapsed && pendingBrokersCount > 0 && (
                      <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300 tabular">
                        {pendingBrokersCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            </div>
          )}
        </nav>

        {/* Broker Account Footer */}
        <div className={`border-t border-white/[0.07] ${collapsed ? 'p-2' : 'p-3'}`}>
          <div
            className={`flex items-center rounded-md bg-white/[0.04] ${
              collapsed ? 'justify-center p-1.5' : 'gap-2.5 px-2.5 py-2'
            }`}
            title={collapsed ? broker?.full_name : undefined}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-brand-teal text-xs font-semibold text-white">
              {(broker?.full_name || 'L').slice(0, 1).toUpperCase()}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-white">{broker?.full_name}</p>
                <p className="truncate text-[11px] text-slate-400 tabular">
                  {broker?.company_name || broker?.phone}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            title="Sistemdən çıxış"
            aria-label="Sistemdən çıxış"
            className={`mt-2 flex min-h-[34px] w-full items-center rounded-md text-xs font-medium text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-300 ${
              collapsed ? 'justify-center px-2' : 'gap-2 px-2.5 py-1.5'
            }`}
          >
            <LogOut aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            {!collapsed && <span>Sistemdən çıxış</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur lg:hidden">
        <BrandLogo size="sm" variant="light" />

        <div className="flex items-center gap-1.5">
          {isAdmin && (
            <NavLink
              to="/admin/brokers"
              className={({ isActive }) =>
                `inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-rail text-white'
                    : 'border border-border bg-canvas text-ink-secondary'
                }`
              }
            >
              <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Təsdiqlər</span>
              {pendingBrokersCount > 0 && (
                <span className="rounded-full bg-status-warning px-1.5 text-[10px] font-bold text-white tabular">
                  {pendingBrokersCount}
                </span>
              )}
            </NavLink>
          )}

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sistemdən çıxış"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-ink-secondary hover:bg-slate-50 hover:text-status-danger"
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Desktop Top Utility Bar */}
      <header
        className={`sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-border bg-surface/95 backdrop-blur transition-[padding] duration-150 lg:flex ${mainOffsetClass}`}
      >
        <div className="flex w-full items-center justify-between px-5 xl:px-7">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={collapsed ? 'Menyunu genişləndir' : 'Menyunu yığ'}
              title={collapsed ? 'Menyunu genişləndir' : 'Menyunu yığ'}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-slate-100 hover:text-ink"
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden="true" className="h-4 w-4" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="h-4 w-4" />
              )}
            </button>

            <span className="h-4 w-px bg-border" aria-hidden="true" />

            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="hidden text-ink-muted xl:inline">{routeInfo.section}</span>
              <span className="hidden text-slate-300 xl:inline" aria-hidden="true">
                /
              </span>
              <span className="truncate text-[13px] font-semibold text-ink">{routeInfo.title}</span>
              <span className="h-3 w-px bg-border" aria-hidden="true" />
              <span className="whitespace-nowrap text-xs text-ink-muted tabular">
                {formatTodayBakuLabel()}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link to="/zayavka" className="btn-secondary !h-[34px] !px-3 !text-xs">
              <FileText aria-hidden="true" className="h-3.5 w-3.5 text-ink-muted" />
              <span>Zayavka PDF</span>
            </Link>
            <Link to="/trips?new=1" className="btn-primary !h-[34px] !px-3 !text-xs">
              <Plus aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Yeni reys</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`pb-24 pt-5 transition-[padding] duration-150 lg:pb-12 lg:pt-6 ${mainOffsetClass}`}
      >
        <div className="mx-auto max-w-[1400px] px-4 sm:px-5 lg:px-6 xl:px-7">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Tab Bar — 5 Icons (§2.2 Ergonomics) */}
      <nav
        aria-label="Əsas naviqasiya"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(15,23,42,0.04)] backdrop-blur lg:hidden"
      >
        <div className="grid grid-cols-5">
          {MOBILE_TAB_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[58px] flex-col items-center justify-center gap-1 border-t-2 text-[11px] transition-colors ${
                  isActive
                    ? 'border-brand-navy font-semibold text-brand-navy'
                    : 'border-transparent font-medium text-ink-muted hover:text-ink'
                }`
              }
            >
              <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
