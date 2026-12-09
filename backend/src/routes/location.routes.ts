import type { FastifyInstance } from 'fastify';
import type { LocationController } from '../controllers/location.controller';

export function registerLocationRoutes(app: FastifyInstance, controller: LocationController) {
  app.get('/:token', controller.getInfo);
  app.post('/:token', controller.submit);
}
