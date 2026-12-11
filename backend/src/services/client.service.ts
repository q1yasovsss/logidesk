import type { Prisma, PrismaClient } from '@prisma/client';
import { AppError } from '../utils/apiResponse';
import type {
  CreateClientInput,
  ListClientsQuery,
  UpdateClientInput,
} from '../validators/client.schema';

const CLIENT_SELECT = {
  id: true,
  display_name: true,
  phone: true,
  notes: true,
  created_at: true,
} as const;

export class ClientService {
  constructor(private readonly db: PrismaClient) {}

  async listClients(brokerId: string, query: ListClientsQuery) {
    const { page, limit, search } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.ClientWhereInput = {
      broker_id: brokerId,
      ...(search
        ? {
            OR: [
              { display_name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search, mode: 'insensitive' } },
              { notes: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await this.db.$transaction([
      this.db.client.findMany({
        where,
        select: CLIENT_SELECT,
        orderBy: { created_at: 'desc' },
        skip,
        take: limit,
      }),
      this.db.client.count({ where }),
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

  async getClientById(brokerId: string, clientId: string) {
    const client = await this.db.client.findFirst({
      where: { id: clientId, broker_id: brokerId },
      select: CLIENT_SELECT,
    });

    if (!client) {
      throw new AppError(404, 'NOT_FOUND', 'Yük yiyəsi tapılmadı.');
    }

    return client;
  }

  async createClient(brokerId: string, input: CreateClientInput) {
    return this.db.client.create({
      data: {
        broker_id: brokerId,
        display_name: input.display_name,
        phone: input.phone ?? null,
        notes: input.notes ?? null,
      },
      select: CLIENT_SELECT,
    });
  }

  async updateClient(brokerId: string, clientId: string, input: UpdateClientInput) {
    return this.db.$transaction(async (tx) => {
      const existing = await tx.client.findFirst({
        where: { id: clientId, broker_id: brokerId },
        select: { id: true },
      });

      if (!existing) {
        throw new AppError(404, 'NOT_FOUND', 'Yük yiyəsi tapılmadı.');
      }

      return tx.client.update({
        where: { id: existing.id },
        data: {
          ...(input.display_name !== undefined ? { display_name: input.display_name } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.notes !== undefined ? { notes: input.notes } : {}),
        },
        select: CLIENT_SELECT,
      });
    });
  }

  async deleteClient(brokerId: string, clientId: string) {
    const result = await this.db.client.deleteMany({
      where: { id: clientId, broker_id: brokerId },
    });

    if (result.count === 0) {
      throw new AppError(404, 'NOT_FOUND', 'Yük yiyəsi tapılmadı.');
    }

    return { deleted: true };
  }
}
