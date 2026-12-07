import type { CurrencyCode, CmrStatus, DriverType, TripStatus } from '../types/api';

/**
 * Normalizes Azerbaijani phone input into E.164 (+994XXXXXXXXX).
 */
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

/**
 * Formats an input phone string dynamically with +994 mask: +994 50 123 45 67
 */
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

/**
 * Checks whether normalized phone matches +994XXXXXXXXX (9 digits after +994).
 */
export function isValidAzPhone(raw: string): boolean {
  const normalized = normalizeAzPhone(raw);
  return /^\+994\d{9}$/.test(normalized);
}

/**
 * Formats dual-currency amounts cleanly ($ 18,400 or 8,500 ₼).
 */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const formatted = new Intl.NumberFormat('az-AZ', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

  return currency === 'USD' ? `$${formatted}` : `${formatted} ₼`;
}

/**
 * Converts UTC ISO-8601 date string into local Baku time (UTC+4, Asia/Baku).
 */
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

/**
 * Clear, jargon-free Azerbaijani UI labels (Açıq Dil Standartı — Section 2.2)
 */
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
