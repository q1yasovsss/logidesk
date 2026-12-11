import type { FastifyReply, FastifyRequest } from 'fastify';
import { AdminService } from '../services/admin.service';
import { sendSuccess } from '../utils/apiResponse';
import {
  brokerIdParamsSchema,
  listBrokersQuerySchema,
  updateBrokerStatusSchema,
} from '../validators/admin.schema';

export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  listBrokers = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listBrokersQuerySchema.parse(request.query);
    const result = await this.adminService.listBrokers(query);
    return sendSuccess(reply, result.items, 200, result.meta);
  };

  updateBrokerStatus = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = brokerIdParamsSchema.parse(request.params);
    const { status } = updateBrokerStatusSchema.parse(request.body);
    const updated = await this.adminService.updateBrokerStatus(id, status, request.user!.id);
    return sendSuccess(reply, updated, 200);
  };
}
