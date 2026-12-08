import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';

const BCRYPT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function hashRefreshToken(rawToken: string): string {
  const secret = env.JWT_REFRESH_SECRET.trim();
  if (secret) {
    return crypto.createHmac('sha256', secret).update(rawToken, 'utf8').digest('hex');
  }
  return sha256Hex(rawToken);
}

export function generateOpaqueRefreshToken(): string {
  return `rt_${crypto.randomBytes(48).toString('base64url')}`;
}
