import type {
  CmrStatus,
  CurrencyCode,
  DriverType,
  FallbackStatus,
  PaymentDirection,
  PaymentMethod,
  TrackSchedule,
  TripStatus,
} from '../types/api';

export function normalizeAzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('994')) {
    return `+${digits.slice(0, 12)}`;
  }
  if (digits.startsWith('0')) {
    return `+994${digits.slice(1, 10)}`;
  }
  return `+994${digits.slice(0, 9)}`;
}

export function formatAzPhoneInput(raw: string): string {
  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('994')) {
    digits = digits.slice(3);
  } else if (digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 9);

  if (digits.length === 0) return '+994 ';
  if (digits.length <= 2) return `+994 ${digits}`;
  if (digits.length <= 5) return `+994 ${digits.slice(0, 2)} ${digits.slice(2)}`;
  if (digits.length <= 7) {
    return `+994 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`;
  }
  return `+994 ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
}

export function isValidAzPhone(raw: string): boolean {
  const normalized = normalizeAzPhone(raw);
  return /^\+994\d{9}$/.test(normalized);
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const formatted = new Intl.NumberFormat('az-AZ', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

  return currency === 'USD' ? `$${formatted}` : `${formatted} ₼`;
}

export function formatBakuDateTime(isoString?: string | null): string {
  if (!isoString) return '—';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('az-AZ', {
      timeZone: 'Asia/Baku',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function formatBakuDateOnly(dateStr?: string | null): string {
  if (!dateStr) return '—';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-');
    return `${d}.${m}.${y}`;
  }
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('az-AZ', {
      timeZone: 'Asia/Baku',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(date);
  } catch {
    return dateStr;
  }
}

export function formatBakuTimeOnly(isoString?: string | null): string {
  if (!isoString) return '—';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('az-AZ', {
      timeZone: 'Asia/Baku',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysFromNowIsoDate(days: number): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DRIVER_TYPE_LABELS: Record<DriverType, string> = {
  OWN: 'Şəxsi sürücü',
  EXTERNAL: 'Kənar sürücü',
};

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  LOADING: 'Yükləmədədir',
  CUSTOMS: 'Gömrükdədir',
  IN_TRANSIT: 'Yoldadır',
  UNLOADING: 'Boşaltmadadır',
  DELIVERED: 'Təhvil verildi',
  CANCELLED: 'Ləğv edildi',
};

export const CMR_STATUS_LABELS: Record<CmrStatus, string> = {
  PENDING: 'Sürücüdən möhürlü təhvil sənədi (CMR) gözlənilir',
  RECEIVED: 'Təhvil sənədi (CMR) alındı',
};

export const CMR_SHORT_LABELS: Record<CmrStatus, string> = {
  PENDING: 'CMR gözlənilir',
  RECEIVED: 'CMR alındı',
};

export const TRACK_SCHEDULE_LABELS: Record<TrackSchedule, string> = {
  NONE: 'Göndərilmir',
  ONCE_DAILY: 'Gündə 1 dəfə (10:00)',
  TWICE_DAILY: 'Gündə 2 dəfə (10:00 və 18:00)',
};

export const FALLBACK_STATUS_LABELS: Record<FallbackStatus, string> = {
  CUSTOMS: 'Gömrükdəyəm',
  IN_TRANSIT: 'Yoldayam',
  UNLOADING: 'Boşaltmadayam',
  PROBLEM: 'Problem / Gecikmə var',
};

export const PAYMENT_DIRECTION_LABELS: Record<PaymentDirection, string> = {
  INCOMING_CLIENT: 'Müştəridən mədaxil',
  OUTGOING_DRIVER: 'Sürücüyə məxaric',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Nağd',
  TRANSFER: 'Bank köçürməsi',
};
