import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  FileText,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../ui/BrandLogo';

const PRIMARY_NAV_ITEMS = [
  { to: '/dashboard', label: 'Panel', icon: LayoutDashboard },
  { to: '/trips', label: 'Reyslər', icon: Truck },
  { to: '/zayavka', label: 'Zayavka', icon: FileText },
  { to: '/finance', label: 'Kassa', icon: Wallet },
  { to: '/crm', label: 'Baza', icon: Users },
] as const;

export function AppLayout() {
  const { broker, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Desktop Left Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-52 flex-col border-r border-border bg-surface lg:flex xl:w-60">
        <div className="flex h-14 items-center border-b border-border px-5">
          <BrandLogo size="sm" />
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[40px] items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-navy text-white'
                    : 'text-ink-secondary hover:bg-slate-100 hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <div className="mt-4 border-t border-border pt-3">
              <NavLink
                to="/admin/brokers"
                className={({ isActive }) =>
                  `flex min-h-[40px] items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-navy text-white'
                      : 'text-ink-secondary hover:bg-slate-100 hover:text-ink'
                  }`
                }
              >
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Hesab təsdiqi</span>
              </NavLink>
            </div>
          )}
        </nav>

        <div className="border-t border-border p-3">
          <div className="mb-2 px-2 py-1">
            <p className="truncate text-xs font-semibold text-ink">{broker?.full_name}</p>
            <p className="truncate text-[11px] text-ink-muted tabular">
              {broker?.company_name || broker?.phone}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[40px] w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-slate-100 hover:text-status-danger"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Çıxış</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <BrandLogo size="sm" />

        <div className="flex items-center gap-1.5">
          {isAdmin && (
            <NavLink
              to="/admin/brokers"
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-navy text-white'
                    : 'border border-border bg-canvas text-ink-secondary'
                }`
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Təsdiqlər</span>
            </NavLink>
          )}

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sistemdən çıxış"
            className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface text-ink-secondary hover:bg-slate-50 hover:text-status-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-24 pt-5 lg:pb-10 lg:pl-52 lg:pt-7 xl:pl-60">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-5 lg:px-6 xl:px-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Tab Bar — 5 Icons (§2.2 Ergonomics) */}
      <nav
        aria-label="Əsas naviqasiya"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-5">
          {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 border-t-2 text-[11px] font-medium transition-colors ${
                  isActive
                    ? 'border-brand-navy text-brand-navy'
                    : 'border-transparent text-ink-muted hover:text-ink'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
