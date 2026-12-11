import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { AdminController } from '../controllers/admin.controller';
import { requireAdmin } from '../middlewares/role.middleware';

export function registerAdminRoutes(
  app: FastifyInstance,
  controller: AdminController,
  authenticate: preHandlerHookHandler
) {
  app.addHook('preHandler', authenticate);
  app.addHook('preHandler', requireAdmin);

  app.get('/brokers', controller.listBrokers);
  app.patch('/brokers/:id/status', controller.updateBrokerStatus);
}
