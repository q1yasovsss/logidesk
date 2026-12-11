import { z } from 'zod';
import {
  emptyToUndefined,
  optionalNullableText,
  paginationQuerySchema,
  uuidParamSchema,
} from './common.schema';

const currencyEnum = z.enum(['USD', 'AZN']);
const directionEnum = z.enum(['INCOMING_CLIENT', 'OUTGOING_DRIVER']);
const methodEnum = z.enum(['CASH', 'TRANSFER']);
const dateOnlyRegex = /^\d{4}-\d{2}-\d{2}$/;

export const listPaymentsQuerySchema = paginationQuerySchema.extend({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  currency: emptyToUndefined(currencyEnum),
  direction: emptyToUndefined(directionEnum),
  trip_id: emptyToUndefined(uuidParamSchema),
  from: emptyToUndefined(z.string().trim().regex(dateOnlyRegex, 'Başlanğıc tarix YYYY-MM-DD olmalıdır.')),
  to: emptyToUndefined(z.string().trim().regex(dateOnlyRegex, 'Son tarix YYYY-MM-DD olmalıdır.')),
});

export const paymentIdParamsSchema = z.object({
  id: uuidParamSchema,
});

export const createPaymentSchema = z.object({
  trip_id: uuidParamSchema,
  direction: directionEnum,
  amount: z.coerce.number().positive('Ödəniş məbləği 0-dan böyük olmalıdır.').max(99999999),
  currency: currencyEnum,
  method: methodEnum,
  is_advance: z.boolean().default(false),
  paid_at: z
    .string()
    .trim()
    .regex(dateOnlyRegex, 'Ödəniş tarixi YYYY-MM-DD formatında olmalıdır.'),
  note: optionalNullableText(1000),
});

export const financeSummaryQuerySchema = z.object({
  month: emptyToUndefined(
    z.string().trim().regex(/^\d{4}-\d{2}$/, 'Ay parametri YYYY-MM formatında olmalıdır.')
  ),
});

export type ListPaymentsQuery = z.infer<typeof listPaymentsQuerySchema>;
export type CreatePaymentInput = z.infer<typeof createPaymentSchema>;
export type FinanceSummaryQuery = z.infer<typeof financeSummaryQuerySchema>;
