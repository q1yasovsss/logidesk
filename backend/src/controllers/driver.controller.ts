import type { FastifyReply, FastifyRequest } from 'fastify';
import { DriverService } from '../services/driver.service';
import { sendSuccess } from '../utils/apiResponse';
import { DOCUMENT_MIME_TYPES, readMultipleMultipartFiles } from '../utils/multipart';
import {
  createDriverSchema,
  driverDocParamsSchema,
  driverIdParamsSchema,
  listDriversQuerySchema,
  updateDriverSchema,
} from '../validators/driver.schema';

export class DriverController {
  constructor(private readonly driverService: DriverService) {}

  list = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = listDriversQuerySchema.parse(request.query);
    const result = await this.driverService.listDrivers(request.user!.id, query);
    return sendSuccess(reply, result.items, 200, result.meta);
  };

  getById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = driverIdParamsSchema.parse(request.params);
    const driver = await this.driverService.getDriverById(request.user!.id, id);
    return sendSuccess(reply, driver, 200);
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const input = createDriverSchema.parse(request.body);
    const created = await this.driverService.createDriver(request.user!.id, input);
    return sendSuccess(reply, created, 201);
  };

  update = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = driverIdParamsSchema.parse(request.params);
    const input = updateDriverSchema.parse(request.body);
    const updated = await this.driverService.updateDriver(request.user!.id, id, input);
    return sendSuccess(reply, updated, 200);
  };

  remove = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = driverIdParamsSchema.parse(request.params);
    const result = await this.driverService.deleteDriver(request.user!.id, id);
    return sendSuccess(reply, result, 200);
  };

  listDocuments = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = driverIdParamsSchema.parse(request.params);
    const docs = await this.driverService.listDocuments(request.user!.id, id);
    return sendSuccess(reply, docs, 200);
  };

  uploadDocuments = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = driverIdParamsSchema.parse(request.params);
    const files = await readMultipleMultipartFiles(request, {
      fieldNames: ['files', 'files[]', 'file'],
      allowedMimeTypes: DOCUMENT_MIME_TYPES,
      maxBytesPerFile: 10 * 1024 * 1024,
      maxFiles: 15,
      missingMessage: 'Yükləmək üçün ən azı 1 sənəd şəkli seçin.',
    });
    const docs = await this.driverService.uploadDocuments(request.user!.id, id, files);
    return sendSuccess(reply, docs, 201);
  };

  deleteDocument = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id, docId } = driverDocParamsSchema.parse(request.params);
    const result = await this.driverService.deleteDocument(request.user!.id, id, docId);
    return sendSuccess(reply, result, 200);
  };
}
