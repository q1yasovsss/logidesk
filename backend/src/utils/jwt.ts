import jwt from 'jsonwebtoken';
import type { broker_role } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from './apiResponse';

export interface AccessTokenPayload {
  sub: string;
  role: broker_role;
  type: 'access';
}

export function signAccessToken(brokerId: string, role: broker_role): string {
  return jwt.sign(
    {
      sub: brokerId,
      role,
      type: 'access',
    } satisfies AccessTokenPayload,
    env.JWT_ACCESS_SECRET,
    {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN_SEC,
      algorithm: 'HS256',
    }
  );
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET, {
      algorithms: ['HS256'],
    }) as Partial<AccessTokenPayload>;

    if (!decoded || typeof decoded.sub !== 'string' || !decoded.role || decoded.type !== 'access') {
      throw new AppError(401, 'TOKEN_EXPIRED', 'Access token etibarsızdır.');
    }

    return {
      sub: decoded.sub,
      role: decoded.role,
      type: 'access',
    };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }
    throw new AppError(401, 'TOKEN_EXPIRED', 'Access token müddəti bitib və ya etibarsızdır.');
  }
}
