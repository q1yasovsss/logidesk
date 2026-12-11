import type { FastifyInstance } from 'fastify';
import type { PrismaClient } from '@prisma/client';
import { sendSuccess } from '../utils/apiResponse';

export function registerHealthRoutes(app: FastifyInstance, db: PrismaClient) {
  app.get('/health', { config: { rateLimit: false } }, async (_request, reply) => {
    try {
      await db.$queryRaw`SELECT 1`;
      return sendSuccess(reply, {
        status: 'ok',
        service: 'logidesk-backend',
        db: 'connected',
        uptime_sec: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      app.log.error({ err }, 'Healthcheck database query failed');
      return reply.code(503).send({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Verilənlər bazası bağlantısı hazır deyil.',
        },
      });
    }
  });

  app.get('/health/live', { config: { rateLimit: false } }, async (_request, reply) => {
    return sendSuccess(reply, {
      status: 'alive',
      service: 'logidesk-backend',
      timestamp: new Date().toISOString(),
    });
  });
}
