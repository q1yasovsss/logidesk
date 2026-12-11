import type { FastifyReply, FastifyRequest } from 'fastify';
import { LocationService } from '../services/location.service';
import { sendSuccess } from '../utils/apiResponse';
import { submitLocationSchema, tokenParamsSchema } from '../validators/location.schema';

export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  getInfo = async (request: FastifyRequest, reply: FastifyReply) => {
    const { token } = tokenParamsSchema.parse(request.params);
    const info = await this.locationService.getPublicLocationInfo(token);
    return sendSuccess(reply, info, 200);
  };

  submit = async (request: FastifyRequest, reply: FastifyReply) => {
    const { token } = tokenParamsSchema.parse(request.params);
    const input = submitLocationSchema.parse(request.body);
    const result = await this.locationService.submitPublicLocation(token, input);
    return sendSuccess(reply, result, 200);
  };
}
