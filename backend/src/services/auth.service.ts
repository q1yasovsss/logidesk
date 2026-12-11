import crypto from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
import { env } from '../config/env';
import type { AuthenticatedBroker } from '../middlewares/auth.middleware';
import { AppError } from '../utils/apiResponse';
import {
  generateNumericOtp,
  generateOpaqueRefreshToken,
  hashOtpCode,
  hashPassword,
  hashRefreshToken,
  timingSafeEqualHex,
  verifyPassword,
} from '../utils/crypto';
import { signAccessToken } from '../utils/jwt';
import { extensionFromMime, type UploadedFileData } from '../utils/multipart';
import type {
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '../validators/auth.schema';
import { StorageService } from './storage.service';
import { WhatsAppService } from './whatsapp.service';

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
  private readonly storageService: StorageService;
  private readonly whatsappService: WhatsAppService;

  constructor(
    private readonly db: PrismaClient,
    storageService?: StorageService,
    whatsappService?: WhatsAppService
  ) {
    this.storageService = storageService ?? new StorageService(db);
    this.whatsappService = whatsappService ?? new WhatsAppService();
  }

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

    const resolvedStampUrl = await this.storageService.resolveMaybeStoredUrl(
      publicBroker.stamp_image_url
    );

    return {
      access_token: accessToken,
      refresh_token: rawRefreshToken,
      expires_in: env.JWT_ACCESS_EXPIRES_IN_SEC,
      broker: {
        ...publicBroker,
        stamp_image_url: resolvedStampUrl,
      },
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

  async forgotPassword(input: ForgotPasswordInput) {
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
    const recentCount = await this.db.otpCode.count({
      where: {
        phone: input.phone,
        purpose: 'PASSWORD_RESET',
        created_at: { gte: fifteenMinutesAgo },
      },
    });

    if (recentCount >= 3) {
      throw new AppError(
        429,
        'RATE_LIMITED',
        '15 dəqiqə ərzində maksimum 3 OTP kodu göndərilə bilər.'
      );
    }

    const broker = await this.db.broker.findFirst({
      where: {
        phone: input.phone,
        status: 'ACTIVE',
      },
      select: { id: true, phone: true },
    });

    if (!broker) {
      throw new AppError(
        404,
        'NOT_FOUND',
        'Bu nömrə ilə təsdiqlənmiş aktiv hesab tapılmadı.'
      );
    }

    const code = generateNumericOtp(6);
    const codeHash = hashOtpCode(input.phone, code);
    const expiresInSec = 300;
    const expiresAt = new Date(Date.now() + expiresInSec * 1000);

    await this.db.otpCode.create({
      data: {
        phone: input.phone,
        code_hash: codeHash,
        purpose: 'PASSWORD_RESET',
        attempts: 0,
        expires_at: expiresAt,
        is_used: false,
      },
    });

    await this.whatsappService.sendOtp(input.phone, code);

    return {
      otp_sent: true,
      expires_in_sec: expiresInSec,
    };
  }

  async resetPassword(input: ResetPasswordInput) {
    const now = new Date();
    const latestOtp = await this.db.otpCode.findFirst({
      where: {
        phone: input.phone,
        purpose: 'PASSWORD_RESET',
        is_used: false,
      },
      orderBy: { created_at: 'desc' },
    });

    if (!latestOtp || latestOtp.expires_at <= now || latestOtp.attempts >= 5) {
      throw new AppError(
        400,
        'INVALID_OTP',
        'OTP kodunun vaxtı bitib və ya bloklanıb. Yeni kod istəyin.'
      );
    }

    const submittedHash = hashOtpCode(input.phone, input.otp_code);
    if (!timingSafeEqualHex(submittedHash, latestOtp.code_hash)) {
      const updatedOtp = await this.db.otpCode.update({
        where: { id: latestOtp.id },
        data: { attempts: { increment: 1 } },
        select: { attempts: true },
      });
      const remaining = Math.max(0, 5 - updatedOtp.attempts);
      throw new AppError(
        400,
        'INVALID_OTP',
        `Təsdiq kodu yanlışdır (qalan cəhd: ${remaining}).`
      );
    }

    const broker = await this.db.broker.findFirst({
      where: {
        phone: input.phone,
        status: 'ACTIVE',
      },
      select: { id: true },
    });

    if (!broker) {
      throw new AppError(404, 'NOT_FOUND', 'Aktiv makler hesabı tapılmadı.');
    }

    const newPasswordHash = await hashPassword(input.new_password);

    await this.db.$transaction(async (tx) => {
      const marked = await tx.otpCode.updateMany({
        where: { id: latestOtp.id, is_used: false },
        data: { is_used: true },
      });
      if (marked.count !== 1) {
        throw new AppError(400, 'INVALID_OTP', 'OTP kodu artıq istifadə edilib.');
      }

      await tx.broker.update({
        where: { id: broker.id },
        data: { password_hash: newPasswordHash },
      });

      await tx.refreshToken.updateMany({
        where: { broker_id: broker.id, revoked_at: null },
        data: { revoked_at: now },
      });
    });

    return { password_reset: true };
  }

  async uploadStamp(brokerId: string, file: UploadedFileData) {
    const existing = await this.db.broker.findUnique({
      where: { id: brokerId },
      select: { stamp_image_url: true },
    });

    const ext = extensionFromMime(file.mimeType, file.filename);
    const key = `stamps/${brokerId}/${crypto.randomUUID()}.${ext}`;

    await this.storageService.uploadFile({
      key,
      buffer: file.buffer,
      contentType: file.mimeType,
    });

    try {
      await this.db.broker.update({
        where: { id: brokerId },
        data: { stamp_image_url: key },
      });
    } catch (err) {
      await this.storageService.deleteFile(key);
      throw err;
    }

    if (existing?.stamp_image_url && existing.stamp_image_url !== key) {
      await this.storageService.deleteFile(existing.stamp_image_url);
    }

    const signedUrl = await this.storageService.getSignedReadUrl(key);
    return {
      stamp_image_url: signedUrl,
    };
  }

  async getMe(broker: AuthenticatedBroker) {
    const resolvedStampUrl = await this.storageService.resolveMaybeStoredUrl(
      broker.stamp_image_url
    );
    return {
      ...broker,
      stamp_image_url: resolvedStampUrl,
    };
  }
}
