import type { Prisma } from '@prisma/client';
import { formatDateOnly } from './date';

export interface SerializedTripLocation {
  id: string;
  source: 'GPS' | 'FALLBACK_BUTTON' | 'MANUAL_BROKER';
  latitude: number | null;
  longitude: number | null;
  location_label: string;
  fallback_status: string | null;
  is_problem: boolean;
  note: string | null;
  created_at: Date;
}

export function serializeTripLocation(loc: {
  id: string;
  source: 'GPS' | 'FALLBACK_BUTTON' | 'MANUAL_BROKER';
  latitude: Prisma.Decimal | number | null;
  longitude: Prisma.Decimal | number | null;
  location_label: string;
  fallback_status: string | null;
  is_problem: boolean;
  note: string | null;
  created_at: Date;
}): SerializedTripLocation {
  return {
    id: loc.id,
    source: loc.source,
    latitude: loc.latitude !== null ? Number(loc.latitude) : null,
    longitude: loc.longitude !== null ? Number(loc.longitude) : null,
    location_label: loc.location_label,
    fallback_status: loc.fallback_status ?? null,
    is_problem: loc.is_problem,
    note: loc.note ?? null,
    created_at: loc.created_at,
  };
}

export function serializePayment(
  payment: {
    id: string;
    trip_id: string;
    direction: 'INCOMING_CLIENT' | 'OUTGOING_DRIVER';
    amount: Prisma.Decimal | number;
    currency: 'USD' | 'AZN';
    method: 'CASH' | 'TRANSFER';
    is_advance: boolean;
    paid_at: Date | string;
    note: string | null;
    created_at: Date;
  },
  tripMeta?: {
    trip_code: string;
    origin: string;
    destination: string;
    client_name: string;
    driver_name: string;
  }
) {
  const originShort = tripMeta?.origin.split(',')[0].trim() || '';
  const destShort = tripMeta?.destination.split(',')[0].trim() || '';

  return {
    id: payment.id,
    trip_id: payment.trip_id,
    ...(tripMeta
      ? {
          trip_code: tripMeta.trip_code,
          trip_route: `${originShort} → ${destShort}`,
          counterparty_name:
            payment.direction === 'INCOMING_CLIENT'
              ? tripMeta.client_name
              : tripMeta.driver_name,
        }
      : {}),
    direction: payment.direction,
    amount: Number(payment.amount),
    currency: payment.currency,
    method: payment.method,
    is_advance: payment.is_advance,
    paid_at: formatDateOnly(payment.paid_at),
    note: payment.note ?? null,
    created_at: payment.created_at,
  };
}
