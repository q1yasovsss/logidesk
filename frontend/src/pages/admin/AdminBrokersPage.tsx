import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Ban,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuth } from '../../context/AuthContext';
import type { AccountStatus, Broker } from '../../types/api';
import { formatBakuDateTime } from '../../utils/formatters';

const STATUS_BADGE: Record<
  AccountStatus,
  { label: string; className: string }
> = {
  PENDING_APPROVAL: {
    label: 'Təsdiq gözləyir',
    className: 'border border-status-warning-border bg-status-warning-bg text-status-warning',
  },
  ACTIVE: {
    label: 'Aktiv hesab',
    className: 'border border-status-success-border bg-status-success-bg text-status-success',
  },
  SUSPENDED: {
    label: 'Dayandırılıb',
    className: 'border border-status-danger-border bg-status-danger-bg text-status-danger',
  },
};

export function AdminBrokersPage() {
  const { broker: currentAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<AccountStatus | ''>('');

  const brokersQuery = useQuery({
    queryKey: ['admin-brokers', statusFilter],
    queryFn: () => authService.listBrokers(statusFilter),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
      authService.updateBrokerStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-brokers'] });
    },
  });

  const allBrokers = brokersQuery.data || [];
  const pendingCount = allBrokers.filter((b) => b.status === 'PENDING_APPROVAL').length;
  const activeCount = allBrokers.filter((b) => b.status === 'ACTIVE').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-teal-soft px-3 py-1 text-xs font-semibold text-brand-teal">
            <ShieldCheck className="h-4 w-4" />
            <span>Mini Admin Panel • Pilot Nəzarəti</span>
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink">
            Makler Müraciətləri və Hesab Təsdiqi
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            WhatsApp API limitini qorumaq üçün yalnız təsdiqlədiyiniz real maklerlər sistemə daxil ola bilər.
          </p>
        </div>
      </div>

      {/* Quick Counters + Filter Pills */}
      <div className="card-surface flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { value: '', label: 'Bütün hesablar' },
              { value: 'PENDING_APPROVAL', label: 'Təsdiq gözləyənlər' },
              { value: 'ACTIVE', label: 'Aktiv maklerlər' },
              { value: 'SUSPENDED', label: 'Dayandırılanlar' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                statusFilter === tab.value
                  ? 'bg-brand-navy text-white'
                  : 'border border-border bg-canvas text-ink-secondary hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs text-ink-secondary">
          <span className="inline-flex items-center gap-1 font-semibold text-status-warning">
            <Clock className="h-3.5 w-3.5" /> Gözləyən: {pendingCount}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-status-success">
            <CheckCircle2 className="h-3.5 w-3.5" /> Aktiv: {activeCount}
          </span>
        </div>
      </div>

      {/* Brokers List */}
      {brokersQuery.isLoading ? (
        <div className="card-surface flex items-center justify-center gap-2.5 p-12 text-sm text-ink-secondary">
          <Loader2 className="h-5 w-5 animate-spin text-brand-teal" />
          <span>Makler müraciətləri yüklənir...</span>
        </div>
      ) : allBrokers.length > 0 ? (
        <div className="space-y-3">
          {allBrokers.map((item: Broker) => {
            const badge = STATUS_BADGE[item.status];
            const isSelf = item.id === currentAdmin?.id;
            const isMutatingThis =
              statusMutation.isPending && statusMutation.variables?.id === item.id;

            return (
              <div
                key={item.id}
                className="card-surface flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-base font-bold text-ink">{item.full_name}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
                      {badge.label}
                    </span>
                    {item.role === 'ADMIN' && (
                      <span className="rounded-md bg-brand-navy-soft px-2 py-0.5 text-[11px] font-bold text-brand-navy">
                        ADMİN
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                    <span className="inline-flex items-center gap-1 font-medium text-ink">
                      <Phone className="h-3.5 w-3.5 text-brand-teal" />
                      {item.phone}
                    </span>
                    {item.company_name && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-ink-muted" />
                        {item.company_name}
                      </span>
                    )}
                    <span className="text-ink-muted">
                      Müraciət tarixi: {formatBakuDateTime(item.created_at)}
                    </span>
                  </div>
                </div>

                {/* 1-Click Approve / Suspend Buttons */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {item.status !== 'ACTIVE' && (
                    <button
                      type="button"
                      disabled={isMutatingThis}
                      onClick={() => statusMutation.mutate({ id: item.id, status: 'ACTIVE' })}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-status-success px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                      {isMutatingThis ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <UserCheck className="h-4 w-4" />
                      )}
                      <span>Aktiv et</span>
                    </button>
                  )}

                  {item.status !== 'SUSPENDED' && !isSelf && (
                    <button
                      type="button"
                      disabled={isMutatingThis}
                      onClick={() => statusMutation.mutate({ id: item.id, status: 'SUSPENDED' })}
                      className="btn-danger !text-xs"
                    >
                      <Ban className="h-4 w-4" />
                      <span>Dayandır</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card-surface p-10 text-center text-sm text-ink-secondary">
          Seçilmiş filtr üzrə makler hesabı tapılmadı.
        </div>
      )}
    </div>
  );
}
