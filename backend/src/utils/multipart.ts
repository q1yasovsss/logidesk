import path from 'node:path';
import type { FastifyRequest } from 'fastify';
import { AppError } from './apiResponse';

export interface UploadedFileData {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  sizeBytes: number;
}

export const IMAGE_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;
export const DOCUMENT_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
] as const;

const MIME_TO_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'application/pdf': 'pdf',
};

export function extensionFromMime(mimeType: string, originalName?: string): string {
  const normalized = mimeType.toLowerCase().split(';')[0].trim();
  if (MIME_TO_EXT[normalized]) {
    return MIME_TO_EXT[normalized];
  }
  if (originalName) {
    const ext = path.extname(originalName).replace('.', '').toLowerCase();
    if (/^[a-z0-9]{1,8}$/.test(ext)) {
      return ext;
    }
  }
  return 'bin';
}

function sanitizeFileName(name: string | undefined, mimeType: string): string {
  const base = path.basename(name || '').trim();
  if (base) return base.slice(0, 250);
  return `upload.${extensionFromMime(mimeType)}`;
}

async function collectMultipartFiles(
  request: FastifyRequest,
  options: {
    allowedFieldNames?: readonly string[];
    allowedMimeTypes: readonly string[];
    maxBytesPerFile: number;
    maxFiles: number;
    missingMessage: string;
    invalidTypeMessage?: string;
    tooLargeMessage?: string;
  }
): Promise<UploadedFileData[]> {
  if (!request.isMultipart()) {
    throw new AppError(
      400,
      'VALIDATION_ERROR',
      'Fayl yükləmək üçün multipart/form-data sorğusu göndərilməlidir.'
    );
  }

  const files: UploadedFileData[] = [];
  const allowedSet = new Set(options.allowedMimeTypes.map((m) => m.toLowerCase()));
  const fieldSet = options.allowedFieldNames ? new Set(options.allowedFieldNames) : null;

  for await (const part of request.parts()) {
    if (part.type !== 'file') {
      continue;
    }

    const buffer = await part.toBuffer();

    if (fieldSet && !fieldSet.has(part.fieldname)) {
      continue;
    }

    const mimeType = (part.mimetype || '').toLowerCase().split(';')[0].trim();
    if (!allowedSet.has(mimeType)) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        options.invalidTypeMessage ||
          'Dəstəklənməyən fayl formatı. Yalnız JPG, PNG, WebP və ya PDF qəbul edilir.'
      );
    }

    if (buffer.byteLength === 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Boş fayl yüklənə bilməz.');
    }

    if (buffer.byteLength > options.maxBytesPerFile) {
      const maxMb = Math.round((options.maxBytesPerFile / (1024 * 1024)) * 10) / 10;
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        options.tooLargeMessage || `Fayl ölçüsü ${maxMb} MB limitini aşa bilməz.`
      );
    }

    files.push({
      buffer,
      filename: sanitizeFileName(part.filename, mimeType),
      mimeType,
      sizeBytes: buffer.byteLength,
    });

    if (files.length > options.maxFiles) {
      throw new AppError(
        400,
        'VALIDATION_ERROR',
        `Bir dəfədə maksimum ${options.maxFiles} fayl yüklənə bilər.`
      );
    }
  }

  if (files.length === 0) {
    throw new AppError(400, 'VALIDATION_ERROR', options.missingMessage);
  }

  return files;
}

export async function readSingleMultipartFile(
  request: FastifyRequest,
  options: {
    fieldName?: string;
    allowedMimeTypes: readonly string[];
    maxBytes: number;
    missingMessage: string;
    invalidTypeMessage?: string;
    tooLargeMessage?: string;
  }
): Promise<UploadedFileData> {
  const files = await collectMultipartFiles(request, {
    allowedFieldNames: options.fieldName ? [options.fieldName] : undefined,
    allowedMimeTypes: options.allowedMimeTypes,
    maxBytesPerFile: options.maxBytes,
    maxFiles: 1,
    missingMessage: options.missingMessage,
    invalidTypeMessage: options.invalidTypeMessage,
    tooLargeMessage: options.tooLargeMessage,
  });

  return files[0];
}

export async function readMultipleMultipartFiles(
  request: FastifyRequest,
  options: {
    fieldNames?: readonly string[];
    allowedMimeTypes: readonly string[];
    maxBytesPerFile: number;
    maxFiles?: number;
    missingMessage: string;
  }
): Promise<UploadedFileData[]> {
  return collectMultipartFiles(request, {
    allowedFieldNames: options.fieldNames,
    allowedMimeTypes: options.allowedMimeTypes,
    maxBytesPerFile: options.maxBytesPerFile,
    maxFiles: options.maxFiles ?? 15,
    missingMessage: options.missingMessage,
  });
}
