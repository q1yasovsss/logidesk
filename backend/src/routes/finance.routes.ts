import type { FastifyInstance, preHandlerHookHandler } from 'fastify';
import type { FinanceController } from '../controllers/finance.controller';

export function registerPaymentRoutes(
  app: FastifyInstance,
  controller: FinanceController,
  authenticate: preHandlerHookHandler
) {
  app.addHook('preHandler', authenticate);

  app.get('/', controller.listPayments);
  app.post('/', controller.createPayment);
  app.delete('/:id', controller.deletePayment);
}

export function registerFinanceRoutes(
  app: FastifyInstance,
  controller: FinanceController,
  authenticate: preHandlerHookHandler
) {
  app.addHook('preHandler', authenticate);

  app.get('/summary', controller.getSummary);
}
