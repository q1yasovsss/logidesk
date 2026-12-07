import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  Building2,
  FileImage,
  Loader2,
  Lock,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  Radio,
  Search,
  Trash2,
  Truck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { crmService } from '../../services/crm.service';
import { extractApiError } from '../../lib/axios';
import type {
  Client,
  CreateClientRequest,
  CreateDriverRequest,
  Driver,
  DriverType,
} from '../../types/api';
import {
  DRIVER_TYPE_LABELS,
  formatAzPhoneInput,
  formatBakuDateTime,
  isValidAzPhone,
  normalizeAzPhone,
} from '../../utils/formatters';

type CrmTab = 'DRIVERS' | 'CLIENTS';

const TRUCK_TYPES = [
  'Refrijerator (20t)',
  'Refrijerator (22t)',
  'Tentli TIR (22t)',
  'Meqa Tent (105 m³)',
  'Konteyner Daşıyıcı',
];

export function CrmPage() {
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<CrmTab>('DRIVERS');

  // Drivers filters & modal state
  const [driverTypeFilter, setDriverTypeFilter] = useState<DriverType | ''>('');
  const [driverSearch, setDriverSearch] = useState('');
  const [isDriverModalOpen, setIsDriverModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);

  // Clients filters & modal state
  const [clientSearch, setClientSearch] = useState('');
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Queries
  const driversQuery = useQuery({
    queryKey: ['drivers', driverTypeFilter, driverSearch],
    queryFn: () =>
      crmService.getDrivers({
        type: driverTypeFilter,
        search: driverSearch.trim() || undefined,
      }),
  });

  const clientsQuery = useQuery({
    queryKey: ['clients', clientSearch],
    queryFn: () =>
      crmService.getClients({
        search: clientSearch.trim() || undefined,
      }),
  });

  // Delete mutations
  const deleteDriverMutation = useMutation({
    mutationFn: (id: string) => crmService.deleteDriver(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['drivers'] });
    },
  });

  const deleteClientMutation = useMutation({
    mutationFn: (id: string) => crmService.deleteClient(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });

  function openNewDriverModal() {
    setEditingDriver(null);
    setIsDriverModalOpen(true);
  }

  function openEditDriverModal(driver: Driver) {
    setEditingDriver(driver);
    setIsDriverModalOpen(true);
  }

  function openNewClientModal() {
    setEditingClient(null);
    setIsClientModalOpen(true);
  }

  function openEditClientModal(client: Client) {
    setEditingClient(client);
    setIsClientModalOpen(true);
  }

  function handleDeleteDriver(driver: Driver) {
    if (window.confirm(`"${driver.full_name}" sürücüsünü bazadan silmək istədiyinizə əminsiniz?`)) {
      deleteDriverMutation.mutate(driver.id);
    }
  }

  function handleDeleteClient(client: Client) {
    if (
      window.confirm(`"${client.display_name}" yük yiyəsini bazadan silmək istədiyinizə əminsiniz?`)
    ) {
      deleteClientMutation.mutate(client.id);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Baza (Sürücülər və Yük Yiyələri)</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Sürücü parkınızı və məxfi müştəri siyahınızı bir dəfə yığın, hər reysdə saniyələr içində seçin.
          </p>
        </div>

        {activeTab === 'DRIVERS' ? (
          <button type="button" onClick={openNewDriverModal} className="btn-primary shrink-0">
            <Plus className="h-4 w-4" />
            <span>Yeni sürücü əlavə et</span>
          </button>
        ) : (
          <button type="button" onClick={openNewClientModal} className="btn-primary shrink-0">
            <Plus className="h-4 w-4" />
            <span>Yeni yük yiyəsi əlavə et</span>
          </button>
        )}
      </div>

      {/* Sub-navigation Tabs: Sürücülər vs Yük Yiyələri */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-border bg-surface p-1.5 sm:inline-grid sm:w-auto">
        <button
          type="button"
          onClick={() => setActiveTab('DRIVERS')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'DRIVERS'
              ? 'bg-brand-navy text-white shadow-sm'
              : 'text-ink-secondary hover:bg-slate-100 hover:text-ink'
          }`}
        >
          <Truck className="h-4 w-4" />
          <span>Sürücülər</span>
          {driversQuery.data && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'DRIVERS'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-ink-secondary'
              }`}
            >
              {driversQuery.data.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('CLIENTS')}
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-semibold transition-colors ${
            activeTab === 'CLIENTS'
              ? 'bg-brand-navy text-white shadow-sm'
              : 'text-ink-secondary hover:bg-slate-100 hover:text-ink'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Yük Yiyələri</span>
          {clientsQuery.data && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'CLIENTS'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-ink-secondary'
              }`}
            >
              {clientsQuery.data.length}
            </span>
          )}
        </button>
      </div>

      {/* ====================================================================
          TAB 1: SÜRÜCÜLƏR ('Şəxsi' / 'Kənar' filtri + Sənəd Qalereyası nişanı)
         ==================================================================== */}
      {activeTab === 'DRIVERS' && (
        <div className="space-y-4">
          {/* Search & Own/External Filter Bar */}
          <div className="card-surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={driverSearch}
                onChange={(e) => setDriverSearch(e.target.value)}
                placeholder="Sürücü adı, maşın nömrəsi (99-JX-450) və ya telefon axtar..."
                className="input-field pl-10"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { value: '', label: 'Hamısı' },
                  { value: 'EXTERNAL', label: 'Kənar sürücülər' },
                  { value: 'OWN', label: 'Şəxsi sürücülər' },
                ] as const
              ).map((pill) => (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => setDriverTypeFilter(pill.value)}
                  className={`min-h-[44px] rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    driverTypeFilter === pill.value
                      ? 'bg-brand-teal text-white'
                      : 'border border-border bg-canvas text-ink-secondary hover:bg-slate-100'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Drivers List */}
          {driversQuery.isLoading ? (
            <div className="card-surface flex items-center justify-center gap-2.5 p-12 text-sm text-ink-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-brand-teal" />
              <span>Sürücülər siyahısı yüklənir...</span>
            </div>
          ) : driversQuery.data && driversQuery.data.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {driversQuery.data.map((driver) => {
                const isExternal = driver.driver_type === 'EXTERNAL';
                const cleanWaDigits = driver.phone.replace(/\D/g, '');

                return (
                  <div key={driver.id} className="card-surface flex flex-col justify-between p-5">
                    <div>
                      {/* Top row: Name + Driver Type Badge */}
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-base font-bold text-ink">{driver.full_name}</h3>
                          <p className="mt-0.5 text-xs text-ink-muted">{driver.truck_type}</p>
                        </div>

                        <span
                          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            isExternal
                              ? 'bg-brand-teal-soft text-brand-teal'
                              : 'bg-brand-navy-soft text-brand-navy'
                          }`}
                        >
                          {isExternal ? (
                            <Radio className="h-3.5 w-3.5" />
                          ) : (
                            <UserCheck className="h-3.5 w-3.5" />
                          )}
                          <span>{DRIVER_TYPE_LABELS[driver.driver_type]}</span>
                        </span>
                      </div>

                      {/* Plates & Document Gallery Count */}
                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-ink">
                          🚛 {driver.truck_plate}
                        </span>
                        {driver.trailer_plate && driver.trailer_plate !== '—' && (
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1 font-mono text-xs font-semibold text-ink-secondary">
                            Qoşqu: {driver.trailer_plate}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-ink-secondary">
                          <FileImage className="h-3.5 w-3.5 text-brand-navy" />
                          <span>Qalereya: {driver.docs_count} sənəd</span>
                        </span>
                      </div>

                      {/* Tracking Rule Note & Details */}
                      <div className="mt-3.5 space-y-1.5 text-xs text-ink-secondary">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span className="font-medium text-ink">{driver.phone}</span>
                          {driver.passport_no && <span>Pasport: {driver.passport_no}</span>}
                          {driver.license_no && <span>Vəsiqə: {driver.license_no}</span>}
                        </div>

                        <p className="text-[11px] text-ink-muted">
                          {isExternal
                            ? '• Reys zamanı avtomatik WhatsApp lokasiya sorğusu göndərilə bilir'
                            : '• Şəxsi TIR parkı olduğu üçün avtomatik WhatsApp lokasiya sorğusu göndərilmir'}
                        </p>

                        {driver.notes && (
                          <p className="mt-2 rounded-xl bg-canvas p-2.5 text-xs text-ink-secondary">
                            {driver.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Bar (44px ergonomic buttons) */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
                      <a
                        href={`https://wa.me/${cleanWaDigits}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-status-success-bg px-3.5 py-2 text-xs font-semibold text-status-success transition hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>WhatsApp aç</span>
                      </a>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditDriverModal(driver)}
                          className="btn-secondary !px-3 !py-2 !text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Redaktə et</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDriver(driver)}
                          aria-label={`${driver.full_name} sil`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border text-ink-muted transition hover:border-status-danger-border hover:bg-status-danger-bg hover:text-status-danger"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card-surface p-10 text-center">
              <Truck className="mx-auto mb-3 h-9 w-9 text-ink-muted" />
              <h3 className="text-base font-bold text-ink">Sürücü tapılmadı</h3>
              <p className="mt-1 text-sm text-ink-secondary">
                Axtarış şərtini dəyişin və ya yeni TIR sürücüsü əlavə edin.
              </p>
              <button type="button" onClick={openNewDriverModal} className="btn-primary mt-4">
                <Plus className="h-4 w-4" />
                <span>İlk sürücünü əlavə et</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          TAB 2: YÜK YİYƏLƏRİ (Nömrəsiz məxfi qeydiyyat dəstəyi + etibarlılıq qeydləri)
         ==================================================================== */}
      {activeTab === 'CLIENTS' && (
        <div className="space-y-4">
          {/* Privacy Business Rule Banner (§1.2) */}
          <div className="flex items-start gap-3 rounded-2xl border border-brand-teal/25 bg-brand-teal-soft/60 p-4 text-sm">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal" />
            <div>
              <p className="font-semibold text-brand-navy">100% Müştəri Məxfiliyi Qaydası</p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink-secondary">
                Yük yiyəsinin telefon nömrəsini yazmaq <strong>məcburi deyil</strong>. Öz tanıdığınız
                adla (məsələn: <em>&ldquo;Xaçmaz Alma — Rəşad&rdquo;</em>) qeyd apara bilərsiniz.
                Müştəri və marja məlumatları heç vaxt sürücülərlə paylaşılmır.
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="card-surface p-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={clientSearch}
                onChange={(e) => setClientSearch(e.target.value)}
                placeholder="Yük yiyəsinin tanınma adı və ya qeyd üzrə axtar..."
                className="input-field pl-10"
              />
            </div>
          </div>

          {/* Clients List */}
          {clientsQuery.isLoading ? (
            <div className="card-surface flex items-center justify-center gap-2.5 p-12 text-sm text-ink-secondary">
              <Loader2 className="h-5 w-5 animate-spin text-brand-teal" />
              <span>Yük yiyələri yüklənir...</span>
            </div>
          ) : clientsQuery.data && clientsQuery.data.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {clientsQuery.data.map((client) => (
                <div key={client.id} className="card-surface flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy-soft text-brand-navy">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-ink">{client.display_name}</h3>
                          <p className="text-xs text-ink-muted">
                            Əlavə edilib: {formatBakuDateTime(client.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      {client.phone ? (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-slate-50 px-3 py-1.5 text-xs font-semibold text-ink">
                          <Phone className="h-3.5 w-3.5 text-brand-teal" />
                          <span>{client.phone}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-ink-muted">
                          <Lock className="h-3.5 w-3.5 text-brand-navy" />
                          <span>Telefon nömrəsi qeyd olunmayıb (Məxfi rejim)</span>
                        </span>
                      )}
                    </div>

                    {client.notes && (
                      <div className="mt-3 rounded-xl bg-canvas p-3 text-xs leading-relaxed text-ink-secondary">
                        <span className="font-semibold text-ink">Etibarlılıq / Ödəniş qeydi: </span>
                        {client.notes}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-3.5">
                    <button
                      type="button"
                      onClick={() => openEditClientModal(client)}
                      className="btn-secondary !px-3 !py-2 !text-xs"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Redaktə et</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClient(client)}
                      aria-label={`${client.display_name} sil`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-border text-ink-muted transition hover:border-status-danger-border hover:bg-status-danger-bg hover:text-status-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card-surface p-10 text-center">
              <Users className="mx-auto mb-3 h-9 w-9 text-ink-muted" />
              <h3 className="text-base font-bold text-ink">Yük yiyəsi tapılmadı</h3>
              <p className="mt-1 text-sm text-ink-secondary">
                Öz tanıdığınız adla (nömrə yazmadan belə) yeni yük yiyəsi əlavə edə bilərsiniz.
              </p>
              <button type="button" onClick={openNewClientModal} className="btn-primary mt-4">
                <Plus className="h-4 w-4" />
                <span>Yeni yük yiyəsi əlavə et</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {isDriverModalOpen && (
        <DriverFormModal
          driver={editingDriver}
          onClose={() => setIsDriverModalOpen(false)}
          onSaved={() => {
            setIsDriverModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ['drivers'] });
          }}
        />
      )}

      {isClientModalOpen && (
        <ClientFormModal
          client={editingClient}
          onClose={() => setIsClientModalOpen(false)}
          onSaved={() => {
            setIsClientModalOpen(false);
            queryClient.invalidateQueries({ queryKey: ['clients'] });
          }}
        />
      )}
    </div>
  );
}

// ============================================================================
// Driver Create / Edit Modal
// ============================================================================

function DriverFormModal({
  driver,
  onClose,
  onSaved,
}: {
  driver: Driver | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [driverType, setDriverType] = useState<DriverType>(driver?.driver_type ?? 'EXTERNAL');
  const [fullName, setFullName] = useState(driver?.full_name ?? '');
  const [phone, setPhone] = useState(
    driver?.phone ? formatAzPhoneInput(driver.phone) : '+994 '
  );
  const [truckPlate, setTruckPlate] = useState(driver?.truck_plate ?? '');
  const [trailerPlate, setTrailerPlate] = useState(
    driver?.trailer_plate && driver.trailer_plate !== '—' ? driver.trailer_plate : ''
  );
  const [truckType, setTruckType] = useState(driver?.truck_type ?? TRUCK_TYPES[0]);
  const [passportNo, setPassportNo] = useState(driver?.passport_no ?? '');
  const [licenseNo, setLicenseNo] = useState(driver?.license_no ?? '');
  const [notes, setNotes] = useState(driver?.notes ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: async (payload: CreateDriverRequest) => {
      if (driver) {
        return crmService.updateDriver(driver.id, payload);
      }
      return crmService.createDriver(payload);
    },
    onSuccess: () => onSaved(),
    onError: (err) => setErrorMsg(extractApiError(err).message),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Sürücünün ad və soyadını daxil edin.');
      return;
    }
    if (!isValidAzPhone(phone)) {
      setErrorMsg('Düzgün +994 WhatsApp nömrəsi daxil edin.');
      return;
    }
    if (!truckPlate.trim()) {
      setErrorMsg('Dartıcı maşının dövlət qeydiyyat nişanını daxil edin (məs: 99-JX-450).');
      return;
    }

    saveMutation.mutate({
      full_name: fullName.trim(),
      phone: normalizeAzPhone(phone),
      driver_type: driverType,
      truck_plate: truckPlate.trim().toUpperCase(),
      trailer_plate: trailerPlate.trim().toUpperCase() || '—',
      truck_type: truckType,
      passport_no: passportNo.trim() || undefined,
      license_no: licenseNo.trim() || undefined,
      notes: notes.trim() || undefined,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div className="card-surface max-h-[90vh] w-full max-w-lg overflow-y-auto p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">
            {driver ? 'Sürücü məlumatlarını yenilə' : 'Yeni TIR sürücüsü əlavə et'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-slate-100 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-status-danger-border bg-status-danger-bg p-3 text-xs text-status-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Driver Type Selector: EXTERNAL vs OWN */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Sürücü kateqoriyası</label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setDriverType('EXTERNAL')}
                className={`min-h-[52px] rounded-xl border p-3 text-left transition ${
                  driverType === 'EXTERNAL'
                    ? 'border-brand-teal bg-brand-teal-soft/70 text-brand-teal'
                    : 'border-border bg-white text-ink-secondary hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold">Kənar sürücü</div>
                <div className="mt-0.5 text-[11px] opacity-85">
                  Avtomatik WhatsApp lokasiya izləməsi açıqdır
                </div>
              </button>

              <button
                type="button"
                onClick={() => setDriverType('OWN')}
                className={`min-h-[52px] rounded-xl border p-3 text-left transition ${
                  driverType === 'OWN'
                    ? 'border-brand-navy bg-brand-navy-soft text-brand-navy'
                    : 'border-border bg-white text-ink-secondary hover:bg-slate-50'
                }`}
              >
                <div className="text-xs font-bold">Şəxsi sürücü</div>
                <div className="mt-0.5 text-[11px] opacity-85">
                  Öz GPS sistemi var (avtomatik mesaj getmir)
                </div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Ad və Soyad <span className="text-status-danger">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Məs: Xəyal Hüseynov"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                WhatsApp nömrəsi <span className="text-status-danger">*</span>
              </label>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(formatAzPhoneInput(e.target.value))}
                placeholder="+994 50 333 44 55"
                className="input-field font-medium"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Maşın nömrəsi (Dartıcı) <span className="text-status-danger">*</span>
              </label>
              <input
                type="text"
                value={truckPlate}
                onChange={(e) => setTruckPlate(e.target.value.toUpperCase())}
                placeholder="99-JX-450"
                className="input-field font-mono uppercase"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Qoşqu nömrəsi</label>
              <input
                type="text"
                value={trailerPlate}
                onChange={(e) => setTrailerPlate(e.target.value.toUpperCase())}
                placeholder="99-ZA-120"
                className="input-field font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">TIR / Qoşqu tipi</label>
            <select
              value={truckType}
              onChange={(e) => setTruckType(e.target.value)}
              className="input-field"
            >
              {TRUCK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Xarici pasport № <span className="text-xs font-normal text-ink-muted">(Zayavka üçün)</span>
              </label>
              <input
                type="text"
                value={passportNo}
                onChange={(e) => setPassportNo(e.target.value.toUpperCase())}
                placeholder="AA1234567"
                className="input-field font-mono uppercase"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Sürücülük vəsiqəsi №</label>
              <input
                type="text"
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value.toUpperCase())}
                placeholder="AZ987654"
                className="input-field font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">Əlavə qeyd</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="İstiqamət təcrübəsi, etibarlılıq qeydi və s."
              className="input-field resize-none py-2"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              Ləğv et
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary">
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Yadda saxlanır...</span>
                </>
              ) : (
                <span>{driver ? 'Dəyişikliyi yadda saxla' : 'Sürücünü əlavə et'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// Client Create / Edit Modal (Phone OPTIONAL / NULLABLE for Privacy!)
// ============================================================================

function ClientFormModal({
  client,
  onClose,
  onSaved,
}: {
  client: Client | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [displayName, setDisplayName] = useState(client?.display_name ?? '');
  const [hasPhone, setHasPhone] = useState(Boolean(client?.phone));
  const [phone, setPhone] = useState(
    client?.phone ? formatAzPhoneInput(client.phone) : '+994 '
  );
  const [notes, setNotes] = useState(client?.notes ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const saveMutation = useMutation({
    mutationFn: async (payload: CreateClientRequest) => {
      if (client) {
        return crmService.updateClient(client.id, payload);
      }
      return crmService.createClient(payload);
    },
    onSuccess: () => onSaved(),
    onError: (err) => setErrorMsg(extractApiError(err).message),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!displayName.trim()) {
      setErrorMsg('Yük yiyəsinin tanınma adını daxil edin (məs: Xaçmaz Alma — Rəşad).');
      return;
    }

    let finalPhone: string | null = null;
    if (hasPhone) {
      if (!isValidAzPhone(phone)) {
        setErrorMsg('Telefon nömrəsini tam daxil edin və ya "Nömrəsiz saxla" seçimini aktiv edin.');
        return;
      }
      finalPhone = normalizeAzPhone(phone);
    }

    saveMutation.mutate({
      display_name: displayName.trim(),
      phone: finalPhone,
      notes: notes.trim() || null,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]">
      <div className="card-surface w-full max-w-md p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-ink">
            {client ? 'Yük yiyəsini redaktə et' : 'Yeni yük yiyəsi əlavə et'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-ink-muted hover:bg-slate-100 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-status-danger-border bg-status-danger-bg p-3 text-xs text-status-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">
              Öz tanıdığınız ad <span className="text-status-danger">*</span>
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Məs: Xaçmaz Alma — Rəşad"
              className="input-field"
              required
            />
          </div>

          <div className="rounded-xl border border-border bg-slate-50/70 p-3.5">
            <label className="flex min-h-[36px] cursor-pointer items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink">
                Telefon nömrəsi əlavə etmək istəyirəm
              </span>
              <input
                type="checkbox"
                checked={hasPhone}
                onChange={(e) => setHasPhone(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-navy focus:ring-brand-navy"
              />
            </label>

            {hasPhone ? (
              <div className="mt-2.5">
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatAzPhoneInput(e.target.value))}
                  placeholder="+994 50 210 99 88"
                  className="input-field bg-white font-medium"
                />
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-ink-muted">
                Məxfilik üçün nömrə boş saxlanacaq (`phone: null`).
              </p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-ink">
              Ödəniş vərdişi və etibarlılıq qeydi
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Məs: Boşaltmadan 2 gün sonra USD nağd ödəyir..."
              className="input-field resize-none py-2"
            />
          </div>

          <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">
              Ləğv et
            </button>
            <button type="submit" disabled={saveMutation.isPending} className="btn-primary">
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Yadda saxlanır...</span>
                </>
              ) : (
                <span>{client ? 'Yadda saxla' : 'Bazaya əlavə et'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
