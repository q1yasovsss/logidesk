import type { PrismaClient } from '@prisma/client';
import { env } from '../config/env';
import type { AuthenticatedBroker } from '../middlewares/auth.middleware';
import { AppError } from '../utils/apiResponse';
import {
  generateOpaqueRefreshToken,
  hashPassword,
  hashRefreshToken,
  verifyPassword,
} from '../utils/crypto';
import { signAccessToken } from '../utils/jwt';
import type { LoginInput, RegisterInput } from '../validators/auth.schema';

export const BROKER_PUBLIC_SELECT = {
  id: true,
  full_name: true,
  company_name: true,
  phone: true,
  role: true,
  status: true,
  approved_at: true,
  stamp_image_url: true,
  created_at: true,
} as const;

function refreshExpiresAt(rememberMe = true): Date {
  const days = rememberMe ? env.REFRESH_TOKEN_TTL_DAYS : 1;
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export class AuthService {
  constructor(private readonly db: PrismaClient) {}

  async register(input: RegisterInput) {
    const existing = await this.db.broker.findUnique({
      where: { phone: input.phone },
      select: { id: true },
    });

    if (existing) {
      throw new AppError(
        409,
        'PHONE_ALREADY_EXISTS',
        'Bu telefon nömrəsi ilə artıq müraciət və ya hesab mövcuddur.'
      );
    }

    const passwordHash = await hashPassword(input.password);

    await this.db.broker.create({
      data: {
        full_name: input.full_name,
        company_name: input.company_name ?? null,
        phone: input.phone,
        password_hash: passwordHash,
        role: 'BROKER',
        status: 'PENDING_APPROVAL',
      },
      select: { id: true },
    });

    return {
      status: 'PENDING_APPROVAL' as const,
      message:
        'Müraciətiniz qəbul edildi, hesabınız təsdiqləndikdən sonra WhatsApp-la məlumat veriləcək.',
    };
  }

  async login(input: LoginInput, deviceInfo?: string) {
    const broker = await this.db.broker.findUnique({
      where: { phone: input.phone },
      select: {
        ...BROKER_PUBLIC_SELECT,
        password_hash: true,
      },
    });

    if (!broker) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Telefon nömrəsi və ya şifrə yanlışdır.');
    }

    const isMatch = await verifyPassword(input.password, broker.password_hash);
    if (!isMatch) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Telefon nömrəsi və ya şifrə yanlışdır.');
    }

    if (broker.status === 'PENDING_APPROVAL') {
      throw new AppError(
        403,
        'ACCOUNT_PENDING_APPROVAL',
        'Hesabınız hələ admin tərəfindən təsdiqlənməyib.'
      );
    }

    if (broker.status === 'SUSPENDED') {
      throw new AppError(
        403,
        'ACCOUNT_SUSPENDED',
        'Hesabınız dayandırılıb. Zəhmət olmasa sistem rəhbəri ilə əlaqə saxlayın.'
      );
    }

    const accessToken = signAccessToken(broker.id, broker.role);
    const rawRefreshToken = generateOpaqueRefreshToken();
    const tokenHash = hashRefreshToken(rawRefreshToken);

    await this.db.refreshToken.create({
      data: {
        broker_id: broker.id,
        token_hash: tokenHash,
        device_info: deviceInfo ? deviceInfo.slice(0, 255) : null,
        expires_at: refreshExpiresAt(input.remember_me),
      },
    });

    const { password_hash: _passwordHash, ...publicBroker } = broker;
    void _passwordHash;

    return {
      access_token: accessToken,
      refresh_token: rawRefreshToken,
      expires_in: env.JWT_ACCESS_EXPIRES_IN_SEC,
      broker: publicBroker,
    };
  }

  async refresh(rawRefreshToken: string | undefined, deviceInfo?: string) {
    if (!rawRefreshToken) {
      throw new AppError(
        401,
        'INVALID_REFRESH_TOKEN',
        'Yeniləmə tokeni tapılmadı. Yenidən daxil olun.'
      );
    }

    const tokenHash = hashRefreshToken(rawRefreshToken);
    const record = await this.db.refreshToken.findUnique({
      where: { token_hash: tokenHash },
      include: {
        broker: {
          select: BROKER_PUBLIC_SELECT,
        },
      },
    });

    const now = new Date();

    if (!record) {
      throw new AppError(
        401,
        'INVALID_REFRESH_TOKEN',
        '30 günlük sessiya etibarsızdır. Yenidən daxil olun.'
      );
    }

    // Token reuse detection: revoke all active sessions for this broker
    if (record.revoked_at !== null) {
      await this.db.refreshToken.updateMany({
        where: { broker_id: record.broker_id, revoked_at: null },
        data: { revoked_at: now },
      });
      throw new AppError(
        401,
        'INVALID_REFRESH_TOKEN',
        'Sessiya təhlükəsizlik səbəbi ilə ləğv edildi. Yenidən daxil olun.'
      );
    }

    if (record.expires_at <= now) {
      throw new AppError(
        401,
        'INVALID_REFRESH_TOKEN',
        '30 günlük sessiya vaxtı bitib. Yenidən daxil olun.'
      );
    }

    if (record.broker.status === 'PENDING_APPROVAL') {
      throw new AppError(
        403,
        'ACCOUNT_PENDING_APPROVAL',
        'Hesabınız hələ admin tərəfindən təsdiqlənməyib.'
      );
    }

    if (record.broker.status === 'SUSPENDED') {
      throw new AppError(
        403,
        'ACCOUNT_SUSPENDED',
        'Hesabınız dayandırılıb. Zəhmət olmasa sistem rəhbəri ilə əlaqə saxlayın.'
      );
    }

    const newRawRefreshToken = generateOpaqueRefreshToken();
    const newTokenHash = hashRefreshToken(newRawRefreshToken);
    const newAccessToken = signAccessToken(record.broker.id, record.broker.role);

    await this.db.$transaction(async (tx) => {
      const revoked = await tx.refreshToken.updateMany({
        where: { id: record.id, revoked_at: null },
        data: { revoked_at: now },
      });

      if (revoked.count !== 1) {
        throw new AppError(
          401,
          'INVALID_REFRESH_TOKEN',
          'Sessiya artıq yenilənib və ya ləğv edilib. Yenidən daxil olun.'
        );
      }

      await tx.refreshToken.create({
        data: {
          broker_id: record.broker.id,
          token_hash: newTokenHash,
          device_info: deviceInfo ? deviceInfo.slice(0, 255) : record.device_info,
          expires_at: refreshExpiresAt(true),
        },
      });
    });

    return {
      access_token: newAccessToken,
      refresh_token: newRawRefreshToken,
      expires_in: env.JWT_ACCESS_EXPIRES_IN_SEC,
    };
  }

  async logout(rawRefreshToken: string | undefined) {
    if (rawRefreshToken) {
      await this.db.refreshToken.updateMany({
        where: {
          token_hash: hashRefreshToken(rawRefreshToken),
          revoked_at: null,
        },
        data: {
          revoked_at: new Date(),
        },
      });
    }

    return { logged_out: true };
  }

  getMe(broker: AuthenticatedBroker) {
    return broker;
  }
}
