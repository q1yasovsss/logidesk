import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { DriverController } from '../controllers/driver.controller';

export function registerDriverRoutes(
  app: FastifyInstance,
  controller: DriverController,
  authenticate: preHandlerHookHandler
) {
  app.addHook('preHandler', authenticate);

  app.get('/', controller.list);
  app.get('/:id', controller.getById);
  app.post('/', controller.create);
  app.patch('/:id', controller.update);
  app.delete('/:id', controller.remove);

  app.get('/:id/documents', controller.listDocuments);
  app.post('/:id/documents', controller.uploadDocuments);
  app.delete('/:id/documents/:docId', controller.deleteDocument);
}
