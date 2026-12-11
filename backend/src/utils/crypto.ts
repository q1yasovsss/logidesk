import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { env } from '../config/env';

const BCRYPT_ROUNDS = 10;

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

export function generateNumericOtp(digits = 6): string {
  const min = 10 ** (digits - 1);
  const max = 10 ** digits;
  return crypto.randomInt(min, max).toString();
}

export function hashOtpCode(phone: string, code: string): string {
  const secret = env.JWT_REFRESH_SECRET.trim() || env.JWT_ACCESS_SECRET;
  return crypto
    .createHmac('sha256', secret)
    .update(`${phone}:${code.trim()}`, 'utf8')
    .digest('hex');
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length || a.length === 0 || a.length % 2 !== 0) return false;
  if (!/^[0-9a-f]+$/i.test(a) || !/^[0-9a-f]+$/i.test(b)) return false;

  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generateLocationToken(): string {
  return crypto.randomBytes(9).toString('base64url');
}

export function signFileUrlParams(fileKey: string, expUnixSec: number): string {
  return crypto
    .createHmac('sha256', env.JWT_ACCESS_SECRET)
    .update(`${fileKey}:${expUnixSec}`, 'utf8')
    .digest('hex');
}

export function verifyFileUrlParams(fileKey: string, expUnixSec: number, sig: string): boolean {
  const expected = signFileUrlParams(fileKey, expUnixSec);
  return timingSafeEqualHex(expected, sig);
}
