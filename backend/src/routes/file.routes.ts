import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { StorageService } from '../services/storage.service';
import { AppError } from '../utils/apiResponse';
import { verifyFileUrlParams } from '../utils/crypto';

const fileQuerySchema = z.object({
  key: z.string().trim().min(1).max(512),
  exp: z.coerce.number().int().positive(),
  sig: z.string().trim().min(16).max(128),
});

export function registerFileRoutes(app: FastifyInstance, storageService: StorageService) {
  app.get('/', { config: { rateLimit: false } }, async (request, reply) => {
    const parsed = fileQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      throw new AppError(403, 'FORBIDDEN', 'Fayl linki etibarsızdır.');
    }

    const { key, exp, sig } = parsed.data;
    const nowUnix = Math.floor(Date.now() / 1000);
    if (exp < nowUnix || !verifyFileUrlParams(key, exp, sig)) {
      throw new AppError(403, 'FORBIDDEN', 'Fayl linkinin müddəti bitib və ya imzası yanlışdır.');
    }

    const file = await storageService.readStoredFile(key);
    if (!file) {
      throw new AppError(404, 'NOT_FOUND', 'Fayl tapılmadı.');
    }

    return reply
      .header('Content-Type', file.mime_type)
      .header('Cache-Control', 'private, max-age=300')
      .header('Cross-Origin-Resource-Policy', 'same-site')
      .header('Content-Disposition', 'inline')
      .send(Buffer.from(file.data));
  });
}
