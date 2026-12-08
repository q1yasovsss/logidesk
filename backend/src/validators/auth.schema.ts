import { z } from 'zod';
import { optionalNullableText, phoneSchema } from './common.schema';

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Ad və soyad minimum 2 simvol olmalıdır.')
    .max(150),
  phone: phoneSchema,
  password: z
    .string()
    .min(6, 'Şifrə minimum 6 simvol olmalıdır.')
    .max(128, 'Şifrə maksimum 128 simvol ola bilər.'),
  company_name: optionalNullableText(200),
});

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, 'Şifrəni daxil edin.').max(128),
  remember_me: z.boolean().optional().default(true),
});

export const refreshSchema = z
  .object({
    refresh_token: z.string().trim().min(1).optional(),
  })
  .optional()
  .default({});

export const logoutSchema = z
  .object({
    refresh_token: z.string().trim().nullable().optional(),
  })
  .optional()
  .default({});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
