import type { ReactNode } from 'react';
import { ShieldCheck, Truck } from 'lucide-react';
import { IS_MOCK_API_ENABLED } from '../../lib/axios';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-canvas px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md pt-2 sm:pt-8">
        {/* Brand Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <div className="mb-3.5 flex h-13 w-13 items-center justify-center rounded-2xl bg-brand-navy p-3 text-white shadow-sm">
            <Truck className="h-7 w-7" />
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tight text-brand-navy">LogiDesk</span>
            <span className="rounded-full bg-brand-teal-soft px-2.5 py-0.5 text-xs font-semibold text-brand-teal">
              v1.1 Pilot
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-ink-muted">
            Beynəlxalq TIR Yükdaşıma Maklerləri üçün Əməliyyat Sistemi
          </p>
        </div>

        {/* Main Card */}
        <div className="card-surface p-6 sm:p-8">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-ink">{title}</h1>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{subtitle}</p>
          </div>

          {children}
        </div>

        {/* Security & Mock Mode Notice */}
        <div className="mt-5 flex flex-col items-center gap-2 text-center text-xs text-ink-muted">
          <div className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-brand-teal" />
            <span>100% Müştəri Məxfiliyi • 30 Günlük Təhlükəsiz Sessiya</span>
          </div>
          {IS_MOCK_API_ENABLED && (
            <span className="rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] text-ink-secondary">
              Lokal Demo API rejimi aktivdir (API Contract v1.1)
            </span>
          )}
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-ink-muted">
        © {new Date().getFullYear()} LogiDesk • Azərbaycan – Rusiya – Türkiyə – MDB Logistika Platforması
      </footer>
    </div>
  );
}
