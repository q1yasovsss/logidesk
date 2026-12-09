import type { ReactNode } from 'react';
import { BrandLogo } from '../ui/BrandLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-12">
      {/* Left Precision Dispatch Brand Column (Desktop Only) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-rail p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-teal-500/10 blur-3xl"
        />

        <div className="relative z-10 flex items-center justify-between">
          <BrandLogo size="md" variant="dark" />
          <span className="rounded bg-white/[0.08] px-2 py-0.5 font-mono text-[11px] font-medium text-slate-300">
            v1.1 MVP
          </span>
        </div>

        <div className="relative z-10 max-w-sm space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-300">
              Makler Əməliyyat Mərkəzi
            </p>
            <h2 className="mt-2.5 text-[24px] font-semibold leading-snug tracking-[-0.025em] text-white">
              Beynəlxalq TIR yükdaşımaları üçün vahid əməliyyat və kassa sistemi
            </h2>
            <p className="mt-3 text-[13px] leading-relaxed text-slate-400">
              Reyslərin təqibi, ikivalyutalı kassa uçotu, kənar sürücülərin GPS izlənməsi və
              ikidilli PDF zayavka dövriyyəsi bir mərkəzdə.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-white/10 pt-5 text-xs">
            <div>
              <dt className="text-slate-400">Valyuta uçotu</dt>
              <dd className="mt-1 font-mono font-semibold text-white">USD ($) &amp; AZN (₼)</dd>
            </div>
            <div>
              <dt className="text-slate-400">Sənəd dövriyyəsi</dt>
              <dd className="mt-1 font-mono font-semibold text-white">AZ / RU PDF &amp; CMR</dd>
            </div>
          </dl>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-400">
          <span>Azərbaycan • Rusiya • Türkiyə • MDB</span>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-6 lg:hidden">
            <BrandLogo variant="light" />
          </div>

          <div className="panel p-6 sm:p-8">
            <div className="mb-5 border-b border-border pb-4">
              <h1 className="text-lg font-semibold tracking-[-0.02em] text-ink">{title}</h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
