import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, FileText, Loader2, Plus } from 'lucide-react';
import { financeService } from '../../services/finance.service';
import { tripsService } from '../../services/trips.service';
import {
  CMR_STATUS_LABELS,
  TRIP_STATUS_LABELS,
  formatBakuDateOnly,
  formatBakuTimeOnly,
  formatCurrency,
  getTodayIsoDate,
} from '../../utils/formatters';

export function DashboardPage() {
  const summaryQuery = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => financeService.getFinanceSummary(),
  });

  const tripsQuery = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripsService.getTrips(),
  });

  const summary = summaryQuery.data;
  const trips = tripsQuery.data || [];
  const today = getTodayIsoDate();

  const overdueTrips = trips.filter((t) => {
    const remaining = t.client_price - (t.client_paid_amount || 0);
    return t.status !== 'CANCELLED' && remaining > 0 && t.payment_due_date < today;
  });

  const pendingCmrTrips = trips.filter(
    (t) => t.status !== 'CANCELLED' && t.cmr_status === 'PENDING'
  );

  return (
    <div className="space-y-6">
      {/* Operational Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">Əməliyyat Paneli</h1>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Aktiv daşımalar, möhürlü CMR təqibi və ikivalyutalı balans icmalı
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/zayavka" className="btn-secondary !text-xs">
            <FileText className="h-3.5 w-3.5" />
            <span>Zayavka PDF</span>
          </Link>
          <Link to="/trips?new=1" className="btn-primary !text-xs">
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni reys</span>
          </Link>
        </div>
      </div>

      {/* Unified Architectural KPI Strip */}
      {summaryQuery.isLoading ? (
        <div className="panel flex items-center justify-center gap-2 py-10 text-xs text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
          <span>Hesabat yüklənir...</span>
        </div>
      ) : (
        summary && (
          <div className="panel grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            <Link
              to="/trips"
              className="group block p-4 transition-colors hover:bg-slate-50 sm:border-b sm:border-r sm:border-border lg:border-b-0 lg:border-r"
            >
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Aktiv reyslər</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular">
                {summary.active_trips_count}
              </div>
              <div className="mt-1 text-xs text-ink-secondary">
                Yükləmə, gömrük və yolda olanlar
              </div>
            </Link>

            <Link
              to="/trips?cmr=PENDING"
              className="group block p-4 transition-colors hover:bg-slate-50 sm:border-b sm:border-border lg:border-b-0"
            >
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Gözlənilən möhürlü CMR</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-status-warning tabular">
                {summary.pending_cmr_count}
              </div>
              <div className="mt-1 text-xs text-ink-secondary">
                Təhvil sənədi yüklənməyən reyslər
              </div>
            </Link>

            <Link
              to="/finance?currency=USD"
              className="group block p-4 transition-colors hover:bg-slate-50 sm:border-r sm:border-border lg:border-r"
            >
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Xalis marja (USD)</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-status-success tabular">
                {formatCurrency(summary.balances.USD.net_profit, 'USD')}
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs text-ink-secondary tabular">
                <span className="whitespace-nowrap">
                  Alacaq: {formatCurrency(summary.balances.USD.total_receivable, 'USD')}
                </span>
                {summary.balances.USD.overdue_receivable > 0 && (
                  <span className="whitespace-nowrap font-medium text-status-danger">
                    Gecikən: {formatCurrency(summary.balances.USD.overdue_receivable, 'USD')}
                  </span>
                )}
              </div>
            </Link>

            <Link
              to="/finance?currency=AZN"
              className="group block p-4 transition-colors hover:bg-slate-50"
            >
              <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                <span>Xalis marja (AZN)</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular">
                {formatCurrency(summary.balances.AZN.net_profit, 'AZN')}
              </div>
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-xs text-ink-secondary tabular">
                <span className="whitespace-nowrap">
                  Alacaq: {formatCurrency(summary.balances.AZN.total_receivable, 'AZN')}
                </span>
                <span className="whitespace-nowrap">
                  Borc: {formatCurrency(summary.balances.AZN.total_payable, 'AZN')}
                </span>
              </div>
            </Link>
          </div>
        )
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Left 2 Columns: Active Trips & Driver Location Updates */}
        <div className="panel overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
            <h2 className="text-sm font-semibold text-ink">
              Son reyslər və kənar sürücü məkan yeniləmələri
            </h2>
            <Link
              to="/trips"
              className="inline-flex items-center gap-1 text-xs font-medium text-brand-navy hover:underline"
            >
              <span>Hamısı</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {tripsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-ink-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
              <span>Yüklənir...</span>
            </div>
          ) : trips.length > 0 ? (
            <div className="divide-y divide-border">
              {trips.slice(0, 6).map((trip) => {
                const isCmrDone = trip.cmr_status === 'RECEIVED';
                return (
                  <Link
                    key={trip.id}
                    to={`/trips?select=${trip.id}`}
                    className="block px-4 py-3.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-ink-muted tabular">
                          {trip.trip_code}
                        </span>
                        <span className="text-sm font-semibold text-ink">
                          {trip.origin} → {trip.destination}
                        </span>
                      </div>

                      <span className="rounded border border-border bg-canvas px-2 py-0.5 text-xs font-medium text-ink-secondary">
                        {TRIP_STATUS_LABELS[trip.status]}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                      <span>{trip.driver_name}</span>
                      <span className="plate-tag !text-[11px]">{trip.truck_plate}</span>
                      <span className="text-ink-muted">Müştəri: {trip.client_name}</span>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      {trip.latest_location ? (
                        <span
                          className={`font-medium ${
                            trip.latest_location.is_problem
                              ? 'text-status-danger'
                              : 'text-brand-teal'
                          }`}
                        >
                          Son yenilənmə ({formatBakuTimeOnly(trip.latest_location.created_at)}):{' '}
                          {trip.latest_location.location_label} (
                          {trip.latest_location.source === 'GPS' ? 'GPS' : 'Düymə'})
                        </span>
                      ) : (
                        <span className="text-ink-muted">
                          {trip.driver_type === 'OWN'
                            ? 'Şəxsi park (daxili GPS)'
                            : 'Məkan bildirişi gözlənilir'}
                        </span>
                      )}

                      <span
                        className={`text-[11px] font-medium ${
                          isCmrDone ? 'text-status-success' : 'text-status-warning'
                        }`}
                      >
                        {CMR_STATUS_LABELS[trip.cmr_status]}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-ink-muted">
              Hələ reys qeydiyyata alınmayıb.
            </div>
          )}
        </div>

        {/* Right Column: Actionable Alerts (Overdue Payments & Pending CMR) */}
        <div className="space-y-4">
          {/* Overdue Client Payments */}
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Vaxtı keçmiş alacaqlar
              </h2>
              <Link to="/finance" className="text-xs font-medium text-brand-navy hover:underline">
                Kassa
              </Link>
            </div>

            {overdueTrips.length > 0 ? (
              <div className="divide-y divide-border">
                {overdueTrips.map((t) => {
                  const remaining = t.client_price - (t.client_paid_amount || 0);
                  return (
                    <div key={t.id} className="px-4 py-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink">{t.client_name}</span>
                        <span className="font-semibold text-status-danger tabular">
                          {formatCurrency(remaining, t.client_currency)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted tabular">
                        <span>{t.trip_code}</span>
                        <span>Son tarix: {formatBakuDateOnly(t.payment_due_date)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="px-4 py-6 text-xs text-ink-muted">
                Vaxtı keçmiş müştəri borcu yoxdur.
              </div>
            )}
          </div>

          {/* Pending CMR Queue */}
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                CMR gözləyən reyslər
              </h2>
              <Link
                to="/trips?cmr=PENDING"
                className="text-xs font-medium text-brand-navy hover:underline"
              >
                Bax
              </Link>
            </div>

            {pendingCmrTrips.length > 0 ? (
              <div className="divide-y divide-border">
                {pendingCmrTrips.slice(0, 4).map((t) => (
                  <Link
                    key={t.id}
                    to={`/trips?select=${t.id}`}
                    className="block px-4 py-3 hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="min-w-0 truncate font-medium text-ink">
                        {t.origin.split(',')[0]} → {t.destination.split(',')[0]}
                      </span>
                      <span className="plate-tag !text-[11px]">{t.truck_plate}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-ink-muted">
                      {t.driver_name} • {t.trip_code}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="px-4 py-6 text-xs text-ink-muted">
                Bütün reyslər üzrə CMR sənədləri təhvil alınıb.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
