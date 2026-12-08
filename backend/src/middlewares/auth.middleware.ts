import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import type { PrismaClient, account_status, broker_role } from '@prisma/client';
import { AppError } from '../utils/apiResponse';
import { verifyAccessToken } from '../utils/jwt';

export interface AuthenticatedBroker {
  id: string;
  full_name: string;
  company_name: string | null;
  phone: string;
  role: broker_role;
  status: account_status;
  approved_at: Date | null;
  stamp_image_url: string | null;
  created_at: Date;
}

declare module 'fastify' {
  interface FastifyRequest {
    user?: AuthenticatedBroker;
  }
}

export function createAuthMiddleware(db: PrismaClient): preHandlerHookHandler {
  return async function authenticate(request: FastifyRequest): Promise<void> {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'TOKEN_EXPIRED', 'Giriş sessiyası tapılmadı.');
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      throw new AppError(401, 'TOKEN_EXPIRED', 'Access token boşdur.');
    }

    const payload = verifyAccessToken(token);

    const broker = await db.broker.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        full_name: true,
        company_name: true,
        phone: true,
        role: true,
        status: true,
        approved_at: true,
        stamp_image_url: true,
        created_at: true,
      },
    });

    if (!broker) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Hesab tapılmadı.');
    }

    if (broker.status === 'PENDING_APPROVAL') {
      throw new AppError(
        403,
        'ACCOUNT_PENDING_APPROVAL',
        'Hesabınız hələ admin tərəfindən təsdiqlənməyib.'
      );
    }

    if (broker.status === 'SUSPENDED') {
      throw new AppError(
        403,
        'ACCOUNT_SUSPENDED',
        'Hesabınız dayandırılıb. Zəhmət olmasa sistem rəhbəri ilə əlaqə saxlayın.'
      );
    }

    request.user = broker;
  };
}
