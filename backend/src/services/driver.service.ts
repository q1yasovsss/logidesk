import type { Prisma, PrismaClient } from '@prisma/client';
import { AppError } from '../utils/apiResponse';
import type {
  CreateDriverInput,
  ListDriversQuery,
  UpdateDriverInput,
} from '../validators/driver.schema';

const DRIVER_SELECT = {
  id: true,
  full_name: true,
  phone: true,
  driver_type: true,
  truck_plate: true,
  trailer_plate: true,
  truck_type: true,
  passport_no: true,
  license_no: true,
  notes: true,
  created_at: true,
  _count: {
    select: {
      documents: true,
    },
  },
} as const;

type DriverWithDocCount = Prisma.DriverGetPayload<{ select: typeof DRIVER_SELECT }>;

function serializeDriver(driver: DriverWithDocCount) {
  const { _count, ...rest } = driver;
  return {
    ...rest,
    docs_count: _count.documents,
  };
}

export class DriverService {
  constructor(private readonly db: PrismaClient) {}

  async listDrivers(brokerId: string, query: ListDriversQuery) {
    const { page, limit, type, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.DriverWhereInput = {
      broker_id: brokerId,
      ...(type ? { driver_type: type } : {}),
      ...(search
        ? {
            OR: [
              { full_name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { truck_plate: { contains: search, mode: 'insensitive' } },
              { trailer_plate: { contains: search, mode: 'insensitive' } },
              { truck_type: { contains: search, mode: 'insensitive' } },
              { passport_no: { contains: search, mode: 'insensitive' } },
              { license_no: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.db.$transaction([
      this.db.driver.findMany({
        where,
        select: DRIVER_SELECT,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.db.driver.count({ where }),
    ]);

    return {
      items: items.map(serializeDriver),
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async getDriverById(brokerId: string, driverId: string) {
    const driver = await this.db.driver.findFirst({
      where: { id: driverId, broker_id: brokerId },
      select: DRIVER_SELECT,
    });

    if (!driver) {
      throw new AppError(404, 'NOT_FOUND', 'Sürücü tapılmadı.');
    }

    return serializeDriver(driver);
  }

  async createDriver(brokerId: string, input: CreateDriverInput) {
    const created = await this.db.driver.create({
      data: {
        broker_id: brokerId,
        full_name: input.full_name,
        phone: input.phone,
        driver_type: input.driver_type,
        truck_plate: input.truck_plate,
        trailer_plate: input.trailer_plate,
        truck_type: input.truck_type,
        passport_no: input.passport_no ?? null,
        license_no: input.license_no ?? null,
        notes: input.notes ?? null,
      },
      select: DRIVER_SELECT,
    });

    return serializeDriver(created);
  }

  async updateDriver(brokerId: string, driverId: string, input: UpdateDriverInput) {
    const updated = await this.db.$transaction(async (tx) => {
      const existing = await tx.driver.findFirst({
        where: { id: driverId, broker_id: brokerId },
        select: { id: true },
      });

      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Sürücü tapılmadı.');
      }

      return tx.driver.update({
        where: { id: existing.id },
        data: {
          ...(input.full_name !== undefined ? { full_name: input.full_name } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.driver_type !== undefined ? { driver_type: input.driver_type } : {}),
          ...(input.truck_plate !== undefined ? { truck_plate: input.truck_plate } : {}),
          ...(input.trailer_plate !== undefined ? { trailer_plate: input.trailer_plate } : {}),
          ...(input.truck_type !== undefined ? { truck_type: input.truck_type } : {}),
          ...(input.passport_no !== undefined ? { passport_no: input.passport_no } : {}),
          ...(input.license_no !== undefined ? { license_no: input.license_no } : {}),
          ...(input.notes !== undefined ? { notes: input.notes } : {}),
        },
        select: DRIVER_SELECT,
      });
    });

    return serializeDriver(updated);
  }

  async deleteDriver(brokerId: string, driverId: string) {
    const result = await this.db.driver.deleteMany({
      where: { id: driverId, broker_id: brokerId },
    });

    if (result.count === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Sürücü tapılmadı.');
    }

    return { deleted: true };
  }
}
