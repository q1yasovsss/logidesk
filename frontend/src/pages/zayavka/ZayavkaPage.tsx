import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, Loader2, Share2, Stamp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { crmService } from '../../services/crm.service';
import { tripsService } from '../../services/trips.service';
import { extractApiError } from '../../lib/axios';
import type { CurrencyCode } from '../../types/api';
import {
  formatBakuDateOnly,
  formatCurrency,
  getTodayIsoDate,
} from '../../utils/formatters';
import { compressDocumentImage } from '../../utils/imageCompression';
import { buildZayavkaPdfFile, type ZayavkaDocumentFields } from '../../utils/zayavkaPdf';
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

  const [docNumber, setDocNumber] = useState(`ZYV-${new Date().getFullYear()}-101`);
  const [docDate, setDocDate] = useState(getTodayIsoDate());
  const [origin, setOrigin] = useState('Bakı, Azərbaycan');
  const [destination, setDestination] = useState('Moskva, Rusiya');
  const [cargoDesc, setCargoDesc] = useState('Təzə meyvə-tərəvəz (Ref +4°C)');
  const [weightTons, setWeightTons] = useState('20.5');
  const [freightAmount, setFreightAmount] = useState('3000');
  const [freightCurrency, setFreightCurrency] = useState<CurrencyCode>('USD');
  const [showFreightAmount, setShowFreightAmount] = useState(true);
  const [includeStamp, setIncludeStamp] = useState(true);
  const [specialTerms, setSpecialTerms] = useState('');

  // Editable driver fields auto-filled from Trip or CRM Driver
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('');
  const [truckPlate, setTruckPlate] = useState('');
  const [trailerPlate, setTrailerPlate] = useState('');
  const [truckType, setTruckType] = useState('');
  const [passportNo, setPassportNo] = useState('');
  const [licenseNo, setLicenseNo] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploadingStamp, setIsUploadingStamp] = useState(false);

  // Auto-select initial trip if none chosen yet
  useEffect(() => {
    if (!selectedTripId && trips.length > 0 && !selectedDriverId) {
      setSelectedTripId(trips[0].id);
    }
  }, [trips, selectedTripId, selectedDriverId]);

  // Populate fields from /trips/:id/zayavka-data when a Trip is selected
  useEffect(() => {
    if (!selectedTripId) return;
    let active = true;

    tripsService
      .getZayavkaData(selectedTripId)
      .then((data) => {
        if (!active) return;
        setDocNumber(data.trip_code);
        setDocDate(data.date);
        setOrigin(data.origin);
        setDestination(data.destination);
        setCargoDesc(data.cargo_desc);
        setWeightTons(String(data.weight_tons));
        setFreightAmount(String(data.driver_price));
        setFreightCurrency(data.driver_currency);
        setDriverName(data.driver.full_name);
        setDriverPhone(data.driver.phone);
        setTruckPlate(data.driver.truck_plate);
        setTrailerPlate(data.driver.trailer_plate);
        setTruckType(data.driver.truck_type);
        setPassportNo(data.driver.passport_no || '');
        setLicenseNo(data.driver.license_no || '');
      })
      .catch((err) => {
        if (active) notify(extractApiError(err).message, 'error');
      });

    return () => {
      active = false;
    };
  }, [selectedTripId, notify]);

  function handleSelectManualDriver(drvId: string) {
    setSelectedTripId('');
    setSelectedDriverId(drvId);
    const found = drivers.find((d) => d.id === drvId);
    if (found) {
      setDriverName(found.full_name);
      setDriverPhone(found.phone);
      setTruckPlate(found.truck_plate);
      setTrailerPlate(found.trailer_plate);
      setTruckType(found.truck_type);
      setPassportNo(found.passport_no || '');
      setLicenseNo(found.license_no || '');
    }
  }

  async function handleStampFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingStamp(true);
    try {
      const compressed = await compressDocumentImage(file);
      await uploadStamp(compressed);
      setIncludeStamp(true);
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

  function collectFields(): ZayavkaDocumentFields {
    return {
      docNumber: docNumber.trim() || 'ZYV-2026',
      docDate,
      brokerCompany: broker?.company_name || broker?.full_name || 'LogiDesk Dispetçer',
      brokerContactName: broker?.full_name || '',
      brokerPhone: broker?.phone || '',
      stampImageUrl: broker?.stamp_image_url || null,
      includeStamp,
      driverName,
      driverPhone,
      truckPlate,
      trailerPlate,
      truckType,
      passportNo,
      licenseNo,
      origin,
      destination,
      cargoDesc,
      weightTons,
      freightAmount: Number(freightAmount) || 0,
      freightCurrency,
      showFreightAmount,
      specialTerms,
    };
  }

  async function handleDownloadPdf() {
    setIsGenerating(true);
    try {
      const pdfFile = await buildZayavkaPdfFile(collectFields());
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
      const pdfFile = await buildZayavkaPdfFile(collectFields());
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `Zayavka ${docNumber}`,
          text: `${origin} – ${destination} daşıma sifarişi (${truckPlate})`,
          files: [pdfFile],
        });
        return;
      }

      // Desktop fallback: download PDF so user can drag directly into WhatsApp Web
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
      // Ignore user share sheet cancel
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-ink">
            Zayavka (PDF Sifariş Sənədi)
          </h1>
          <p className="mt-0.5 text-xs text-ink-secondary">
            Reysi və ya sürücünü seçin — məlumatlar avtomatik doldurulur, daxili marja gizli saxlanır
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            className="btn-secondary !text-xs"
          >
            {isUploadingStamp ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Stamp className="h-3.5 w-3.5" />
            )}
            <span>{broker?.stamp_image_url ? 'Möhürü yenilə' : 'Möhür / İmza yüklə'}</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleSharePdf}
            className="btn-accent !text-xs"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>WhatsApp-a paylaş</span>
          </button>

          <button
            type="button"
            disabled={isGenerating}
            onClick={handleDownloadPdf}
            className="btn-primary !text-xs"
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

      {/* Split Workspace: Form Editor (Left) + Live A4 Document Preview (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Form Column */}
        <div className="panel space-y-4 p-5 lg:col-span-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label className="label-field">Mövcud reysdən avtomatik doldur</label>
              <select
                value={selectedTripId}
                onChange={(e) => {
                  setSelectedDriverId('');
                  setSelectedTripId(e.target.value);
                }}
                className="input-field"
              >
                <option value="">— Sərbəst rejim —</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.trip_code} • {t.origin.split(',')[0]} → {t.destination.split(',')[0]} (
                    {t.truck_plate})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-field">Və ya bazadan birbaşa sürücü seç</label>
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

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3.5">
            <div>
              <label className="label-field">Sənəd №</label>
              <input
                type="text"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
                className="input-field font-mono text-xs tabular"
              />
            </div>
            <div>
              <label className="label-field">Tarix</label>
              <input
                type="date"
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="input-field text-xs tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="label-field">Yükləmə ünvanı</label>
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Boşaltma ünvanı</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="label-field">Yük və rejim</label>
              <input
                type="text"
                value={cargoDesc}
                onChange={(e) => setCargoDesc(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Çəki (ton)</label>
              <input
                type="text"
                value={weightTons}
                onChange={(e) => setWeightTons(e.target.value)}
                className="input-field tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border pt-3.5">
            <div>
              <label className="label-field">Sürücü adı</label>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field">Sürücü telefonu</label>
              <input
                type="text"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                className="input-field tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Dartıcı №</label>
              <input
                type="text"
                value={truckPlate}
                onChange={(e) => setTruckPlate(e.target.value.toUpperCase())}
                className="input-field font-mono uppercase"
              />
            </div>
            <div>
              <label className="label-field">Qoşqu №</label>
              <input
                type="text"
                value={trailerPlate}
                onChange={(e) => setTrailerPlate(e.target.value.toUpperCase())}
                className="input-field font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field">Pasport №</label>
              <input
                type="text"
                value={passportNo}
                onChange={(e) => setPassportNo(e.target.value.toUpperCase())}
                className="input-field font-mono uppercase"
              />
            </div>
            <div>
              <label className="label-field">Vəsiqə №</label>
              <input
                type="text"
                value={licenseNo}
                onChange={(e) => setLicenseNo(e.target.value.toUpperCase())}
                className="input-field font-mono uppercase"
              />
            </div>
          </div>

          <div className="border-t border-border pt-3.5">
            <label className="label-field">Daşıma haqqı (Sürücü ilə razılaşdırılan)</label>
            <div className="flex gap-2">
              <input
                type="number"
                value={freightAmount}
                onChange={(e) => setFreightAmount(e.target.value)}
                disabled={!showFreightAmount}
                className="input-field tabular"
              />
              <select
                value={freightCurrency}
                onChange={(e) => setFreightCurrency(e.target.value as CurrencyCode)}
                disabled={!showFreightAmount}
                className="input-field !w-24 shrink-0 font-semibold"
              >
                <option value="USD">USD</option>
                <option value="AZN">AZN</option>
              </select>
            </div>

            <div className="mt-2.5 space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                <input
                  type="checkbox"
                  checked={showFreightAmount}
                  onChange={(e) => setShowFreightAmount(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-brand-navy"
                />
                <span>Daşıma haqqını PDF sənəddə göstər</span>
              </label>

              {broker?.stamp_image_url && (
                <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={includeStamp}
                    onChange={(e) => setIncludeStamp(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-brand-navy"
                  />
                  <span>Möhür və imzanı sənədə əlavə et</span>
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="label-field">Əlavə şərtlər (istəyə bağlı)</label>
            <textarea
              rows={2}
              value={specialTerms}
              onChange={(e) => setSpecialTerms(e.target.value)}
              placeholder="Gömrük terminalı adı, boşaltma saatı və s."
              className="input-field resize-none py-2"
            />
          </div>
        </div>

        {/* Live A4 Preview Column */}
        <div className="lg:col-span-7">
          <div className="rounded-lg border border-slate-300 bg-white p-6 shadow-sm sm:p-8">
            {/* Document Header */}
            <div className="rounded bg-brand-navy px-5 py-4 text-white">
              <h2 className="text-sm font-bold tracking-wide sm:text-base">
                BEYNƏLXALQ YÜKDAŞIMA SİFARİŞİ (ZAYAVKA)
              </h2>
              <div className="mt-1 flex flex-wrap gap-x-4 text-xs text-slate-300 tabular">
                <span>Sənəd №: {docNumber}</span>
                <span>Tarix: {formatBakuDateOnly(docDate)}</span>
              </div>
            </div>

            {/* Two Parties */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded border border-slate-300 bg-slate-50/70 p-3.5 text-xs">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Sifarişçi
                </div>
                <div className="mt-1 text-sm font-bold text-ink">
                  {broker?.company_name || broker?.full_name}
                </div>
                <div className="mt-1 text-ink-secondary">Məsul: {broker?.full_name}</div>
                <div className="mt-0.5 text-ink-secondary tabular">Əlaqə: {broker?.phone}</div>
              </div>

              <div className="rounded border border-slate-300 bg-slate-50/70 p-3.5 text-xs">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Daşıyıcı (Sürücü)
                </div>
                <div className="mt-1 text-sm font-bold text-ink">{driverName || '—'}</div>
                <div className="mt-1 text-ink-secondary tabular">
                  Tel: {driverPhone || '—'} | Pasport: {passportNo || '—'}
                </div>
                <div className="mt-1 font-mono font-semibold text-ink tabular">
                  {truckPlate || '—'} / {trailerPlate || '—'}
                </div>
              </div>
            </div>

            {/* Route & Cargo Table */}
            <div className="mt-5">
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-brand-navy">
                1. Marşrut və Yük Məlumatları
              </div>
              <table className="w-full border-collapse border border-slate-300 text-xs">
                <tbody>
                  <tr className="border-b border-slate-300">
                    <td className="w-2/5 border-r border-slate-300 bg-slate-50 px-3 py-2 font-medium text-ink-secondary">
                      Yükləmə ünvanı
                    </td>
                    <td className="px-3 py-2 font-semibold text-ink">{origin || '—'}</td>
                  </tr>
                  <tr className="border-b border-slate-300">
                    <td className="border-r border-slate-300 bg-slate-50 px-3 py-2 font-medium text-ink-secondary">
                      Boşaltma ünvanı
                    </td>
                    <td className="px-3 py-2 font-semibold text-ink">{destination || '—'}</td>
                  </tr>
                  <tr className="border-b border-slate-300">
                    <td className="border-r border-slate-300 bg-slate-50 px-3 py-2 font-medium text-ink-secondary">
                      Nəqliyyat növü
                    </td>
                    <td className="px-3 py-2 font-medium text-ink">{truckType || '—'}</td>
                  </tr>
                  <tr className="border-b border-slate-300">
                    <td className="border-r border-slate-300 bg-slate-50 px-3 py-2 font-medium text-ink-secondary">
                      Yük və temperatur rejimi
                    </td>
                    <td className="px-3 py-2 font-medium text-ink">{cargoDesc || '—'}</td>
                  </tr>
                  <tr className="border-b border-slate-300">
                    <td className="border-r border-slate-300 bg-slate-50 px-3 py-2 font-medium text-ink-secondary">
                      Çəki
                    </td>
                    <td className="px-3 py-2 font-medium text-ink tabular">
                      {weightTons ? `${weightTons} ton` : '—'}
                    </td>
                  </tr>
                  {showFreightAmount && Number(freightAmount) > 0 && (
                    <tr>
                      <td className="border-r border-slate-300 bg-slate-50 px-3 py-2 font-medium text-ink-secondary">
                        Razılaşdırılmış daşıma haqqı
                      </td>
                      <td className="px-3 py-2 font-bold text-ink tabular">
                        {formatCurrency(Number(freightAmount), freightCurrency)}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Standard Clauses */}
            <div className="mt-5 text-[11px] leading-relaxed text-ink-secondary">
              <div className="mb-1.5 text-xs font-bold uppercase tracking-wider text-brand-navy">
                2. Daşıma Şərtləri
              </div>
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  Daşıyıcı nəqliyyat vasitəsini texniki saz və yükə uyğun rejimdə yükləmə ünvanına təqdim etməlidir.
                </li>
                <li>
                  Marşrut və ya gömrük keçidində gecikmə yarandıqda sürücü dərhal Sifarişçiyə məlumat verməlidir.
                </li>
                <li>
                  Boşaltma tamamlandıqda alıcı tərəfindən möhürlənmiş CMR sənədinin şəkli təqdim edilməlidir.
                </li>
              </ul>

              {specialTerms.trim() && (
                <div className="mt-2.5 rounded border border-slate-200 bg-slate-50 p-2.5 text-ink">
                  <strong>Əlavə qeyd:</strong> {specialTerms}
                </div>
              )}
            </div>

            {/* Signatures & Stamp Preview */}
            <div className="mt-6 grid grid-cols-2 gap-3 pt-2">
              <div className="relative min-h-[120px] rounded border border-slate-300 p-3 text-xs">
                <div className="font-semibold text-brand-navy">Sifarişçi (İmza / Möhür)</div>
                <div className="mt-0.5 text-[11px] text-ink-muted">
                  {broker?.company_name || broker?.full_name}
                </div>

                {includeStamp && broker?.stamp_image_url && (
                  <img
                    src={broker.stamp_image_url}
                    alt="Möhür"
                    className="absolute bottom-2 right-3 max-h-20 max-w-[110px] object-contain opacity-90"
                  />
                )}

                <div className="mt-12 w-32 border-b border-slate-400" />
              </div>

              <div className="min-h-[120px] rounded border border-slate-300 p-3 text-xs">
                <div className="font-semibold text-brand-navy">Daşıyıcı (İmza)</div>
                <div className="mt-0.5 text-[11px] text-ink-muted">{driverName || 'Sürücü'}</div>
                <div className="mt-12 w-32 border-b border-slate-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
