import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  FileText,
  LayoutDashboard,
  LogOut,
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

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Əməliyyat Paneli',
  '/trips': 'Reyslər və CMR Təqibi',
  '/zayavka': 'Zayavka Generatoru',
  '/finance': 'Kassa və Maliyyə Uçotu',
  '/crm': 'Baza və Kontaktlar',
  '/admin/brokers': 'Hesab Təsdiqi',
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
  const monthIdx = Math.max(0, Math.min(11, Number(parts.find((p) => p.type === 'month')?.value || 1) - 1));
  const day = Number(parts.find((p) => p.type === 'day')?.value || now.getDate());
  return `${day} ${AZ_MONTHS_SHORT[monthIdx]} ${year}`;
}

export function AppLayout() {
  const { broker, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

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
  const currentSectionTitle = ROUTE_TITLES[location.pathname] || 'LogiDesk';

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-border bg-surface lg:flex xl:w-60">
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <Link to="/dashboard" className="focus:outline-none">
            <BrandLogo size="sm" />
          </Link>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
            v1.1
          </span>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          <div>
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Əməliyyatlar
            </div>
            <div className="space-y-0.5">
              {OPS_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `group relative flex min-h-[38px] items-center justify-between rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                      isActive
                        ? 'bg-brand-navy-soft font-semibold text-brand-navy'
                        : 'font-medium text-ink-secondary hover:bg-slate-100/80 hover:text-ink'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-brand-navy" />
                      )}
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-brand-navy' : 'text-ink-muted group-hover:text-ink'
                          }`}
                        />
                        <span>{label}</span>
                      </span>
                      {to === '/trips' && activeTripsCount > 0 && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular ${
                            isActive
                              ? 'bg-brand-navy text-white'
                              : 'bg-slate-100 text-ink-secondary'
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
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
              Maliyyə və Baza
            </div>
            <div className="space-y-0.5">
              {FINANCE_CRM_ITEMS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `group relative flex min-h-[38px] items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                      isActive
                        ? 'bg-brand-navy-soft font-semibold text-brand-navy'
                        : 'font-medium text-ink-secondary hover:bg-slate-100/80 hover:text-ink'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-brand-navy" />
                      )}
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-brand-navy' : 'text-ink-muted group-hover:text-ink'
                        }`}
                      />
                      <span>{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          {isAdmin && (
            <div>
              <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-muted">
                İdarəetmə
              </div>
              <NavLink
                to="/admin/brokers"
                className={({ isActive }) =>
                  `group relative flex min-h-[38px] items-center justify-between rounded-md px-2.5 py-2 text-[13px] transition-colors ${
                    isActive
                      ? 'bg-brand-navy-soft font-semibold text-brand-navy'
                      : 'font-medium text-ink-secondary hover:bg-slate-100/80 hover:text-ink'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-brand-navy" />
                    )}
                    <span className="flex items-center gap-2.5">
                      <ShieldCheck
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-brand-navy' : 'text-ink-muted group-hover:text-ink'
                        }`}
                      />
                      <span>Hesab təsdiqi</span>
                    </span>
                    {pendingBrokersCount > 0 && (
                      <span className="rounded-full bg-status-warning-bg px-1.5 py-0.5 text-[11px] font-semibold text-status-warning ring-1 ring-inset ring-status-warning-border tabular">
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
        <div className="border-t border-border p-3">
          <div className="flex items-center gap-2.5 rounded-md bg-slate-50/90 px-2.5 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-navy text-xs font-semibold text-white">
              {(broker?.full_name || 'L').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-ink">{broker?.full_name}</p>
              <p className="truncate text-[11px] text-ink-muted tabular">
                {broker?.company_name || broker?.phone}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex min-h-[36px] w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-status-danger-bg hover:text-status-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sistemdən çıxış</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface/95 px-4 backdrop-blur lg:hidden">
        <BrandLogo size="sm" />

        <div className="flex items-center gap-1.5">
          {isAdmin && (
            <NavLink
              to="/admin/brokers"
              className={({ isActive }) =>
                `inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-navy text-white'
                    : 'border border-border bg-canvas text-ink-secondary'
                }`
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" />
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
            className="flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface text-ink-secondary hover:bg-slate-50 hover:text-status-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Desktop Top Utility Bar */}
      <div className="sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-border bg-surface/90 px-6 backdrop-blur lg:flex lg:pl-[248px] xl:px-8 xl:pl-[272px]">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-ink">{currentSectionTitle}</span>
          <span className="h-3.5 w-px bg-border" aria-hidden="true" />
          <span className="text-xs text-ink-muted">{formatTodayBakuLabel()}</span>
        </div>

        <div className="flex items-center gap-2">
          <Link to="/zayavka" className="btn-secondary !h-[34px] !px-3 !text-xs">
            <FileText className="h-3.5 w-3.5 text-ink-muted" />
            <span>Zayavka PDF</span>
          </Link>
          <Link to="/trips?new=1" className="btn-primary !h-[34px] !px-3 !text-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni reys</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className="pb-24 pt-5 lg:pb-12 lg:pl-56 lg:pt-6 xl:pl-60">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-5 lg:px-6 xl:px-8">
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
              <Icon className="h-[18px] w-[18px]" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
