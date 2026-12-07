import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Loader2,
  MapPin,
  Radio,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { dashboardService } from '../../services/dashboard.service';
import { useAuth } from '../../context/AuthContext';
import {
  CMR_STATUS_LABELS,
  DRIVER_TYPE_LABELS,
  TRIP_STATUS_LABELS,
  formatBakuTimeOnly,
  formatCurrency,
} from '../../utils/formatters';

export function DashboardPage() {
  const { broker } = useAuth();

  const summaryQuery = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => dashboardService.getFinanceSummary(),
  });

  const tripsQuery = useQuery({
    queryKey: ['recent-trips'],
    queryFn: () => dashboardService.getRecentTrips(),
  });

  const summary = summaryQuery.data;
  const trips = tripsQuery.data || [];

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Xoş gəldiniz, {broker?.full_name?.split(' ')[0]}!
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Aktiv reyslərin son məkan yeniləmələri, gözlənilən CMR sənədləri və ikivalyutalı kassa xülasəsi.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/crm" className="btn-secondary !text-xs">
            <Users className="h-4 w-4 text-brand-navy" />
            <span>Sürücü & Müştəri Bazası</span>
          </Link>
          <Link to="/zayavka" className="btn-accent !text-xs">
            <FileText className="h-4 w-4" />
            <span>PDF Zayavka yarat</span>
          </Link>
        </div>
      </div>

      {/* Top Operational & Dual-Currency KPI Cards */}
      {summaryQuery.isLoading ? (
        <div className="card-surface flex items-center justify-center gap-2 p-10 text-sm text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-brand-teal" />
          <span>Gündəlik xülasə yüklənir...</span>
        </div>
      ) : (
        summary && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Active Trips */}
            <div className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-secondary">Aktiv reyslər</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-navy-soft text-brand-navy">
                  <Truck className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-ink">{summary.active_trips_count}</p>
              <p className="mt-1 text-xs text-ink-muted">Yolda və gömrükdə olan TIR-lar</p>
            </div>

            {/* Pending CMR */}
            <div className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-secondary">Gözlənilən CMR</span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-warning-bg text-status-warning">
                  <Clock className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-status-warning">
                {summary.pending_cmr_count}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Möhürlü təhvil sənədi gözləyən reyslər
              </p>
            </div>

            {/* USD Net Profit & Balance */}
            <div className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-secondary">
                  Aylıq Xalis Qazanc (USD)
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-status-success-bg text-status-success">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-status-success">
                {formatCurrency(summary.balances.USD.net_profit, 'USD')}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] text-ink-muted">
                <span>Alacaq: {formatCurrency(summary.balances.USD.total_receivable, 'USD')}</span>
                {summary.balances.USD.overdue_receivable > 0 && (
                  <span className="font-semibold text-status-danger">
                    Gecikən: {formatCurrency(summary.balances.USD.overdue_receivable, 'USD')}
                  </span>
                )}
              </div>
            </div>

            {/* AZN Net Profit & Balance */}
            <div className="card-surface p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-secondary">
                  Aylıq Xalis Qazanc (AZN)
                </span>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-teal-soft text-brand-teal">
                  <Wallet className="h-5 w-5" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold text-brand-teal">
                {formatCurrency(summary.balances.AZN.net_profit, 'AZN')}
              </p>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-muted">
                <span>Alacaq: {formatCurrency(summary.balances.AZN.total_receivable, 'AZN')}</span>
                <span>Verəcək: {formatCurrency(summary.balances.AZN.total_payable, 'AZN')}</span>
              </div>
            </div>
          </div>
        )
      )}

      {/* Recent Trips & Live External Driver Location Updates */}
      <div className="card-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-ink">
              Son Reyslər və Sürücü Məkan Yeniləmələri
            </h2>
            <p className="text-xs text-ink-muted">
              Kənar sürücülərdən gələn GPS / ehtiyat düymə bildirişləri və CMR vəziyyəti
            </p>
          </div>
          <Link
            to="/trips"
            className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-brand-navy hover:underline"
          >
            <span>Bütün reyslər</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {tripsQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-ink-secondary">
            <Loader2 className="h-5 w-5 animate-spin text-brand-teal" />
            <span>Reyslər yüklənir...</span>
          </div>
        ) : trips.length > 0 ? (
          <div className="divide-y divide-border">
            {trips.map((trip) => {
              const isExternal = trip.driver_type === 'EXTERNAL';
              const isCmrReceived = trip.cmr_status === 'RECEIVED';

              return (
                <div key={trip.id} className="p-5 transition hover:bg-slate-50/70">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-ink">
                          {trip.trip_code}
                        </span>
                        <h3 className="text-sm font-bold text-ink">
                          {trip.origin} → {trip.destination}
                        </h3>
                        <span className="rounded-full bg-brand-navy-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-navy">
                          {TRIP_STATUS_LABELS[trip.status]}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
                        <span>
                          Sürücü: <strong className="text-ink">{trip.driver_name}</strong> ({trip.truck_plate})
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            isExternal
                              ? 'bg-brand-teal-soft text-brand-teal'
                              : 'bg-slate-100 text-ink-secondary'
                          }`}
                        >
                          <Radio className="h-3 w-3" />
                          {DRIVER_TYPE_LABELS[trip.driver_type]}
                        </span>
                        <span>Yük yiyəsi: {trip.client_name}</span>
                      </div>
                    </div>

                    {trip.net_margin !== null && (
                      <div className="shrink-0 rounded-xl bg-status-success-bg px-3 py-1.5 text-right">
                        <span className="block text-[10px] font-medium text-ink-secondary">
                          Xalis marja
                        </span>
                        <span className="text-sm font-bold text-status-success">
                          +{formatCurrency(trip.net_margin, trip.client_currency)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Location Badge & Explicit CMR Status (Açıq Dil Standartı) */}
                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    {trip.latest_location ? (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium ${
                          trip.latest_location.is_problem
                            ? 'border border-status-danger-border bg-status-danger-bg text-status-danger'
                            : 'border border-brand-teal/25 bg-brand-teal-soft/70 text-brand-teal'
                        }`}
                      >
                        {trip.latest_location.is_problem ? (
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span>
                          Son yenilənmə: {formatBakuTimeOnly(trip.latest_location.created_at)} —{' '}
                          <strong>{trip.latest_location.location_label}</strong> (
                          {trip.latest_location.source === 'GPS' ? 'GPS' : 'Düymə'})
                        </span>
                      </span>
                    ) : (
                      !isExternal && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs text-ink-muted">
                          Şəxsi GPS sistemindən izlənilir
                        </span>
                      )
                    )}

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium ${
                        isCmrReceived
                          ? 'border border-status-success-border bg-status-success-bg text-status-success'
                          : 'border border-status-warning-border bg-status-warning-bg text-status-warning'
                      }`}
                    >
                      {isCmrReceived ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{CMR_STATUS_LABELS[trip.cmr_status]}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-10 text-center text-sm text-ink-secondary">
            Hələ aktiv reys əlavə edilməyib. İlk öncə Baza bölməsindən sürücü və yük yiyələrini yığa bilərsiniz.
          </div>
        )}
      </div>
    </div>
  );
}
