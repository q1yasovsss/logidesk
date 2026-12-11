import type { FastifyReply, FastifyRequest } from 'fastify';
import { env } from '../config/env';

export const REFRESH_COOKIE_NAME = 'logidesk_refresh_token';
const REFRESH_COOKIE_PATH = '/api/v1/auth';

/**
 * Respects X-Forwarded-Proto when Fastify trustProxy is enabled behind Northflank Ingress.
 */
export function isSecureCookie(request: FastifyRequest): boolean {
  if (env.COOKIE_SECURE === 'true') return true;
  if (env.COOKIE_SECURE === 'false') return false;
  return request.protocol === 'https';
}

export function setRefreshTokenCookie(
  reply: FastifyReply,
  request: FastifyRequest,
  rawRefreshToken: string,
  rememberMe = true
): void {
  const maxAgeSeconds = rememberMe
    ? env.REFRESH_TOKEN_TTL_DAYS * 24 * 60 * 60
    : 24 * 60 * 60;

  reply.setCookie(REFRESH_COOKIE_NAME, rawRefreshToken, {
    httpOnly: true,
    secure: isSecureCookie(request),
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
    maxAge: maxAgeSeconds,
  });
}

export function clearRefreshTokenCookie(reply: FastifyReply, request: FastifyRequest): void {
  reply.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: isSecureCookie(request),
    sameSite: 'lax',
    path: REFRESH_COOKIE_PATH,
  });
}

export function extractRefreshToken(
  request: FastifyRequest,
  bodyToken?: string | null
): string | undefined {
  if (typeof bodyToken === 'string' && bodyToken.trim().length > 0) {
    return bodyToken.trim();
  }
  const cookieToken = request.cookies?.[REFRESH_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim().length > 0) {
    return cookieToken.trim();
  }
  return undefined;
}
