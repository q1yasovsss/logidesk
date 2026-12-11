import type { Prisma, PrismaClient, account_status } from '@prisma/client';
import { AppError } from '../utils/apiResponse';
import type { ListBrokersQuery } from '../validators/admin.schema';
import { BROKER_PUBLIC_SELECT } from './auth.service';
import { WhatsAppService } from './whatsapp.service';

export class AdminService {
  private readonly whatsappService: WhatsAppService;

  constructor(
    private readonly db: PrismaClient,
    whatsappService?: WhatsAppService
  ) {
    this.whatsappService = whatsappService ?? new WhatsAppService();
  }

  async listBrokers(query: ListBrokersQuery) {
    const { page, limit, status, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.BrokerWhereInput = {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              { full_name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { company_name: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.db.$transaction([
      this.db.broker.findMany({
        where,
        select: BROKER_PUBLIC_SELECT,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.db.broker.count({ where }),
    ]);

    return {
      items,
      meta: {
        page,
        limit,
        total,
      },
    };
  }

  async updateBrokerStatus(
    targetBrokerId: string,
    status: account_status,
    actingAdminId: string
  ) {
    if (targetBrokerId === actingAdminId && status !== 'ACTIVE') {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        'Öz admin hesabınızın statusunu dayandıra bilməzsiniz.'
      );
    }

    const existing = await this.db.broker.findUnique({
      where: { id: targetBrokerId },
      select: { id: true, status: true, approved_at: true },
    });

    if (!existing) {
      throw new AppError(404, 'NOT_FOUND', 'Makler hesabı tapılmadı.');
    }

    const now = new Date();

    const updated = await this.db.$transaction(async (tx) => {
      const result = await tx.broker.update({
        where: { id: targetBrokerId },
        data: {
          status,
          approved_at:
            status === 'ACTIVE' ? (existing.approved_at ?? now) : existing.approved_at,
        },
        select: BROKER_PUBLIC_SELECT,
      });

      if (status === 'SUSPENDED') {
        await tx.refreshToken.updateMany({
          where: { broker_id: targetBrokerId, revoked_at: null },
          data: { revoked_at: now },
        });
      }

      return result;
    });

    if (status === 'ACTIVE' && existing.status !== 'ACTIVE') {
      void this.whatsappService
        .sendAccountApproved(updated.phone, updated.full_name)
        .catch(() => undefined);
    }

    return updated;
  }
}
