/**
 * Normalizes Azerbaijan & international phone numbers to E.164 format (+994XXXXXXXXX).
 */
export function normalizePhone(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  if (trimmed.startsWith('+')) {
    return `+${digits}`;
  }
  if (digits.startsWith('994')) {
    return `+${digits}`;
  }
  if (digits.startsWith('0') && digits.length === 10) {
    return `+994${digits.slice(1)}`;
  }
  if (digits.length === 9) {
    return `+994${digits}`;
  }

  return `+${digits}`;
}

export function isValidPhone(normalized: string): boolean {
  return /^\+\d{10,15}$/.test(normalized);
}
