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
      {/* Left Architectural Brand Column (Desktop Only) */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-brand-navy p-10 text-white lg:col-span-5 lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <svg
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-8 w-8 shrink-0"
            aria-hidden="true"
          >
            <rect width="32" height="32" rx="6" fill="#FFFFFF" fillOpacity="0.12" />
            <path
              d="M8 10.5H19.5L23.5 14.5V21.5H8V10.5Z"
              stroke="#FFFFFF"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path d="M8 16H23.5" stroke="#5EEAD4" strokeWidth="1.75" />
            <circle cx="12" cy="21.5" r="2" fill="#FFFFFF" />
            <circle cx="19.5" cy="21.5" r="2" fill="#FFFFFF" />
          </svg>
          <span className="text-lg font-semibold tracking-tight text-white">LogiDesk</span>
        </div>

        <div className="relative z-10 max-w-sm space-y-6">
          <div>
            <h2 className="text-2xl font-semibold leading-snug tracking-tight text-white">
              Beynəlxalq TIR yükdaşımaları üçün vahid əməliyyat və kassa sistemi
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Reyslərin təqibi, ikivalyutalı kassa uçotu, kənar sürücülərin GPS izlənməsi və ikidilli PDF zayavka dövriyyəsi bir mərkəzdə.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-t border-white/15 pt-6 text-xs">
            <div>
              <dt className="text-slate-400">Valyuta uçotu</dt>
              <dd className="mt-1 font-semibold text-white">USD ($) və AZN (₼)</dd>
            </div>
            <div>
              <dt className="text-slate-400">Sənəd dövriyyəsi</dt>
              <dd className="mt-1 font-semibold text-white">AZ / RU PDF & CMR</dd>
            </div>
          </dl>
        </div>

        <div className="relative z-10 text-xs text-slate-400">
          Azərbaycan • Rusiya • Türkiyə • MDB istiqamətləri
        </div>
      </div>

      {/* Right Form Column */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-[400px]">
          <div className="mb-6 lg:hidden">
            <BrandLogo />
          </div>

          <div className="panel p-6 sm:p-8">
            <div className="mb-5 border-b border-border pb-4">
              <h1 className="text-lg font-semibold tracking-tight text-ink">{title}</h1>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{subtitle}</p>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
