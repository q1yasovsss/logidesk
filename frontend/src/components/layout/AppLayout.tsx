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

const PRIMARY_NAV_ITEMS = [
  {
    to: '/dashboard',
    label: 'Panel',
    icon: LayoutDashboard,
  },
  {
    to: '/trips',
    label: 'Reyslər',
    icon: Truck,
  },
  {
    to: '/zayavka',
    label: 'Zayavka',
    icon: FileText,
  },
  {
    to: '/finance',
    label: 'Kassa',
    icon: Wallet,
  },
  {
    to: '/crm',
    label: 'Baza',
    icon: Users,
  },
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
      {/* Desktop Left Sidebar (lg and up) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-surface lg:flex">
        {/* Brand Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-border px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-navy text-white">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-brand-navy">LogiDesk</span>
              <span className="rounded-md bg-brand-teal-soft px-1.5 py-0.5 text-[10px] font-bold text-brand-teal">
                MVP
              </span>
            </div>
            <p className="text-[11px] text-ink-muted">Makler İdarəetmə Sistemi</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Əsas Bölmələr
          </div>
          {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-navy text-white shadow-sm'
                    : 'text-ink-secondary hover:bg-slate-100 hover:text-ink'
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}

          {isAdmin && (
            <div className="pt-4">
              <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Pilot İdarəetməsi
              </div>
              <NavLink
                to="/admin/brokers"
                className={({ isActive }) =>
                  `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand-teal text-white shadow-sm'
                      : 'text-brand-teal hover:bg-brand-teal-soft'
                  }`
                }
              >
                <ShieldCheck className="h-5 w-5 shrink-0" />
                <span>Pilot Təsdiqi (Admin)</span>
              </NavLink>
            </div>
          )}
        </nav>

        {/* Broker Profile & Logout Footer */}
        <div className="border-t border-border p-4">
          <div className="mb-3 rounded-xl bg-canvas p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="truncate text-sm font-semibold text-ink">{broker?.full_name}</p>
              <span
                className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                  isAdmin
                    ? 'bg-brand-teal-soft text-brand-teal'
                    : 'bg-brand-navy-soft text-brand-navy'
                }`}
              >
                {isAdmin ? 'ADMİN' : 'MAKLER'}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-ink-muted">
              {broker?.company_name || broker?.phone}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:border-status-danger-border hover:bg-status-danger-bg hover:text-status-danger"
          >
            <LogOut className="h-4 w-4" />
            <span>Sistemdən çıxış</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sticky Header (hidden on lg+) */}
      <header className="sticky top-0 z-20 flex h-15 items-center justify-between border-b border-border bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-navy text-white">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold text-brand-navy">LogiDesk</span>
            <p className="max-w-[160px] truncate text-[11px] text-ink-muted">
              {broker?.full_name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <NavLink
              to="/admin/brokers"
              className={({ isActive }) =>
                `inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-brand-teal text-white'
                    : 'border border-brand-teal/30 bg-brand-teal-soft text-brand-teal'
                }`
              }
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Admin</span>
            </NavLink>
          )}

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sistemdən çıxış"
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-white text-ink-secondary hover:bg-status-danger-bg hover:text-status-danger"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="pb-24 pt-5 lg:pb-10 lg:pl-64 lg:pt-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Tab Bar — 5 Icons (§2.2 Ergonomics Requirement) */}
      <nav
        aria-label="Mobil əsas naviqasiya"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1">
          {PRIMARY_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-brand-navy' : 'text-ink-muted hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div
                    className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                      isActive ? 'bg-brand-navy-soft text-brand-navy' : ''
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
