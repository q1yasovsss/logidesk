import type { FastifyReply, FastifyRequest } from 'fastify';
import { FinanceService } from '../services/finance.service';
import { sendSuccess } from '../utils/apiResponse';
import {
  createPaymentSchema,
  financeSummaryQuerySchema,
  listPaymentsQuerySchema,
  paymentIdParamsSchema,
} from '../validators/finance.schema';

export class FinanceController {
  constructor(private readonly financeService: FinanceService) {}

  listPayments = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listPaymentsQuerySchema.parse(request.query);
    const result = await this.financeService.listPayments(request.user!.id, query);
    return sendSuccess(reply, result.items, 200, result.meta);
  };

  createPayment = async (request: FastifyRequest, reply: FastifyReply) => {
    const input = createPaymentSchema.parse(request.body);
    const created = await this.financeService.createPayment(request.user!.id, input);
    return sendSuccess(reply, created, 201);
  };

  deletePayment = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = paymentIdParamsSchema.parse(request.params);
    const result = await this.financeService.deletePayment(request.user!.id, id);
    return sendSuccess(reply, result, 200);
  };

  getSummary = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = financeSummaryQuerySchema.parse(request.query);
    const summary = await this.financeService.getFinanceSummary(request.user!.id, query);
    return sendSuccess(reply, summary, 200);
  };
}
