import type { PrismaClient } from '@prisma/client';
import { AppError } from '../utils/apiResponse';
import type { SubmitLocationInput } from '../validators/location.schema';
import { reverseGeocode } from './geocoding.service';

const FALLBACK_LABELS: Record<'CUSTOMS' | 'IN_TRANSIT' | 'UNLOADING' | 'PROBLEM', string> = {
  CUSTOMS: 'Gömrükdəyəm',
  IN_TRANSIT: 'Yoldayam',
  UNLOADING: 'Boşaltmadayam',
  PROBLEM: 'Problem / Gecikmə var',
};

export class LocationService {
  constructor(private readonly db: PrismaClient) {}

  private async getValidTokenRecord(token: string) {
    const record = await this.db.locationToken.findUnique({
      where: { token },
      include: {
        trip: {
          select: {
            id: true,
            trip_code: true,
            origin: true,
            destination: true,
            status: true,
            driver: {
              select: {
                full_name: true,
              },
            },
            broker: {
              select: {
                full_name: true,
                company_name: true,
              },
            },
          },
        },
      },
    });

    if (!record || record.expires_at <= new Date()) {
      throw new AppError(
        410,
        'LOCATION_TOKEN_EXPIRED',
        'Bu keçidin 48 saatlıq istifadə müddəti başa çatıb.'
      );
    }

    return record;
  }

  async getPublicLocationInfo(token: string) {
    const record = await this.getValidTokenRecord(token);
    const originShort = record.trip.origin.split(',')[0].trim();
    const destShort = record.trip.destination.split(',')[0].trim();
    const firstName =
      record.trip.driver.full_name.trim().split(/\s+/)[0] || record.trip.driver.full_name;

    // Privacy Rule (§6.1): Never return client name, client phone, or prices
    return {
      trip_code: record.trip.trip_code,
      route_label: `${originShort} – ${destShort}`,
      driver_first_name: firstName,
      broker_name: record.trip.broker.company_name || record.trip.broker.full_name,
    };
  }

  async submitPublicLocation(token: string, input: SubmitLocationInput) {
    const record = await this.getValidTokenRecord(token);

    let savedLabel: string;
    let latitude: number | null = null;
    let longitude: number | null = null;
    let fallbackStatus: string | null = null;
    let isProblem = false;
    let note: string | null = null;
    let nextTripStatus: 'CUSTOMS' | 'IN_TRANSIT' | 'UNLOADING' | null = null;

    if (input.source === 'GPS') {
      latitude = input.latitude;
      longitude = input.longitude;
      savedLabel = await reverseGeocode(input.latitude, input.longitude);
    } else {
      fallbackStatus = input.fallback_status;
      savedLabel = FALLBACK_LABELS[input.fallback_status];
      isProblem = Boolean(input.is_problem || input.fallback_status === 'PROBLEM');
      note = input.note ?? null;

      if (
        (input.fallback_status === 'CUSTOMS' ||
          input.fallback_status === 'IN_TRANSIT' ||
          input.fallback_status === 'UNLOADING') &&
        record.trip.status !== 'DELIVERED' &&
        record.trip.status !== 'CANCELLED'
      ) {
        nextTripStatus = input.fallback_status;
      }
    }

    const createdLocation = await this.db.$transaction(async (tx) => {
      const location = await tx.tripLocation.create({
        data: {
          trip_id: record.trip.id,
          source: input.source,
          latitude,
          longitude,
          location_label: savedLabel,
          fallback_status: fallbackStatus,
          is_problem: isProblem,
          note,
        },
      });

      if (nextTripStatus) {
        await tx.trip.update({
          where: { id: record.trip.id },
          data: { status: nextTripStatus },
        });
      }

      await tx.locationToken.update({
        where: { id: record.id },
        data: { is_used: true },
      });

      return location;
    });

    return {
      saved_label: createdLocation.location_label,
      timestamp: createdLocation.created_at,
      message: 'Təşəkkür edirik! Məlumat maklerə ötürüldü.',
    };
  }
}
