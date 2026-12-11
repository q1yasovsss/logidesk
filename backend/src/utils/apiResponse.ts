import type { FastifyReply } from 'fastify';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function sendSuccess<T>(
  reply: FastifyReply,
  data: T,
  statusCode = 200,
  meta?: PaginationMeta
) {
  return reply.code(statusCode).send(
    meta
      ? {
          success: true,
          data,
          meta,
        }
      : {
          success: true,
          data,
        }
  );
}
