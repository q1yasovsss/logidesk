const BAKU_TIMEZONE = 'Asia/Baku';

/**
 * Formats a Date or YYYY-MM-DD / ISO string as a calendar date YYYY-MM-DD in UTC.
 */
export function formatDateOnly(val: Date | string): string {
  if (val instanceof Date) {
    return val.toISOString().slice(0, 10);
  }
  const trimmed = val.trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }
  return new Date(trimmed).toISOString().slice(0, 10);
}

/**
 * Parses a YYYY-MM-DD calendar date string into a UTC midnight Date object for Prisma @db.Date columns.
 */
export function parseDateOnlyToUtc(dateStr: string): Date {
  const clean = dateStr.trim().slice(0, 10);
  return new Date(`${clean}T00:00:00.000Z`);
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Baku timezone.
 */
export function getBakuTodayIso(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BAKU_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

/**
 * Returns the current date string, hour (0-23), and minute (0-59) in Asia/Baku timezone.
 */
export function getBakuClock(now = new Date()): { dateIso: string; hour: number; minute: number } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BAKU_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '1970';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  const rawHour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const hour = rawHour === 24 ? 0 : rawHour;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  return {
    dateIso: `${year}-${month}-${day}`,
    hour,
    minute,
  };
}

/**
 * Rounds currency totals to 2 decimal places without floating-point artifacts.
 */
export function roundMoney(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}
