import { z } from 'zod';
import { isValidPhone, normalizePhone } from '../utils/phone';

export function emptyToUndefined<T extends z.ZodTypeAny>(schema: T) {
  return z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
    schema.optional()
  );
}

export const optionalNullableText = (maxLen: number) =>
  z.preprocess((val) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      return trimmed === '' ? null : trimmed;
    }
    return val;
  }, z.string().max(maxLen).nullable().optional());

export const phoneSchema = z
  .string()
  .trim()
  .min(7, 'Telefon nömrəsi çox qısadır.')
  .max(32, 'Telefon nömrəsi çox uzundur.')
  .transform((val) => normalizePhone(val))
  .refine((val) => isValidPhone(val), {
    message: 'Düzgün telefon nömrəsi daxil edin (+994XXXXXXXXX).',
  });

export const optionalNullablePhoneSchema = z.preprocess(
  (val) => {
    if (val === undefined) return undefined;
    if (val === null) return null;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      return trimmed === '' ? null : trimmed;
    }
    return val;
  },
  phoneSchema.nullable().optional()
);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const uuidParamSchema = z.string().uuid('Yanlış ID formatı (UUID tələb olunur).');
