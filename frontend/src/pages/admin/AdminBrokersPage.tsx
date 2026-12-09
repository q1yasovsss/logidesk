import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2, Search, ShieldCheck } from 'lucide-react';
import { authService } from '../../services/auth.service';
import { useAuth } from '../../context/AuthContext';
import { extractApiError } from '../../lib/axios';
import type { AccountStatus, Broker } from '../../types/api';
import { formatBakuDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const STATUS_META: Record<
  AccountStatus,
  { label: string; dotClass: string; badgeClass: string }
> = {
  PENDING_APPROVAL: {
    label: 'Təsdiq gözləyir',
    dotClass: 'bg-amber-500',
    badgeClass: 'border-amber-200/90 bg-amber-50 text-amber-800',
  },
  ACTIVE: {
    label: 'Aktiv',
    dotClass: 'bg-emerald-600',
    badgeClass: 'border-emerald-200/90 bg-emerald-50 text-emerald-800',
  },
  SUSPENDED: {
    label: 'Dayandırılıb',
    dotClass: 'bg-red-600',
    badgeClass: 'border-red-200/90 bg-red-50 text-red-700',
  },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'L';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AdminBrokersPage() {
  const { broker: currentAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const [statusFilter, setStatusFilter] = useState<AccountStatus | ''>('');
  const [search, setSearch] = useState('');

  const brokersQuery = useQuery({
    queryKey: ['admin-brokers', statusFilter],
    queryFn: () => authService.listBrokers(statusFilter),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
      authService.updateBrokerStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['admin-brokers'] });
      notify(
        `${updated.full_name} hesabı "${STATUS_META[updated.status].label}" statusuna keçirildi.`
      );
    },
    onError: (err) => notify(extractApiError(err).message, 'error'),
  });

  const allBrokers = brokersQuery.data || [];

  const brokers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return allBrokers;
    return allBrokers.filter(
      (b) =>
        b.full_name.toLowerCase().includes(q) ||
        (b.company_name || '').toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q)
    );
  }, [allBrokers, search]);

  return (
    <div className="space-y-5">
      {/* Compact Page Header */}
      <div className="flex flex-col gap-1">
        <h1 className="page-title">Hesab Təsdiqi və İstifadəçilər</h1>
        <p className="page-subtitle">
          Pilot qeydiyyat müraciətlərinin təsdiqlənməsi və makler hesablarının aktivlik nəzarəti
        </p>
      </div>

      {/* Unified Card: Filter Toolbar + Adaptive Non-Overlapping Table */}
      <div className="panel overflow-hidden">
        <div className="table-toolbar">
          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="İstifadəçi, şirkət və ya telefon axtar"
              placeholder="Ad, şirkət və ya telefon..."
              className="input-field !h-[36px] bg-white pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              role="status"
              aria-atomic="true"
              className="hidden text-xs text-ink-muted tabular sm:inline"
            >
              {brokers.length} hesab
            </span>

            <div
              role="group"
              aria-label="Status filtri"
              className="inline-flex flex-wrap rounded-md border border-border bg-surface p-0.5"
            >
              {(
                [
                  { value: '', label: 'Hamısı' },
                  { value: 'PENDING_APPROVAL', label: 'Gözləyənlər' },
                  { value: 'ACTIVE', label: 'Aktiv' },
                  { value: 'SUSPENDED', label: 'Dayandırılan' },
                ] as const
              ).map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setStatusFilter(item.value)}
                  className={`h-[32px] whitespace-nowrap rounded px-2.5 text-xs font-medium transition-colors ${
                    statusFilter === item.value
                      ? 'bg-rail text-white shadow-xs'
                      : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {brokersQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-xs text-ink-secondary">
            <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin text-brand-navy" />
            <span>İstifadəçilər yüklənir...</span>
          </div>
        ) : brokers.length > 0 ? (
          <>
            {/* Desktop / Split-Screen Adaptive Table — Natural Sizing, Zero Overlap */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="table-th">İstifadəçi</th>
                    <th className="table-th">Əlaqə</th>
                    <th className="table-th hidden xl:table-cell">Müraciət tarixi</th>
                    <th className="table-th w-[1%]">Status</th>
                    <th className="table-th w-[1%] text-right">Əməliyyat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {brokers.map((item: Broker) => {
                    const meta = STATUS_META[item.status];
                    const isSelf = item.id === currentAdmin?.id;
                    const isBusy =
                      statusMutation.isPending && statusMutation.variables?.id === item.id;

                    return (
                      <tr key={item.id} className="transition-colors hover:bg-slate-50/80">
                        {/* Identity Cell: Avatar + Name + Role + Company */}
                        <td className="table-td">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              aria-hidden="true"
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold ${
                                item.role === 'ADMIN'
                                  ? 'bg-rail text-white'
                                  : 'border border-border bg-slate-100 text-ink-secondary'
                              }`}
                            >
                              {getInitials(item.full_name)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="truncate font-medium text-ink">
                                  {item.full_name}
                                </span>
                                {item.role === 'ADMIN' && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-ink-secondary ring-1 ring-inset ring-border">
                                    <ShieldCheck aria-hidden="true" className="h-2.5 w-2.5" />
                                    ADMIN
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 truncate text-xs text-ink-muted">
                                {item.company_name || 'Şirkət qeyd edilməyib'}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Phone (+ compact date below xl) */}
                        <td className="table-td whitespace-nowrap">
                          <div className="font-mono text-xs font-medium text-ink tabular">
                            {item.phone}
                          </div>
                          <div className="mt-0.5 text-[11px] text-ink-muted tabular xl:hidden">
                            {formatBakuDateTime(item.created_at)}
                          </div>
                        </td>

                        {/* Dedicated Date column on xl+ */}
                        <td className="table-td hidden whitespace-nowrap text-xs text-ink-muted tabular xl:table-cell">
                          {formatBakuDateTime(item.created_at)}
                        </td>

                        {/* Status Pill — guaranteed natural width */}
                        <td className="table-td w-[1%] whitespace-nowrap">
                          <span className={`status-pill ${meta.badgeClass}`}>
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
                            />
                            <span>{meta.label}</span>
                          </span>
                        </td>

                        {/* Row Actions — guaranteed natural width, never collides with Status */}
                        <td className="table-td w-[1%] whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-2">
                            {item.status !== 'ACTIVE' && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  statusMutation.mutate({ id: item.id, status: 'ACTIVE' })
                                }
                                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md bg-brand-teal px-3 text-xs font-medium text-white shadow-[0_1px_1px_rgba(15,118,110,0.18)] transition-colors hover:bg-brand-teal-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-55"
                              >
                                {isBusy ? (
                                  <Loader2 aria-hidden="true" className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Check aria-hidden="true" className="h-3.5 w-3.5" />
                                )}
                                <span>Aktiv et</span>
                              </button>
                            )}

                            {item.status !== 'SUSPENDED' && !isSelf && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() =>
                                  statusMutation.mutate({ id: item.id, status: 'SUSPENDED' })
                                }
                                className="btn-ghost-danger"
                              >
                                Dayandır
                              </button>
                            )}

                            {isSelf && (
                              <span className="text-[11px] font-medium text-ink-muted">
                                Cari hesab
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="divide-y divide-border md:hidden">
              {brokers.map((item: Broker) => {
                const meta = STATUS_META[item.status];
                const isSelf = item.id === currentAdmin?.id;
                const isBusy = statusMutation.isPending && statusMutation.variables?.id === item.id;

                return (
                  <div key={item.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-semibold text-ink">{item.full_name}</span>
                          {item.role === 'ADMIN' && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-ink-muted">
                          {item.company_name || 'Şirkət qeyd edilməyib'}
                        </div>
                        <div className="mt-1 font-mono text-xs text-ink-secondary tabular">
                          {item.phone}
                        </div>
                      </div>
                      <span className={`status-pill ${meta.badgeClass}`}>
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
                        />
                        <span>{meta.label}</span>
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
                      <span className="text-[11px] text-ink-muted tabular">
                        {formatBakuDateTime(item.created_at)}
                      </span>
                      <div className="flex items-center gap-2">
                        {item.status !== 'ACTIVE' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => statusMutation.mutate({ id: item.id, status: 'ACTIVE' })}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-brand-teal px-3 text-xs font-medium text-white hover:bg-brand-teal-hover disabled:opacity-55"
                          >
                            <Check aria-hidden="true" className="h-3.5 w-3.5" />
                            <span>Aktiv et</span>
                          </button>
                        )}
                        {item.status !== 'SUSPENDED' && !isSelf && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              statusMutation.mutate({ id: item.id, status: 'SUSPENDED' })
                            }
                            className="btn-ghost-danger !min-h-[40px] !px-3"
                          >
                            Dayandır
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-ink">Qeydiyyat tapılmadı</p>
            <p className="mt-1 text-xs text-ink-muted">
              Seçilmiş status və ya axtarış sorğusu üzrə hesab mövcud deyil.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
