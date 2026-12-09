import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, ChevronRight, FileText, Loader2, MapPin, Plus } from 'lucide-react';
import { financeService } from '../../services/finance.service';
import { tripsService } from '../../services/trips.service';
import {
  CMR_SHORT_LABELS,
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
      {/* Mobile-only compact header (Desktop shows top utility bar) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:hidden">
        <div>
          <h1 className="page-title">Əməliyyat Paneli</h1>
          <p className="page-subtitle">Aktiv daşımalar, CMR təqibi və ikivalyutalı balans</p>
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

      {/* KPI Cards Grid with Subtle Top Semantic Hairlines */}
      {summaryQuery.isLoading ? (
        <div className="panel flex items-center justify-center gap-2 py-12 text-xs text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
          <span>Hesabat yüklənir...</span>
        </div>
      ) : (
        summary && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              to="/trips"
              className="panel group relative flex flex-col justify-between overflow-hidden p-5 transition-all hover:border-slate-300"
            >
              <span className="absolute inset-x-0 top-0 h-[2px] bg-brand-navy" />
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Aktiv reyslər</span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] text-ink tabular">
                  {summary.active_trips_count}
                </div>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-2.5 text-xs text-ink-secondary">
                Yükləmə, gömrük və yolda olan TIR-lar
              </div>
            </Link>

            <Link
              to="/trips?cmr=PENDING"
              className="panel group relative flex flex-col justify-between overflow-hidden p-5 transition-all hover:border-slate-300"
            >
              <span className="absolute inset-x-0 top-0 h-[2px] bg-status-warning" />
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Gözlənilən möhürlü CMR</span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] text-status-warning tabular">
                  {summary.pending_cmr_count}
                </div>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-2.5 text-xs text-ink-secondary">
                Təhvil sənədi yüklənməyən reyslər
              </div>
            </Link>

            <Link
              to="/finance?currency=USD"
              className="panel group relative flex flex-col justify-between overflow-hidden p-5 transition-all hover:border-slate-300"
            >
              <span className="absolute inset-x-0 top-0 h-[2px] bg-status-success" />
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Xalis marja (USD)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] text-status-success tabular">
                  {formatCurrency(summary.balances.USD.net_profit, 'USD')}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-ink-secondary tabular">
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
              className="panel group relative flex flex-col justify-between overflow-hidden p-5 transition-all hover:border-slate-300"
            >
              <span className="absolute inset-x-0 top-0 h-[2px] bg-brand-teal" />
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
                  <span>Xalis marja (AZN)</span>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-muted opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100" />
                </div>
                <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[-0.025em] text-ink tabular">
                  {formatCurrency(summary.balances.AZN.net_profit, 'AZN')}
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-100 pt-2.5 text-xs text-ink-secondary tabular">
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

      {/* Main Two-Column Operational Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 8 Columns: Active Trips & Driver Location Feed */}
        <div className="panel overflow-hidden lg:col-span-8">
          <div className="flex items-center justify-between border-b border-border bg-slate-50/60 px-5 py-3.5">
            <div>
              <h2 className="text-sm font-semibold text-ink">
                Son reyslər və sürücü məkan yeniləmələri
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Kənar sürücülərdən daxil olan GPS koordinatları və status bildirişləri
              </p>
            </div>
            <Link
              to="/trips"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium text-brand-navy hover:bg-brand-navy-soft"
            >
              <span>Hamısına bax</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {tripsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 py-14 text-xs text-ink-secondary">
              <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
              <span>Yüklənir...</span>
            </div>
          ) : trips.length > 0 ? (
            <div className="divide-y divide-slate-100">
              {trips.slice(0, 6).map((trip) => {
                const isCmrDone = trip.cmr_status === 'RECEIVED';
                const hasProblem = Boolean(trip.latest_location?.is_problem);

                return (
                  <Link
                    key={trip.id}
                    to={`/trips?select=${trip.id}`}
                    className={`group flex items-start justify-between gap-4 border-l-2 px-5 py-4 transition-colors hover:bg-slate-50/90 ${
                      hasProblem ? 'border-l-status-danger' : 'border-l-transparent'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-ink-muted tabular">
                          {trip.trip_code}
                        </span>
                        <span className="text-sm font-semibold text-ink">
                          {trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}
                        </span>
                        <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded border border-border bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                          {TRIP_STATUS_LABELS[trip.status]}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                        <span className="font-medium text-ink">{trip.driver_name}</span>
                        <span className="plate-tag">{trip.truck_plate}</span>
                        <span className="truncate text-ink-muted">Müştəri: {trip.client_name}</span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 pt-0.5 text-xs">
                        {trip.latest_location ? (
                          <span
                            className={`inline-flex items-center gap-1.5 font-medium ${
                              hasProblem ? 'text-status-danger' : 'text-brand-teal'
                            }`}
                          >
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {formatBakuTimeOnly(trip.latest_location.created_at)} —{' '}
                              {trip.latest_location.location_label} (
                              {trip.latest_location.source === 'GPS' ? 'GPS' : 'Düymə'})
                            </span>
                          </span>
                        ) : (
                          <span className="text-ink-muted">
                            {trip.driver_type === 'OWN'
                              ? 'Şəxsi park (daxili GPS)'
                              : 'Məkan bildirişi gözlənilir'}
                          </span>
                        )}

                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                            isCmrDone ? 'text-status-success' : 'text-status-warning'
                          }`}
                          title={CMR_STATUS_LABELS[trip.cmr_status]}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isCmrDone ? 'bg-status-success' : 'bg-status-warning'
                            }`}
                          />
                          <span>{CMR_SHORT_LABELS[trip.cmr_status]}</span>
                        </span>
                      </div>
                    </div>

                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-secondary" />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="py-14 text-center text-xs text-ink-muted">
              Hələ reys qeydiyyata alınmayıb.
            </div>
          )}
        </div>

        {/* Right 4 Columns: Priority Action Queues */}
        <div className="space-y-4 lg:col-span-4">
          {/* Overdue Receivables */}
          <div className="panel overflow-hidden">
            <div className="flex items-center justify-between border-b border-border bg-slate-50/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 className="section-kicker">Vaxtı keçmiş alacaqlar</h2>
                {overdueTrips.length > 0 && (
                  <span className="rounded-full bg-status-danger-bg px-1.5 py-0.5 text-[10px] font-semibold text-status-danger ring-1 ring-inset ring-status-danger-border tabular">
                    {overdueTrips.length}
                  </span>
                )}
              </div>
              <Link to="/finance" className="text-xs font-medium text-brand-navy hover:underline">
                Kassa
              </Link>
            </div>

            {overdueTrips.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {overdueTrips.map((t) => {
                  const remaining = t.client_price - (t.client_paid_amount || 0);
                  return (
                    <Link
                      key={t.id}
                      to={`/finance?trip=${t.id}`}
                      className="block px-4 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate font-semibold text-ink">
                          {t.client_name}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-semibold text-status-danger tabular">
                          {formatCurrency(remaining, t.client_currency)}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-ink-muted tabular">
                        <span>{t.trip_code}</span>
                        <span>Son tarix: {formatBakuDateOnly(t.payment_due_date)}</span>
                      </div>
                    </Link>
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
            <div className="flex items-center justify-between border-b border-border bg-slate-50/60 px-4 py-3">
              <div className="flex items-center gap-2">
                <h2 className="section-kicker">CMR gözləyən reyslər</h2>
                {pendingCmrTrips.length > 0 && (
                  <span className="rounded-full bg-status-warning-bg px-1.5 py-0.5 text-[10px] font-semibold text-status-warning ring-1 ring-inset ring-status-warning-border tabular">
                    {pendingCmrTrips.length}
                  </span>
                )}
              </div>
              <Link
                to="/trips?cmr=PENDING"
                className="text-xs font-medium text-brand-navy hover:underline"
              >
                Hamısı
              </Link>
            </div>

            {pendingCmrTrips.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {pendingCmrTrips.slice(0, 4).map((t) => (
                  <Link
                    key={t.id}
                    to={`/trips?select=${t.id}`}
                    className="block px-4 py-3.5 transition-colors hover:bg-slate-50"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="min-w-0 truncate font-medium text-ink">
                        {t.origin.split(',')[0]} → {t.destination.split(',')[0]}
                      </span>
                      <span className="plate-tag">{t.truck_plate}</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-ink-muted">
                      <span className="truncate">{t.driver_name}</span>
                      <span className="shrink-0 font-mono tabular">{t.trip_code}</span>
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
