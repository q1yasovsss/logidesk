import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { PrismaClient } from '@prisma/client';
import { env } from '../config/env';
import { signFileUrlParams } from '../utils/crypto';

export interface UploadFileInput {
  key: string;
  buffer: Buffer;
  contentType: string;
}

export interface StoredFilePayload {
  file_key: string;
  mime_type: string;
  data: Uint8Array;
  size_bytes: number;
}

export class StorageService {
  private readonly s3Client: S3Client | null;

  constructor(private readonly db: PrismaClient) {
    if (env.isS3Configured) {
      this.s3Client = new S3Client({
        region: env.S3_REGION || 'auto',
        endpoint: env.S3_ENDPOINT!.trim(),
        forcePathStyle: true,
        credentials: {
          accessKeyId: env.S3_ACCESS_KEY_ID!.trim(),
          secretAccessKey: env.S3_SECRET_ACCESS_KEY!.trim(),
        },
      });
    } else {
      this.s3Client = null;
    }
  }

  async uploadFile(input: UploadFileInput): Promise<string> {
    if (this.s3Client && env.S3_BUCKET) {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: env.S3_BUCKET.trim(),
          Key: input.key,
          Body: input.buffer,
          ContentType: input.contentType,
        })
      );
      return input.key;
    }

    const bytes = new Uint8Array(input.buffer);
    await this.db.storedFile.upsert({
      where: { file_key: input.key },
      create: {
        file_key: input.key,
        mime_type: input.contentType,
        data: bytes,
        size_bytes: input.buffer.byteLength,
      },
      update: {
        mime_type: input.contentType,
        data: bytes,
        size_bytes: input.buffer.byteLength,
      },
    });

    return input.key;
  }

  async deleteFile(key: string): Promise<void> {
    if (!key || key.startsWith('http://') || key.startsWith('https://') || key.startsWith('data:')) {
      return;
    }

    try {
      if (this.s3Client && env.S3_BUCKET) {
        await this.s3Client.send(
          new DeleteObjectCommand({
            Bucket: env.S3_BUCKET.trim(),
            Key: key,
          })
        );
        return;
      }

      await this.db.storedFile.deleteMany({
        where: { file_key: key },
      });
    } catch (err) {
      console.warn('[StorageService] Failed to delete file (best-effort):', key, err);
    }
  }

  async getSignedReadUrl(key: string): Promise<string> {
    if (this.s3Client && env.S3_BUCKET) {
      const command = new GetObjectCommand({
        Bucket: env.S3_BUCKET.trim(),
        Key: key,
      });
      return getSignedUrl(this.s3Client, command, {
        expiresIn: env.FILE_URL_TTL_SEC,
      });
    }

    const exp = Math.floor(Date.now() / 1000) + env.FILE_URL_TTL_SEC;
    const sig = signFileUrlParams(key, exp);
    return `/api/v1/files?key=${encodeURIComponent(key)}&exp=${exp}&sig=${sig}`;
  }

  async readStoredFile(key: string): Promise<StoredFilePayload | null> {
    const record = await this.db.storedFile.findUnique({
      where: { file_key: key },
      select: {
        file_key: true,
        mime_type: true,
        data: true,
        size_bytes: true,
      },
    });
    return record;
  }

  async resolveMaybeStoredUrl(value: string | null | undefined): Promise<string | null> {
    if (!value) return null;
    if (
      value.startsWith('http://') ||
      value.startsWith('https://') ||
      value.startsWith('data:') ||
      value.startsWith('/api/v1/files')
    ) {
      return value;
    }
    return this.getSignedReadUrl(value);
  }
}
