import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import { env } from '../config/env';
import type { AuthController } from '../controllers/auth.controller';

export function registerAuthRoutes(
  app: FastifyInstance,
  controller: AuthController,
  authenticate: preHandlerHookHandler
) {
  const authRateLimit = {
    rateLimit: {
      max: env.AUTH_RATE_LIMIT_MAX,
      timeWindow: '15 minutes',
    },
  };

  app.post('/register', { config: authRateLimit }, controller.register);
  app.post('/login', { config: authRateLimit }, controller.login);
  app.post('/refresh', { config: authRateLimit }, controller.refresh);
  app.post('/logout', controller.logout);
  app.post('/forgot-password', { config: authRateLimit }, controller.forgotPassword);
  app.post('/reset-password', { config: authRateLimit }, controller.resetPassword);
  app.get('/me', { preHandler: [authenticate] }, controller.me);
  app.post('/stamp', { preHandler: [authenticate] }, controller.uploadStamp);
}
