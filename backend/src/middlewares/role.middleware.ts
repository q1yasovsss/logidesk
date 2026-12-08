import type { FastifyRequest } from 'fastify';
import { AppError } from '../utils/apiResponse';

export async function requireAdmin(request: FastifyRequest): Promise<void> {
  if (!request.user || request.user.role !== 'ADMIN') {
    throw new AppError(
      403,
      'FORBIDDEN',
      'Bu əməliyyat üçün yalnız ADMIN icazəsi tələb olunur.'
    );
  }
}
