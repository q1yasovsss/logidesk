import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { TripController } from '../controllers/trip.controller';

export function registerTripRoutes(
  app: FastifyInstance,
  controller: TripController,
  authenticate: preHandlerHookHandler
) {
  app.addHook('preHandler', authenticate);

  app.get('/', controller.list);
  app.post('/', controller.create);
  app.get('/:id', controller.getById);
  app.patch('/:id/status', controller.updateStatus);
  app.post('/:id/cmr', controller.uploadCmr);
  app.get('/:id/zayavka-data', controller.getZayavkaData);
  app.post('/:id/request-location', controller.requestLocation);
  app.get('/:id/locations', controller.listLocations);
}
