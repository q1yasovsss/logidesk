import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../utils/apiResponse';

function sendError(
  reply: FastifyReply,
  statusCode: number,
  code: string,
  message: string
) {
  return reply.code(statusCode).send({
    success: false,
    error: {
      code,
      message,
    },
  });
}

export function registerErrorHandlers(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof AppError) {
    return sendError(reply, error.statusCode, error.code, error.message);
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    const path = firstIssue?.path?.length ? `${firstIssue.path.join('.')}: ` : '';
    const message = firstIssue
      ? `${path}${firstIssue.message}`
      : 'Göndərilən məlumatlar yanlışdır.';
    return sendError(reply, 400, 'VALIDATION_ERROR', message);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const target = Array.isArray(error.meta?.target)
        ? error.meta.target.join(',')
        : String(error.meta?.target ?? '');
      if (target.includes('phone')) {
        return sendError(
          reply,
          409,
          'PHONE_ALREADY_EXISTS',
          'Bu telefon nömrəsi ilə artıq hesab mövcuddur.'
        );
      }
      return sendError(reply, 409, 'CONFLICT', 'Bu qeyd artıq sistemdə mövcuddur.');
    }

    if (error.code === 'P2025') {
      return sendError(reply, 404, 'NOT_FOUND', 'Sorğulanan məlumat tapılmadı.');
    }

    if (error.code === 'P2003') {
      return sendError(
        reply,
        409,
        'RESOURCE_IN_USE',
        'Bu qeyd aktiv reyslərdə istifadə olunduğu üçün silinə bilməz.'
      );
    }
  }

  if (error.statusCode === 429) {
    return sendError(
      reply,
      429,
      'RATE_LIMITED',
      'Çox sayda sorğu göndərildi. Zəhmət olmasa bir az sonra yenidən cəhd edin.'
    );
  }

  if (error.statusCode === 413 || error.code === 'FST_REQ_FILE_TOO_LARGE') {
    return sendError(
      reply,
      400,
      'VALIDATION_ERROR',
      'Yüklənən fayl icazə verilən maksimum ölçü limitini aşır.'
    );
  }

  if (error.code === 'FST_FILES_LIMIT' || error.code === 'FST_INVALID_MULTIPART_CONTENT_TYPE') {
    return sendError(
      reply,
      400,
      'VALIDATION_ERROR',
      'Fayl yükləmə sorğusu yanlışdır və ya fayl limiti aşılıb.'
    );
  }

  if (error.statusCode === 400 || error.validation) {
    return sendError(
      reply,
      400,
      'VALIDATION_ERROR',
      error.message || 'Sorğu formatı yanlışdır.'
    );
  }

  request.log.error({ err: error }, 'Unhandled server error');
  return sendError(
    reply,
    500,
    'INTERNAL_ERROR',
    'Server xətası baş verdi. Zəhmət olmasa yenidən cəhd edin.'
  );
}

export function notFoundHandler(request: FastifyRequest, reply: FastifyReply) {
  return sendError(
    reply,
    404,
    'NOT_FOUND',
    `Endpoint tapılmadı: ${request.method} ${request.url}`
  );
}
