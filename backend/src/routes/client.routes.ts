import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { ClientController } from '../controllers/client.controller';

export function registerClientRoutes(
  app: FastifyInstance,
  controller: ClientController,
  authenticate: preHandlerHookHandler
) {
  app.addHook('preHandler', authenticate);

  app.get('/', controller.list);
  app.get('/:id', controller.getById);
  app.post('/', controller.create);
  app.patch('/:id', controller.update);
  app.delete('/:id', controller.remove);
}
