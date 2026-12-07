import type { ReactNode } from 'react';
import { BrandLogo } from '../ui/BrandLogo';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-canvas px-4 py-10 sm:px-6">
      <div className="mx-auto w-full max-w-[400px]">
        <div className="mb-6">
          <BrandLogo />
        </div>

        <div className="panel p-6 sm:p-7">
          <div className="mb-5 border-b border-border pb-4">
            <h1 className="text-lg font-semibold text-ink">{title}</h1>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{subtitle}</p>
          </div>

          {children}
        </div>

        <p className="mt-5 text-xs text-ink-muted">
          LogiDesk — Beynəlxalq yükdaşıma əməliyyatları və maliyyə uçotu
        </p>
      </div>
    </div>
  );
}
