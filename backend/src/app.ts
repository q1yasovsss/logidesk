import Fastify, { type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import type { PrismaClient } from '@prisma/client';
import { env } from './config/env';
import { prisma as defaultPrisma } from './config/prisma';
import { AdminController } from './controllers/admin.controller';
import { AuthController } from './controllers/auth.controller';
import { ClientController } from './controllers/client.controller';
import { DriverController } from './controllers/driver.controller';
import { createAuthMiddleware } from './middlewares/auth.middleware';
import { notFoundHandler, registerErrorHandlers } from './middlewares/errorHandler';
import { registerAdminRoutes } from './routes/admin.routes';
import { registerAuthRoutes } from './routes/auth.routes';
import { registerClientRoutes } from './routes/client.routes';
import { registerDriverRoutes } from './routes/driver.routes';
import { registerHealthRoutes } from './routes/health.routes';
import { AdminService } from './services/admin.service';
import { AuthService } from './services/auth.service';
import { ClientService } from './services/client.service';
import { DriverService } from './services/driver.service';

export interface BuildAppOptions {
  prisma?: PrismaClient;
  logger?: boolean;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<FastifyInstance> {
  const db = options.prisma ?? defaultPrisma;
  const shouldLog = options.logger ?? env.NODE_ENV !== 'test';

  const app = Fastify({
    trustProxy: true,
    logger: shouldLog
      ? {
          level: env.NODE_ENV === 'production' ? 'info' : 'debug',
          redact: ['req.headers.authorization', 'req.headers.cookie'],
        }
      : false,
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(cors, {
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.register(cookie);

  await app.register(rateLimit, {
    global: true,
    max: env.RATE_LIMIT_MAX,
    timeWindow: '1 minute',
    keyGenerator: (request) => request.ip,
    errorResponseBuilder: () => ({
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Çox sayda sorğu göndərildi. Zəhmət olmasa bir az sonra yenidən cəhd edin.',
      },
    }),
  });

  app.setErrorHandler(registerErrorHandlers);
  app.setNotFoundHandler(notFoundHandler);

  const authenticate = createAuthMiddleware(db);

  const authController = new AuthController(new AuthService(db));
  const adminController = new AdminController(new AdminService(db));
  const driverController = new DriverController(new DriverService(db));
  const clientController = new ClientController(new ClientService(db));

  registerHealthRoutes(app, db);

  await app.register(
    async (api) => {
      await api.register(
        async (scoped) => registerAuthRoutes(scoped, authController, authenticate),
        { prefix: '/auth' }
      );
      await api.register(
        async (scoped) => registerAdminRoutes(scoped, adminController, authenticate),
        { prefix: '/admin' }
      );
      await api.register(
        async (scoped) => registerDriverRoutes(scoped, driverController, authenticate),
        { prefix: '/drivers' }
      );
      await api.register(
        async (scoped) => registerClientRoutes(scoped, clientController, authenticate),
        { prefix: '/clients' }
      );
    },
    { prefix: '/api/v1' }
  );

  return app;
}
