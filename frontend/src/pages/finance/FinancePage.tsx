import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { financeService } from '../../services/finance.service';
import { tripsService } from '../../services/trips.service';
import { extractApiError } from '../../lib/axios';
import type {
  CreatePaymentRequest,
  CurrencyCode,
  Payment,
  PaymentDirection,
  PaymentMethod,
  TripSummaryItem,
} from '../../types/api';
import {
  PAYMENT_DIRECTION_LABELS,
  PAYMENT_METHOD_LABELS,
  formatBakuDateOnly,
  formatCurrency,
  getTodayIsoDate,
} from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';

interface PaymentDraftPreset {
  tripId?: string;
  direction?: PaymentDirection;
  amount?: string;
  currency?: CurrencyCode;
}

export function FinancePage() {
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [currencyFilter, setCurrencyFilter] = useState<CurrencyCode | ''>(() => {
    const c = searchParams.get('currency');
    return c === 'USD' || c === 'AZN' ? c : '';
  });
  const [directionFilter, setDirectionFilter] = useState<PaymentDirection | ''>('');
  const [tripFilter, setTripFilter] = useState<string>('');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');

  const [modalPreset, setModalPreset] = useState<PaymentDraftPreset | null>(() => {
    const t = searchParams.get('trip');
    return t ? { tripId: t } : null;
  });
  const [paymentToDelete, setPaymentToDelete] = useState<Payment | null>(null);

  useEffect(() => {
    const tripParam = searchParams.get('trip');
    if (tripParam) {
      setModalPreset({ tripId: tripParam });
      const next = new URLSearchParams(searchParams);
      next.delete('trip');
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const summaryQuery = useQuery({
    queryKey: ['finance-summary'],
    queryFn: () => financeService.getFinanceSummary(),
  });

  const tripsQuery = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripsService.getTrips(),
  });

  const paymentsQuery = useQuery({
    queryKey: ['payments', currencyFilter, directionFilter, tripFilter, fromDate, toDate],
    queryFn: () =>
      financeService.getPayments({
        currency: currencyFilter,
        direction: directionFilter,
        trip_id: tripFilter || undefined,
        from: fromDate || undefined,
        to: toDate || undefined,
      }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => financeService.deletePayment(id),
    onSuccess: () => {
      setPaymentToDelete(null);
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      notify('Ödəniş qeydi silindi.');
    },
    onError: (err) => notify(extractApiError(err).message, 'error'),
  });

  const summary = summaryQuery.data;
  const trips = tripsQuery.data || [];
  const payments = paymentsQuery.data || [];
  const today = getTodayIsoDate();

  const overdueTrips = useMemo(() => {
    return trips.filter((t) => {
      const remaining = t.client_price - (t.client_paid_amount || 0);
      return t.status !== 'CANCELLED' && remaining > 0 && t.payment_due_date < today;
    });
  }, [trips, today]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="page-title">Kassa və Maliyyə Uçotu</h1>
          <p className="page-subtitle">
            USD və AZN üzrə müstəqil balanslar, müştəri alacaqları, sürücü avansları və ödəniş jurnalı
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalPreset({})}
          className="btn-primary shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Ödəniş / Avans yaz</span>
        </button>
      </div>

      {/* Dual-Currency Separate Balance Blocks (USD & AZN) */}
      {summaryQuery.isLoading ? (
        <div className="panel flex items-center justify-center gap-2 py-10 text-xs text-ink-secondary">
          <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
          <span>Balans hesablanır...</span>
        </div>
      ) : (
        summary && (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {(['USD', 'AZN'] as const).map((curr) => {
              const bal = summary.balances[curr];
              return (
                <div key={curr} className="panel overflow-hidden">
                  <div className="flex items-center justify-between border-b border-border bg-slate-50/60 px-4 py-2.5">
                    <span className="text-xs font-semibold tracking-tight text-ink">
                      {curr === 'USD' ? 'USD ($) Valyuta Balansı' : 'AZN (₼) Valyuta Balansı'}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ring-1 ring-inset ${
                        curr === 'USD'
                          ? 'bg-brand-navy-soft text-brand-navy ring-brand-navy/15'
                          : 'bg-teal-50 text-brand-teal ring-teal-200'
                      }`}
                    >
                      {curr}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0 lg:grid-cols-2 lg:divide-y xl:grid-cols-4 xl:divide-y-0">
                    <div className="p-4">
                      <div className="whitespace-nowrap text-[11px] font-medium text-ink-muted">
                        Müştəri alacağı
                      </div>
                      <div className="mt-1.5 whitespace-nowrap text-[17px] font-semibold tracking-tight text-ink tabular">
                        {formatCurrency(bal.total_receivable, curr)}
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="whitespace-nowrap text-[11px] font-medium text-ink-muted">
                        Sürücü borcu
                      </div>
                      <div className="mt-1.5 whitespace-nowrap text-[17px] font-semibold tracking-tight text-ink tabular">
                        {formatCurrency(bal.total_payable, curr)}
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="whitespace-nowrap text-[11px] font-medium text-ink-muted">
                        Gecikən alacaq
                      </div>
                      <div
                        className={`mt-1.5 whitespace-nowrap text-[17px] font-semibold tracking-tight tabular ${
                          bal.overdue_receivable > 0 ? 'text-status-danger' : 'text-ink-muted'
                        }`}
                      >
                        {formatCurrency(bal.overdue_receivable, curr)}
                      </div>
                    </div>

                    <div className="p-4">
                      <div className="whitespace-nowrap text-[11px] font-medium text-ink-muted">
                        Xalis marja
                      </div>
                      <div className="mt-1.5 whitespace-nowrap text-[17px] font-semibold tracking-tight text-status-success tabular">
                        {formatCurrency(bal.net_profit, curr)}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      )}

      {/* Overdue Receivables Alert Strip (§3.4) */}
      {overdueTrips.length > 0 && (
        <div className="panel overflow-hidden border-l-[3px] border-l-status-danger">
          <div className="flex items-center justify-between border-b border-border bg-slate-50/60 px-4 py-2.5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-status-danger">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-red-600" />
              <span>Ödəniş vaxtı keçmiş bağlanmamış müştəri alacaqları ({overdueTrips.length})</span>
            </span>
          </div>

          <div className="divide-y divide-border bg-surface">
            {overdueTrips.map((t) => {
              const remaining = Math.max(0, t.client_price - (t.client_paid_amount || 0));
              return (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-ink-muted tabular">
                      {t.trip_code}
                    </span>
                    <span className="ml-2 font-semibold text-ink">{t.client_name}</span>
                    <span className="ml-2 text-ink-secondary">
                      ({t.origin.split(',')[0]} → {t.destination.split(',')[0]})
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-ink-muted tabular">
                      Son tarix: {formatBakuDateOnly(t.payment_due_date)}
                    </span>
                    <span className="font-semibold text-status-danger tabular">
                      {formatCurrency(remaining, t.client_currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setModalPreset({
                          tripId: t.id,
                          direction: 'INCOMING_CLIENT',
                          amount: String(remaining),
                          currency: t.client_currency,
                        })
                      }
                      className="min-h-[34px] rounded border border-border bg-canvas px-2.5 py-1 font-medium text-ink hover:bg-slate-100"
                    >
                      Mədaxil yaz
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Unified Ledger Card (Filters + Payments Table) */}
      <div className="panel overflow-hidden">
        <div className="border-b border-border bg-slate-50/60 p-3.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <select
              value={currencyFilter}
              onChange={(e) => setCurrencyFilter(e.target.value as CurrencyCode | '')}
              className="input-field bg-white"
            >
              <option value="">Bütün valyutalar</option>
              <option value="USD">Yalnız USD ($)</option>
              <option value="AZN">Yalnız AZN (₼)</option>
            </select>

            <select
              value={directionFilter}
              onChange={(e) => setDirectionFilter(e.target.value as PaymentDirection | '')}
              className="input-field bg-white"
            >
              <option value="">Bütün əməliyyatlar</option>
              <option value="INCOMING_CLIENT">Müştəridən mədaxil</option>
              <option value="OUTGOING_DRIVER">Sürücüyə məxaric</option>
            </select>

            <select
              value={tripFilter}
              onChange={(e) => setTripFilter(e.target.value)}
              className="input-field bg-white"
            >
              <option value="">Bütün reyslər</option>
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.trip_code} ({t.origin.split(',')[0]} → {t.destination.split(',')[0]})
                </option>
              ))}
            </select>

            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              aria-label="Başlanğıc tarix"
              className="input-field bg-white text-xs tabular"
            />

            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              aria-label="Son tarix"
              className="input-field bg-white text-xs tabular"
            />
          </div>

          {(currencyFilter || directionFilter || tripFilter || fromDate || toDate) && (
            <div className="mt-2.5 flex items-center justify-between text-xs">
              <span className="text-ink-muted tabular">{payments.length} ödəniş qeydi</span>
              <button
                type="button"
                onClick={() => {
                  setCurrencyFilter('');
                  setDirectionFilter('');
                  setTripFilter('');
                  setFromDate('');
                  setToDate('');
                }}
                className="font-medium text-brand-navy hover:underline"
              >
                Filtrləri sıfırla
              </button>
            </div>
          )}
        </div>

        {/* Payments Journal Table / Mobile Rows */}
        {paymentsQuery.isLoading ? (
          <div className="flex items-center justify-center gap-2 py-14 text-xs text-ink-secondary">
            <Loader2 className="h-4 w-4 animate-spin text-brand-navy" />
            <span>Ödənişlər yüklənir...</span>
          </div>
        ) : payments.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="table-th w-[1%]">Tarix</th>
                  <th className="table-th">Reys</th>
                  <th className="table-th">Tərəf / İstiqamət</th>
                  <th className="table-th hidden xl:table-cell">Üsul / Qeyd</th>
                  <th className="table-th w-[1%] text-right">Məbləğ</th>
                  <th className="table-th w-[1%] text-right">Sil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((p) => {
                  const isIncoming = p.direction === 'INCOMING_CLIENT';
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="table-td w-[1%] whitespace-nowrap text-xs text-ink-secondary tabular">
                        {formatBakuDateOnly(p.paid_at)}
                      </td>
                      <td className="table-td whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-ink-muted tabular">
                          {p.trip_code}
                        </div>
                        <div className="text-xs text-ink-secondary">{p.trip_route}</div>
                      </td>
                      <td className="table-td">
                        <div className="truncate text-[13px] font-medium text-ink" title={p.counterparty_name}>
                          {p.counterparty_name}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs">
                          <span
                            className={
                              isIncoming ? 'font-medium text-status-success' : 'text-ink-secondary'
                            }
                          >
                            {PAYMENT_DIRECTION_LABELS[p.direction]}
                          </span>
                          <span className="text-ink-muted xl:hidden">
                            • {PAYMENT_METHOD_LABELS[p.method]}
                          </span>
                          {p.is_advance && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-ink-secondary ring-1 ring-inset ring-border">
                              Avans
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="table-td hidden max-w-[240px] text-xs text-ink-secondary xl:table-cell">
                        <div className="whitespace-nowrap font-medium text-ink">
                          {PAYMENT_METHOD_LABELS[p.method]}
                        </div>
                        {p.note && (
                          <div className="line-clamp-1 break-words text-ink-muted" title={p.note}>
                            {p.note}
                          </div>
                        )}
                      </td>
                      <td
                        className={`table-td w-[1%] whitespace-nowrap text-right text-sm font-semibold tabular ${
                          isIncoming ? 'text-status-success' : 'text-ink'
                        }`}
                      >
                        {isIncoming ? '+' : '-'}
                        {formatCurrency(p.amount, p.currency)}
                      </td>
                      <td className="table-td w-[1%] whitespace-nowrap text-right">
                        <button
                          type="button"
                          onClick={() => setPaymentToDelete(p)}
                          aria-label="Ödəniş qeydini sil"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-status-danger-bg hover:text-status-danger"
                        >
                          <Trash2 aria-hidden="true" className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-border md:hidden">
            {payments.map((p) => {
              const isIncoming = p.direction === 'INCOMING_CLIENT';
              return (
                <div key={p.id} className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold text-ink">{p.counterparty_name}</div>
                      <div className="text-xs text-ink-muted tabular">
                        {p.trip_code} • {formatBakuDateOnly(p.paid_at)}
                      </div>
                    </div>
                    <span
                      className={`text-sm font-semibold tabular ${
                        isIncoming ? 'text-status-success' : 'text-ink'
                      }`}
                    >
                      {isIncoming ? '+' : '-'}
                      {formatCurrency(p.amount, p.currency)}
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2.5 text-xs text-ink-secondary">
                    <span>
                      {PAYMENT_DIRECTION_LABELS[p.direction]} • {PAYMENT_METHOD_LABELS[p.method]}
                      {p.is_advance ? ' (Avans)' : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPaymentToDelete(p)}
                      className="text-ink-muted hover:text-status-danger"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="py-14 text-center text-xs text-ink-muted">
          Seçilmiş filtr üzrə ödəniş əməliyyatı tapılmadı.
        </div>
      )}
      </div>

      {/* Create Payment Modal */}
      {modalPreset !== null && (
        <PaymentCreateModal
          trips={trips}
          preset={modalPreset}
          onClose={() => setModalPreset(null)}
          onCreated={() => {
            setModalPreset(null);
            queryClient.invalidateQueries({ queryKey: ['payments'] });
            queryClient.invalidateQueries({ queryKey: ['finance-summary'] });
            queryClient.invalidateQueries({ queryKey: ['trips'] });
            notify('Kassa əməliyyatı qeydə alındı.');
          }}
        />
      )}

      {/* Delete Confirmation */}
      {paymentToDelete && (
        <ConfirmDialog
          title="Ödəniş qeydini silmək istəyirsiniz?"
          description={`${paymentToDelete.trip_code} üzrə ${formatCurrency(
            paymentToDelete.amount,
            paymentToDelete.currency
          )} məbləğli qeyd silinəcək və balans yenidən hesablanacaq.`}
          isLoading={deleteMutation.isPending}
          onCancel={() => setPaymentToDelete(null)}
          onConfirm={() => deleteMutation.mutate(paymentToDelete.id)}
        />
      )}
    </div>
  );
}

// ============================================================================
// Payment / Advance Create Modal
// ============================================================================

function PaymentCreateModal({
  trips,
  preset,
  onClose,
  onCreated,
}: {
  trips: TripSummaryItem[];
  preset: PaymentDraftPreset;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [tripId, setTripId] = useState(preset.tripId || trips[0]?.id || '');
  const [direction, setDirection] = useState<PaymentDirection>(
    preset.direction || 'OUTGOING_DRIVER'
  );
  const [amount, setAmount] = useState(preset.amount || '');
  const [currency, setCurrency] = useState<CurrencyCode>(preset.currency || 'USD');
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [isAdvance, setIsAdvance] = useState(preset.direction !== 'INCOMING_CLIENT');
  const [paidAt, setPaidAt] = useState(getTodayIsoDate());
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedTrip = useMemo(
    () => trips.find((t) => t.id === tripId) || null,
    [trips, tripId]
  );

  // Sync currency automatically when user picks trip or switches direction (unless preset amount was passed)
  useEffect(() => {
    if (!selectedTrip || preset.currency) return;
    setCurrency(
      direction === 'INCOMING_CLIENT'
        ? selectedTrip.client_currency
        : selectedTrip.driver_currency
    );
  }, [selectedTrip, direction, preset.currency]);

  const remainingBalance = useMemo(() => {
    if (!selectedTrip) return null;
    if (direction === 'INCOMING_CLIENT') {
      return {
        amount: Math.max(0, selectedTrip.client_price - (selectedTrip.client_paid_amount || 0)),
        currency: selectedTrip.client_currency,
        party: selectedTrip.client_name,
      };
    }
    return {
      amount: Math.max(0, selectedTrip.driver_price - (selectedTrip.driver_paid_amount || 0)),
      currency: selectedTrip.driver_currency,
      party: selectedTrip.driver_name,
    };
  }, [selectedTrip, direction]);

  const createMutation = useMutation({
    mutationFn: (payload: CreatePaymentRequest) => financeService.createPayment(payload),
    onSuccess: () => onCreated(),
    onError: (err) => setErrorMsg(extractApiError(err).message),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!tripId) {
      setErrorMsg('Reysi seçin.');
      return;
    }

    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) {
      setErrorMsg('Məbləği düzgün daxil edin.');
      return;
    }

    createMutation.mutate({
      trip_id: tripId,
      direction,
      amount: numAmount,
      currency,
      method,
      is_advance: isAdvance,
      paid_at: paidAt,
      note: note.trim() || undefined,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4">
      <div className="panel w-full max-w-md p-5 shadow-xl sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
          <h2 className="text-base font-semibold text-ink">Yeni ödəniş və ya avans</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="rounded p-1 text-ink-muted hover:bg-slate-100 hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-md border border-status-danger-border bg-status-danger-bg px-3 py-2 text-xs text-status-danger">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="label-field">Aid olduğu reys</label>
            <select
              value={tripId}
              onChange={(e) => setTripId(e.target.value)}
              className="input-field"
              required
            >
              {trips.length === 0 && <option value="">Aktiv reys yoxdur</option>}
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.trip_code} • {t.origin.split(',')[0]} → {t.destination.split(',')[0]} (
                  {t.driver_name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="label-field">Əməliyyat istiqaməti</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setDirection('INCOMING_CLIENT');
                  setIsAdvance(false);
                }}
                className={`min-h-[42px] rounded-md border px-3 py-2 text-xs font-medium transition ${
                  direction === 'INCOMING_CLIENT'
                    ? 'border-status-success bg-status-success-bg text-status-success'
                    : 'border-border bg-surface text-ink-secondary hover:bg-slate-50'
                }`}
              >
                Müştəridən mədaxil
              </button>

              <button
                type="button"
                onClick={() => {
                  setDirection('OUTGOING_DRIVER');
                  setIsAdvance(true);
                }}
                className={`min-h-[42px] rounded-md border px-3 py-2 text-xs font-medium transition ${
                  direction === 'OUTGOING_DRIVER'
                    ? 'border-brand-navy bg-brand-navy-soft text-brand-navy'
                    : 'border-border bg-surface text-ink-secondary hover:bg-slate-50'
                }`}
              >
                Sürücüyə məxaric
              </button>
            </div>
          </div>

          {remainingBalance && (
            <div className="flex items-center justify-between rounded border border-border bg-canvas px-3 py-2 text-xs">
              <span className="truncate text-ink-secondary">
                {remainingBalance.party} üzrə qalıq:
              </span>
              <button
                type="button"
                onClick={() => {
                  setAmount(String(remainingBalance.amount));
                  setCurrency(remainingBalance.currency);
                }}
                className="font-semibold text-brand-navy hover:underline tabular"
              >
                {formatCurrency(remainingBalance.amount, remainingBalance.currency)} (doldur)
              </button>
            </div>
          )}

          <div>
            <label className="label-field">Məbləğ və valyuta</label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="500"
                className="input-field tabular"
                required
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="input-field !w-24 shrink-0 font-semibold"
              >
                <option value="USD">USD</option>
                <option value="AZN">AZN</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Ödəniş üsulu</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                className="input-field"
              >
                <option value="CASH">Nağd</option>
                <option value="TRANSFER">Bank köçürməsi</option>
              </select>
            </div>

            <div>
              <label className="label-field">Tarix</label>
              <input
                type="date"
                value={paidAt}
                onChange={(e) => setPaidAt(e.target.value)}
                className="input-field text-xs tabular"
                required
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
            <input
              type="checkbox"
              checked={isAdvance}
              onChange={(e) => setIsAdvance(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-navy"
            />
            <span>Avans ödənişi kimi qeyd et (dizel / yol xərci / beh)</span>
          </label>

          <div>
            <label className="label-field">Qeyd (istəyə bağlı)</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Yol üçün yanacaq avansı..."
              className="input-field"
            />
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              İmtina
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending || trips.length === 0}
              className="btn-primary"
            >
              {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>Qeydə al</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
