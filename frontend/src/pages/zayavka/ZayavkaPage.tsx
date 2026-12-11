import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, Loader2, Share2, Stamp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { crmService } from '../../services/crm.service';
import { tripsService } from '../../services/trips.service';
import { extractApiError } from '../../lib/axios';
import type { CurrencyCode } from '../../types/api';
import type {
  ZayavkaFormData,
  ZayavkaLanguage,
  ZayavkaTemplateType,
} from '../../types/zayavka';
import { DEFAULT_BOILERPLATE, TEMPLATE_META } from '../../utils/zayavkaTemplates';
import { getTodayIsoDate } from '../../utils/formatters';
import { compressDocumentImage } from '../../utils/imageCompression';
import { buildZayavkaPdfFile } from '../../utils/zayavkaPdf';
import { ZayavkaPreviewSheet } from '../../components/zayavka/ZayavkaPreviewSheet';
import { useToast } from '../../context/ToastContext';

export function ZayavkaPage() {
  const { broker, uploadStamp } = useAuth();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();
  const stampInputRef = useRef<HTMLInputElement | null>(null);

  const tripsQuery = useQuery({
    queryKey: ['trips'],
    queryFn: () => tripsService.getTrips(),
  });

  const driversQuery = useQuery({
    queryKey: ['drivers', '', ''],
    queryFn: () => crmService.getDrivers(),
  });

  const trips = tripsQuery.data || [];
  const drivers = driversQuery.data || [];

  const [selectedTripId, setSelectedTripId] = useState<string>(searchParams.get('trip') || '');
  const [selectedDriverId, setSelectedDriverId] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploadingStamp, setIsUploadingStamp] = useState(false);

  const [form, setForm] = useState<ZayavkaFormData>(() => ({
    template: 'CONTRACT_ORDER',
    lang: 'az',

    docNumber: `LD-${new Date().getFullYear()}-0101`,
    docDate: getTodayIsoDate(),
    masterContractNo: '27 180',
    masterContractDate: '2026-01-25',

    customerCompany: broker?.company_name || 'LogiDesk Logistika MMC',
    customerDirector: broker?.full_name || '',
    customerRequisites: '',
    carrierCompany: '',
    carrierDirector: '',
    carrierRequisites: '',

    managerName: broker?.full_name || '',
    managerPhone: broker?.phone || '',
    managerEmail: '',

    loadingDateTime: `${getTodayIsoDate()} 09:00`,
    routeSummary: 'Bakı, Azərbaycan – Moskva, Rusiya',
    loadingPlaceAndContacts: 'Bakı, Azərbaycan',
    intermediatePoint: '—',
    unloadingPlaceAndContacts: 'Moskva, Rusiya',
    deliveryDateTime: '',

    cargoNameAndTnved: 'Təzə alma (Ref +4°C) / ТНВЭД 080810',
    cargoWeight: '20.5',
    cargoPackagesCount: '33 avropalet',
    shipperDetails: '',
    customsClearancePlace: '',
    consigneeDetails: '',

    truckType: 'Refrijerator (20t)',
    truckPlate: '',
    trailerPlate: '',
    driverName: '',
    driverPhone: '',
    driverPassport: '',

    freightAmount: '3000',
    freightCurrency: 'USD',
    showFreightAmount: true,
    paymentTermsContract: DEFAULT_BOILERPLATE.paymentTermsContract.az,
    paymentTermsExpedition: DEFAULT_BOILERPLATE.paymentTermsExpedition.az,
    specialConditionsContract: DEFAULT_BOILERPLATE.specialConditionsContract.az,
    specialConditionsExpedition: DEFAULT_BOILERPLATE.specialConditionsExpedition.az,
    demurragePerDayUsd: '100',

    stampImageUrl: broker?.stamp_image_url || null,
    includeStamp: true,
  }));

  function updateField<K extends keyof ZayavkaFormData>(key: K, value: ZayavkaFormData[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  // Sync broker stamp whenever uploaded
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      stampImageUrl: broker?.stamp_image_url || null,
    }));
  }, [broker?.stamp_image_url]);

  // Auto-select first trip if opened without query param
  useEffect(() => {
    if (!selectedTripId && trips.length > 0 && !selectedDriverId) {
      setSelectedTripId(trips[0].id);
    }
  }, [trips, selectedTripId, selectedDriverId]);

  // Populate from /trips/:id/zayavka-data (broker internal margin never exposed)
  useEffect(() => {
    if (!selectedTripId) return;
    let active = true;

    tripsService
      .getZayavkaData(selectedTripId)
      .then((data) => {
        if (!active) return;
        const originShort = data.origin.split(',')[0].trim();
        const destShort = data.destination.split(',')[0].trim();
        setForm((prev) => ({
          ...prev,
          docNumber: data.trip_code,
          docDate: data.date,
          routeSummary: `${originShort} – ${destShort}`,
          loadingPlaceAndContacts: data.origin,
          unloadingPlaceAndContacts: data.destination,
          cargoNameAndTnved: data.cargo_desc,
          cargoWeight: String(data.weight_tons),
          freightAmount: String(data.driver_price),
          freightCurrency: data.driver_currency,
          truckType: data.driver.truck_type,
          truckPlate: data.driver.truck_plate,
          trailerPlate: data.driver.trailer_plate,
          driverName: data.driver.full_name,
          driverPhone: data.driver.phone,
          driverPassport: data.driver.passport_no || '',
          carrierCompany: prev.carrierCompany || data.driver.full_name,
          carrierDirector: prev.carrierDirector || data.driver.full_name,
          customerCompany: data.broker.company_name || data.broker.full_name,
          customerDirector: data.broker.full_name,
          managerName: data.broker.full_name,
          managerPhone: data.broker.phone,
          stampImageUrl: data.broker.stamp_image_url ?? prev.stampImageUrl,
        }));
      })
      .catch((err) => {
        if (active) notify(extractApiError(err).message, 'error');
      });

    return () => {
      active = false;
    };
  }, [selectedTripId, notify]);

  function handleLanguageSwitch(nextLang: ZayavkaLanguage) {
    setForm((prev) => {
      const prevLang = prev.lang;
      if (prevLang === nextLang) return prev;

      // Smartly translate default boilerplate fields if user hasn't customized them
      const nextPaymentContract =
        prev.paymentTermsContract === DEFAULT_BOILERPLATE.paymentTermsContract[prevLang]
          ? DEFAULT_BOILERPLATE.paymentTermsContract[nextLang]
          : prev.paymentTermsContract;

      const nextSpecialContract =
        prev.specialConditionsContract === DEFAULT_BOILERPLATE.specialConditionsContract[prevLang]
          ? DEFAULT_BOILERPLATE.specialConditionsContract[nextLang]
          : prev.specialConditionsContract;

      const nextSpecialExpedition =
        prev.specialConditionsExpedition ===
        DEFAULT_BOILERPLATE.specialConditionsExpedition[prevLang]
          ? DEFAULT_BOILERPLATE.specialConditionsExpedition[nextLang]
          : prev.specialConditionsExpedition;

      const nextPaymentExpedition =
        prev.paymentTermsExpedition === DEFAULT_BOILERPLATE.paymentTermsExpedition[prevLang]
          ? DEFAULT_BOILERPLATE.paymentTermsExpedition[nextLang]
          : prev.paymentTermsExpedition;

      return {
        ...prev,
        lang: nextLang,
        paymentTermsContract: nextPaymentContract,
        specialConditionsContract: nextSpecialContract,
        specialConditionsExpedition: nextSpecialExpedition,
        paymentTermsExpedition: nextPaymentExpedition,
      };
    });
  }

  function handleSelectManualDriver(drvId: string) {
    setSelectedTripId('');
    setSelectedDriverId(drvId);
    const found = drivers.find((d) => d.id === drvId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        driverName: found.full_name,
        driverPhone: found.phone,
        truckPlate: found.truck_plate,
        trailerPlate: found.trailer_plate,
        truckType: found.truck_type,
        driverPassport: found.passport_no || '',
        carrierCompany: found.full_name,
        carrierDirector: found.full_name,
      }));
    }
  }

  async function handleStampFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingStamp(true);
    try {
      const compressed = await compressDocumentImage(file);
      await uploadStamp(compressed);
      updateField('includeStamp', true);
      notify('Möhür və imza şəkli profilinizə əlavə olundu.');
    } catch (err) {
      notify(extractApiError(err).message, 'error');
    } finally {
      setIsUploadingStamp(false);
      if (stampInputRef.current) {
        stampInputRef.current.value = '';
      }
    }
  }

  async function handleDownloadPdf() {
    setIsGenerating(true);
    try {
      const pdfFile = await buildZayavkaPdfFile(form);
      const url = URL.createObjectURL(pdfFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = pdfFile.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      notify(`${pdfFile.name} hazırlandı və endirildi.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'PDF yaradılarkən xəta baş verdi.', 'error');
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSharePdf() {
    setIsGenerating(true);
    try {
      const pdfFile = await buildZayavkaPdfFile(form);
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: pdfFile.name,
          text: `${form.routeSummary} (${form.truckPlate})`,
          files: [pdfFile],
        });
        return;
      }

      const url = URL.createObjectURL(pdfFile);
      const link = document.createElement('a');
      link.href = url;
      link.download = pdfFile.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      notify('PDF cihazınıza endirildi (WhatsApp-da göndərə bilərsiniz).', 'info');
    } catch {
      // User dismissed share sheet
    } finally {
      setIsGenerating(false);
    }
  }

  const isContractOrder = form.template === 'CONTRACT_ORDER';

  return (
    <div className="space-y-5">
      {/* Top Bar: Title + Language Toggle + Export Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="page-title">Zayavka və Müqavilə Generatoru</h1>
          <p className="page-subtitle">
            Real daşıma şablonunu və sənəd dilini (AZ / RU) seçin, məlumatlar PDF-ə avtomatik köçürülür
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:shrink-0">
          {/* 2-Language Segmented Switch: AZ | RU */}
          <div
            role="group"
            aria-label="Sənədin dili"
            className="inline-flex shrink-0 rounded-md border border-border bg-surface p-0.5"
          >
            <button
              type="button"
              title="Azərbaycan dili"
              onClick={() => handleLanguageSwitch('az')}
              className={`h-[32px] whitespace-nowrap rounded px-3 text-xs font-semibold transition-colors ${
                form.lang === 'az'
                  ? 'bg-rail text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              AZ
            </button>
            <button
              type="button"
              title="Русский язык"
              onClick={() => handleLanguageSwitch('ru')}
              className={`h-[32px] whitespace-nowrap rounded px-3 text-xs font-semibold transition-colors ${
                form.lang === 'ru'
                  ? 'bg-rail text-white'
                  : 'text-ink-secondary hover:text-ink'
              }`}
            >
              RU
            </button>
          </div>

          <input
            ref={stampInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleStampFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploadingStamp}
            onClick={() => stampInputRef.current?.click()}
            className="btn-secondary !h-[38px] !px-3 !text-xs"
          >
            {isUploadingStamp ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Stamp className="h-3.5 w-3.5" />
            )}
            <span>{broker?.stamp_image_url ? 'Möhürü yenilə' : 'Möhür yüklə'}</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleSharePdf}
            className="btn-accent !h-[38px] !px-3 !text-xs"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Paylaş</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleDownloadPdf}
            className="btn-primary !h-[38px] !px-3.5 !text-xs"
          >
            {isGenerating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>PDF endir</span>
          </button>
        </div>
      </div>

      {/* Distinct 2-Template Selector Bar */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {(['CONTRACT_ORDER', 'EXPEDITION_ANNEX'] as ZayavkaTemplateType[]).map((tplKey) => {
          const meta = TEMPLATE_META[tplKey];
          const isSelected = form.template === tplKey;
          return (
            <button
              key={tplKey}
              type="button"
              onClick={() => updateField('template', tplKey)}
              className={`rounded-lg border p-4 text-left transition-colors ${
                isSelected
                  ? 'border-brand-navy bg-brand-navy-soft/50 ring-1 ring-brand-navy'
                  : 'border-border bg-surface hover:border-slate-300 hover:bg-slate-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{meta.titleAz}</span>
                <span
                  className={`shrink-0 whitespace-nowrap rounded px-2 py-0.5 text-[11px] font-semibold ${
                    isSelected
                      ? 'bg-brand-navy text-white'
                      : 'bg-slate-100 text-ink-secondary'
                  }`}
                >
                  {meta.badge}
                </span>
              </div>
              <div className="mt-0.5 text-xs font-medium text-brand-teal">{meta.subtitleAz}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                {meta.whenToUseAz}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace: Editor (5 cols on xl) + Sticky A4 Document Preview (7 cols on xl) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        {/* Left: Structured Form Editor */}
        <div className="space-y-4 xl:col-span-5">
          {/* Block 1: Auto-fill Source & Document Header */}
          <section className="panel space-y-3.5 p-4 sm:p-5">
            <h2 className="border-b border-border pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              1. Avtomatik Doldurma və Sənəd Rekviziti
            </h2>

            <div className="space-y-3">
              <div>
                <label className="label-field">Mövcud reysdən məlumatları çək</label>
                <select
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedDriverId('');
                    setSelectedTripId(e.target.value);
                  }}
                  className="input-field"
                >
                  <option value="">— Sərbəst doldurma —</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.trip_code} • {t.origin.split(',')[0]} → {t.destination.split(',')[0]} (
                      {t.truck_plate})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-field">Və ya bazadan sürücü seç</label>
                <select
                  value={selectedDriverId}
                  onChange={(e) => handleSelectManualDriver(e.target.value)}
                  className="input-field"
                >
                  <option value="">— Sürücü seçin —</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.full_name} ({d.truck_plate})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isContractOrder ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label-field">Müqavilə-Zayavka №</label>
                  <input
                    type="text"
                    value={form.docNumber}
                    onChange={(e) => updateField('docNumber', e.target.value)}
                    className="input-field font-mono text-xs tabular"
                  />
                </div>
                <div>
                  <label className="label-field">Sənəd tarixi</label>
                  <input
                    type="date"
                    value={form.docDate}
                    onChange={(e) => updateField('docDate', e.target.value)}
                    className="input-field text-xs tabular"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="label-field">Əsas çərçivə müqaviləsi №</label>
                  <input
                    type="text"
                    value={form.masterContractNo}
                    onChange={(e) => updateField('masterContractNo', e.target.value)}
                    placeholder="27 180"
                    className="input-field font-mono text-xs tabular"
                  />
                </div>
                <div>
                  <label className="label-field">Çərçivə müqaviləsi tarixi</label>
                  <input
                    type="date"
                    value={form.masterContractDate}
                    onChange={(e) => updateField('masterContractDate', e.target.value)}
                    className="input-field text-xs tabular"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="label-field">Zayavkanın imzalanma tarixi</label>
                  <input
                    type="date"
                    value={form.docDate}
                    onChange={(e) => updateField('docDate', e.target.value)}
                    className="input-field text-xs tabular"
                  />
                </div>
              </div>
            )}
          </section>

          {/* Block 2: Parties */}
          <section className="panel space-y-3.5 p-4 sm:p-5">
            <h2 className="border-b border-border pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              2. Tərəflər (Sifarişçi və Daşıyıcı)
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label-field">Sifarişçi şirkət (Заказчик)</label>
                <input
                  type="text"
                  value={form.customerCompany}
                  onChange={(e) => updateField('customerCompany', e.target.value)}
                  placeholder="ООО «...» / MMC"
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Sifarişçi direktor / Məsul şəxs</label>
                <input
                  type="text"
                  value={form.customerDirector}
                  onChange={(e) => updateField('customerDirector', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            {isContractOrder && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label-field">İcraçı / Daşıyıcı şirkət</label>
                    <input
                      type="text"
                      value={form.carrierCompany}
                      onChange={(e) => updateField('carrierCompany', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">İcraçı baş direktor</label>
                    <input
                      type="text"
                      value={form.carrierDirector}
                      onChange={(e) => updateField('carrierDirector', e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label-field">Menecer</label>
                    <input
                      type="text"
                      value={form.managerName}
                      onChange={(e) => updateField('managerName', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Menecer tel.</label>
                    <input
                      type="text"
                      value={form.managerPhone}
                      onChange={(e) => updateField('managerPhone', e.target.value)}
                      className="input-field tabular"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label-field">E-poçt</label>
                    <input
                      type="email"
                      value={form.managerEmail}
                      onChange={(e) => updateField('managerEmail', e.target.value)}
                      placeholder="dispatch@company.az"
                      className="input-field"
                    />
                  </div>
                </div>
              </>
            )}

            {!isContractOrder && (
              <div>
                <label className="label-field">Daşıyıcı tərəfdən təsdiqləyən şəxs</label>
                <input
                  type="text"
                  value={form.carrierDirector}
                  onChange={(e) => updateField('carrierDirector', e.target.value)}
                  className="input-field"
                />
              </div>
            )}
          </section>

          {/* Block 3: Route, Cargo & Customs */}
          <section className="panel space-y-3.5 p-4 sm:p-5">
            <h2 className="border-b border-border pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              3. Yük, Marşrut {isContractOrder ? 'və Çatdırılma' : 'və Gömrük (CMR 13)'}
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label-field">
                  {isContractOrder
                    ? 'Yükləmə tarixi və saatı'
                    : 'Yükün təhvil verilmə tarixi'}
                </label>
                <input
                  type="text"
                  value={form.loadingDateTime}
                  onChange={(e) => updateField('loadingDateTime', e.target.value)}
                  placeholder="09.12.2026 09:00"
                  className="input-field tabular"
                />
              </div>

              {isContractOrder ? (
                <div>
                  <label className="label-field">Razılaşdırılmış çatdırılma tarixi</label>
                  <input
                    type="text"
                    value={form.deliveryDateTime}
                    onChange={(e) => updateField('deliveryDateTime', e.target.value)}
                    placeholder="14.12.2026 18:00"
                    className="input-field tabular"
                  />
                </div>
              ) : (
                <div>
                  <label className="label-field">Yük yerlərinin sayı</label>
                  <input
                    type="text"
                    value={form.cargoPackagesCount}
                    onChange={(e) => updateField('cargoPackagesCount', e.target.value)}
                    placeholder="33 avropalet / 1200 qutu"
                    className="input-field"
                  />
                </div>
              )}
            </div>

            {isContractOrder && (
              <div>
                <label className="label-field">Daşıma marşrutu</label>
                <input
                  type="text"
                  value={form.routeSummary}
                  onChange={(e) => updateField('routeSummary', e.target.value)}
                  placeholder="Bakı – Moskva"
                  className="input-field"
                />
              </div>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="label-field">
                  {isContractOrder
                    ? 'Yükün növü, miqdarı, dəyəri'
                    : 'Yükün adı və XİFMN (ТНВЭД) kodu'}
                </label>
                <input
                  type="text"
                  value={form.cargoNameAndTnved}
                  onChange={(e) => updateField('cargoNameAndTnved', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Çəki (ton)</label>
                <input
                  type="text"
                  value={form.cargoWeight}
                  onChange={(e) => updateField('cargoWeight', e.target.value)}
                  className="input-field tabular"
                />
              </div>
            </div>

            <div>
              <label className="label-field">
                {isContractOrder
                  ? 'Yükləmə yeri (ünvan, əlaqəli şəxslər)'
                  : 'Göndərmə məntəqəsi (ünvan)'}
              </label>
              <textarea
                rows={2}
                value={form.loadingPlaceAndContacts}
                onChange={(e) => updateField('loadingPlaceAndContacts', e.target.value)}
                className="input-field resize-none py-2"
              />
            </div>

            {isContractOrder ? (
              <div>
                <label className="label-field">Ara məntəqə (əlavə yükləmə/boşaltma)</label>
                <input
                  type="text"
                  value={form.intermediatePoint}
                  onChange={(e) => updateField('intermediatePoint', e.target.value)}
                  className="input-field"
                />
              </div>
            ) : (
              <>
                <div>
                  <label className="label-field">
                    Yükgöndərən (ad, ünvan, telefon, e-mail)
                  </label>
                  <textarea
                    rows={2}
                    value={form.shipperDetails}
                    onChange={(e) => updateField('shipperDetails', e.target.value)}
                    placeholder="Şirkət adı, tam ünvan, əlaqə telefonu və e-mail"
                    className="input-field resize-none py-2"
                  />
                </div>

                <div>
                  <label className="label-field">
                    Gömrük rəsmiləşdirmə yeri (CMR 13-cü qrafa üçün)
                  </label>
                  <textarea
                    rows={2}
                    value={form.customsClearancePlace}
                    onChange={(e) => updateField('customsClearancePlace', e.target.value)}
                    placeholder="Gömrük postunun adı, kodu və terminal ünvanı"
                    className="input-field resize-none py-2"
                  />
                </div>

                <div>
                  <label className="label-field">Yükalan (ad, ünvan, telefon, e-mail)</label>
                  <textarea
                    rows={2}
                    value={form.consigneeDetails}
                    onChange={(e) => updateField('consigneeDetails', e.target.value)}
                    placeholder="Alıcı şirkətin adı, tam ünvanı, telefonu və e-mail"
                    className="input-field resize-none py-2"
                  />
                </div>
              </>
            )}

            <div>
              <label className="label-field">
                {isContractOrder
                  ? 'Boşaltma yeri (ünvan, əlaqəli şəxslər)'
                  : 'Təyinat məntəqəsi (Boşaltma ünvanı)'}
              </label>
              <textarea
                rows={2}
                value={form.unloadingPlaceAndContacts}
                onChange={(e) => updateField('unloadingPlaceAndContacts', e.target.value)}
                className="input-field resize-none py-2"
              />
            </div>
          </section>

          {/* Block 4: Vehicle, Driver & Freight Terms */}
          <section className="panel space-y-3.5 p-4 sm:p-5">
            <h2 className="border-b border-border pb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              4. Nəqliyyat, Sürücü və Ödəniş Şərtləri
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="label-field">Nəqliyyat növü</label>
                <input
                  type="text"
                  value={form.truckType}
                  onChange={(e) => updateField('truckType', e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-field">Sürücü adı</label>
                <input
                  type="text"
                  value={form.driverName}
                  onChange={(e) => updateField('driverName', e.target.value)}
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="label-field">Dartıcı №</label>
                <input
                  type="text"
                  value={form.truckPlate}
                  onChange={(e) => updateField('truckPlate', e.target.value.toUpperCase())}
                  className="input-field font-mono uppercase"
                />
              </div>
              <div>
                <label className="label-field">Qoşqu №</label>
                <input
                  type="text"
                  value={form.trailerPlate}
                  onChange={(e) => updateField('trailerPlate', e.target.value.toUpperCase())}
                  className="input-field font-mono uppercase"
                />
              </div>
              <div>
                <label className="label-field">Pasport №</label>
                <input
                  type="text"
                  value={form.driverPassport}
                  onChange={(e) => updateField('driverPassport', e.target.value.toUpperCase())}
                  className="input-field font-mono uppercase"
                />
              </div>
            </div>

            <div>
              <label className="label-field">Daşıma haqqı (daxili marja göstərilmir)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={form.freightAmount}
                  onChange={(e) => updateField('freightAmount', e.target.value)}
                  disabled={!form.showFreightAmount}
                  className="input-field tabular"
                />
                <select
                  value={form.freightCurrency}
                  onChange={(e) => updateField('freightCurrency', e.target.value as CurrencyCode)}
                  disabled={!form.showFreightAmount}
                  className="input-field !w-24 shrink-0 font-semibold"
                >
                  <option value="USD">USD</option>
                  <option value="AZN">AZN</option>
                </select>
              </div>
            </div>

            {isContractOrder ? (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label-field">Ödəniş şərtləri və müddəti</label>
                    <input
                      type="text"
                      value={form.paymentTermsContract}
                      onChange={(e) => updateField('paymentTermsContract', e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-field">Boşdayanma cəriməsi (USD / 24s)</label>
                    <input
                      type="number"
                      value={form.demurragePerDayUsd}
                      onChange={(e) => updateField('demurragePerDayUsd', e.target.value)}
                      className="input-field tabular"
                    />
                  </div>
                </div>

                <div>
                  <label className="label-field">Xüsusi şərtlər</label>
                  <textarea
                    rows={2}
                    value={form.specialConditionsContract}
                    onChange={(e) => updateField('specialConditionsContract', e.target.value)}
                    className="input-field resize-none py-2"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label-field">Sifarişçi rekvizitləri (istəyə bağlı)</label>
                    <textarea
                      rows={2}
                      value={form.customerRequisites}
                      onChange={(e) => updateField('customerRequisites', e.target.value)}
                      placeholder="VÖEN / Bank / Ünvan"
                      className="input-field resize-none py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="label-field">İcraçı rekvizitləri (istəyə bağlı)</label>
                    <textarea
                      rows={2}
                      value={form.carrierRequisites}
                      onChange={(e) => updateField('carrierRequisites', e.target.value)}
                      placeholder="VÖEN / Bank / Ünvan"
                      className="input-field resize-none py-2 text-xs"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="label-field">Əlavə tələblər və xüsusi daşıma şərtləri</label>
                  <textarea
                    rows={4}
                    value={form.specialConditionsExpedition}
                    onChange={(e) => updateField('specialConditionsExpedition', e.target.value)}
                    className="input-field resize-y py-2 text-xs leading-relaxed"
                  />
                </div>

                <div>
                  <label className="label-field">Ödəniş qaydası və CMR şərti</label>
                  <textarea
                    rows={3}
                    value={form.paymentTermsExpedition}
                    onChange={(e) => updateField('paymentTermsExpedition', e.target.value)}
                    className="input-field resize-y py-2 text-xs leading-relaxed"
                  />
                </div>
              </>
            )}

            <div className="space-y-2 border-t border-border pt-3">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={form.showFreightAmount}
                  onChange={(e) => updateField('showFreightAmount', e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-navy"
                />
                <span>Daşıma haqqını sənəddə göstər</span>
              </label>

              {broker?.stamp_image_url && (
                <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={form.includeStamp}
                    onChange={(e) => updateField('includeStamp', e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-navy"
                  />
                  <span>Şirkət möhürünü / imzasını sənədə əlavə et</span>
                </label>
              )}
            </div>
          </section>
        </div>

        {/* Right: Sticky Live A4 Document Stage */}
        <div className="xl:sticky xl:top-20 xl:col-span-7">
          <div className="rounded-lg border border-slate-200/90 bg-[#EAEDF2] p-3 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
              <span>
                Canlı A4 önizləmə —{' '}
                <strong className="font-semibold text-ink">
                  {TEMPLATE_META[form.template].titleAz} ({form.lang.toUpperCase()})
                </strong>
              </span>
              <span className="rounded bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary ring-1 ring-inset ring-border">
                A4 • PDF
              </span>
            </div>
            <div className="shadow-[0_6px_24px_rgba(15,23,42,0.08)]">
              <ZayavkaPreviewSheet data={form} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
