import type { FastifyReply, FastifyRequest } from 'fastify';
import { ClientService } from '../services/client.service';
import { sendSuccess } from '../utils/apiResponse';
import {
  clientIdParamsSchema,
  createClientSchema,
  listClientsQuerySchema,
  updateClientSchema,
} from '../validators/client.schema';

export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listClientsQuerySchema.parse(request.query);
    const result = await this.clientService.listClients(request.user!.id, query);
    return sendSuccess(reply, result.items, 200, result.meta);
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = clientIdParamsSchema.parse(request.params);
    const client = await this.clientService.getClientById(request.user!.id, id);
    return sendSuccess(reply, client, 200);
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const input = createClientSchema.parse(request.body);
    const created = await this.clientService.createClient(request.user!.id, input);
    return sendSuccess(reply, created, 201);
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = clientIdParamsSchema.parse(request.params);
    const input = updateClientSchema.parse(request.body);
    const updated = await this.clientService.updateClient(request.user!.id, id, input);
    return sendSuccess(reply, updated, 200);
  };

  remove = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = clientIdParamsSchema.parse(request.params);
    const result = await this.clientService.deleteClient(request.user!.id, id);
    return sendSuccess(reply, result, 200);
  };
}
