import type { FastifyReply, FastifyRequest } from 'fastify';
import { TripService } from '../services/trip.service';
import { sendSuccess } from '../utils/apiResponse';
import { DOCUMENT_MIME_TYPES, readSingleMultipartFile } from '../utils/multipart';
import {
  createTripSchema,
  listTripsQuerySchema,
  tripIdParamsSchema,
  updateTripStatusSchema,
} from '../validators/trip.schema';

export class TripController {
  constructor(private readonly tripService: TripService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listTripsQuerySchema.parse(request.query);
    const result = await this.tripService.listTrips(request.user!.id, query);
    return sendSuccess(reply, result.items, 200, result.meta);
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const input = createTripSchema.parse(request.body);
    const created = await this.tripService.createTrip(request.user!.id, input);
    return sendSuccess(reply, created, 201);
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = tripIdParamsSchema.parse(request.params);
    const detail = await this.tripService.getTripById(request.user!.id, id);
    return sendSuccess(reply, detail, 200);
  };

  updateStatus = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = tripIdParamsSchema.parse(request.params);
    const input = updateTripStatusSchema.parse(request.body);
    const updated = await this.tripService.updateTripStatus(request.user!.id, id, input);
    return sendSuccess(reply, updated, 200);
  };

  uploadCmr = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = tripIdParamsSchema.parse(request.params);
    const file = await readSingleMultipartFile(request, {
      fieldName: 'file',
      allowedMimeTypes: DOCUMENT_MIME_TYPES,
      maxBytes: 15 * 1024 * 1024,
      missingMessage: 'CMR şəkli və ya PDF faylı seçilməyib.',
    });
    const result = await this.tripService.uploadCmr(request.user!.id, id, file);
    return sendSuccess(reply, result, 200);
  };

  getZayavkaData = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = tripIdParamsSchema.parse(request.params);
    const data = await this.tripService.getZayavkaData(request.user!.id, id);
    return sendSuccess(reply, data, 200);
  };

  requestLocation = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = tripIdParamsSchema.parse(request.params);
    const result = await this.tripService.requestLocation(request.user!.id, id);
    return sendSuccess(reply, result, 200);
  };

  listLocations = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = tripIdParamsSchema.parse(request.params);
    const items = await this.tripService.listLocations(request.user!.id, id);
    return sendSuccess(reply, items, 200);
  };
}
