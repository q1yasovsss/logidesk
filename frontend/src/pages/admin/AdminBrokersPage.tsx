import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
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
    dotClass: 'bg-status-warning',
    badgeClass: 'bg-status-warning-bg text-status-warning border-status-warning-border',
  },
  ACTIVE: {
    label: 'Aktiv',
    dotClass: 'bg-status-success',
    badgeClass: 'bg-status-success-bg text-status-success border-status-success-border',
  },
  SUSPENDED: {
    label: 'Dayandırılıb',
    dotClass: 'bg-status-danger',
    badgeClass: 'bg-status-danger-bg text-status-danger border-status-danger-border',
  },
};

export function AdminBrokersPage() {
  const { broker: currentAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const [statusFilter, setStatusFilter] = useState<AccountStatus | ''>('');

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

  const brokers = brokersQuery.data || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Hesab Təsdiqi və İstifadəçilər
          </h1>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Yeni qeydiyyat müraciətlərinin təsdiqlənməsi və aktiv makler hesablarının idarə olunması
          </p>
        </div>

        <div className="inline-flex rounded-md border border-border bg-surface p-0.5">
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
              className={`min-h-[38px] rounded px-3 text-xs font-medium transition-colors ${
                statusFilter === item.value
                  ? 'bg-brand-navy text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {brokersQuery.isLoading ? (
        <div className="panel flex items-center justify-center gap-2 py-14 text-xs text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
          <span>Yüklənir...</span>
        </div>
      ) : brokers.length > 0 ? (
        <>
          <div className="table-wrap hidden md:block">
            <table className="w-full min-w-[760px] table-fixed border-collapse">
              <thead>
                <tr>
                  <th className="table-th w-[22%]">Ad və soyad</th>
                  <th className="table-th w-[18%]">Şirkət</th>
                  <th className="table-th w-[16%]">Telefon</th>
                  <th className="table-th w-[16%]">Müraciət tarixi</th>
                  <th className="table-th w-[13%]">Status</th>
                  <th className="table-th w-[15%] text-right">Əməliyyat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {brokers.map((item: Broker) => {
                  const meta = STATUS_META[item.status];
                  const isSelf = item.id === currentAdmin?.id;
                  const isBusy =
                    statusMutation.isPending && statusMutation.variables?.id === item.id;

                  return (
                    <tr key={item.id} className="transition-colors hover:bg-slate-50/70">
                      <td className="table-td whitespace-nowrap font-medium text-ink">
                        {item.full_name}
                        {item.role === 'ADMIN' && (
                          <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                            ADMIN
                          </span>
                        )}
                      </td>
                      <td className="table-td truncate text-xs text-ink-secondary">
                        {item.company_name || '—'}
                      </td>
                      <td className="table-td whitespace-nowrap text-xs text-ink tabular">
                        {item.phone}
                      </td>
                      <td className="table-td whitespace-nowrap text-xs text-ink-muted tabular">
                        {formatBakuDateTime(item.created_at)}
                      </td>
                      <td className="table-td whitespace-nowrap">
                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded border px-2 py-0.5 text-xs font-medium ${meta.badgeClass}`}
                        >
                          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`} />
                          {meta.label}
                        </span>
                      </td>
                      <td className="table-td whitespace-nowrap text-right">
                        <div className="inline-flex shrink-0 items-center justify-end gap-2">
                          {item.status !== 'ACTIVE' && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                statusMutation.mutate({ id: item.id, status: 'ACTIVE' })
                              }
                              className="inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-md bg-status-success px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-55"
                            >
                              Aktiv et
                            </button>
                          )}

                          {item.status !== 'SUSPENDED' && !isSelf && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                statusMutation.mutate({ id: item.id, status: 'SUSPENDED' })
                              }
                              className="inline-flex min-h-[36px] shrink-0 items-center whitespace-nowrap rounded-md border border-status-danger-border bg-status-danger-bg px-3 py-1.5 text-xs font-medium text-status-danger hover:bg-red-100 disabled:opacity-55"
                            >
                              Dayandır
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-2.5 md:hidden">
            {brokers.map((item: Broker) => {
              const meta = STATUS_META[item.status];
              const isSelf = item.id === currentAdmin?.id;
              const isBusy = statusMutation.isPending && statusMutation.variables?.id === item.id;

              return (
                <div key={item.id} className="panel p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-ink">{item.full_name}</div>
                      <div className="mt-0.5 text-xs text-ink-muted tabular">
                        {item.phone} {item.company_name ? `• ${item.company_name}` : ''}
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-[11px] text-ink-muted tabular">
                      {formatBakuDateTime(item.created_at)}
                    </span>
                    <div className="flex items-center gap-2">
                      {item.status !== 'ACTIVE' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => statusMutation.mutate({ id: item.id, status: 'ACTIVE' })}
                          className="min-h-[40px] rounded-md bg-status-success px-3 text-xs font-medium text-white"
                        >
                          Aktiv et
                        </button>
                      )}
                      {item.status !== 'SUSPENDED' && !isSelf && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            statusMutation.mutate({ id: item.id, status: 'SUSPENDED' })
                          }
                          className="btn-danger !min-h-[40px] !px-3 !py-1.5 !text-xs"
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
        <div className="panel py-14 text-center text-xs text-ink-secondary">
          Seçilmiş status üzrə qeydiyyat tapılmadı.
        </div>
      )}
    </div>
  );
}
