import { z } from 'zod';
import { emptyToUndefined, paginationQuerySchema, uuidParamSchema } from './common.schema';

const tripStatusEnum = z.enum([
  'LOADING',
  'CUSTOMS',
  'IN_TRANSIT',
  'UNLOADING',
  'DELIVERED',
  'CANCELLED',
]);

const cmrStatusEnum = z.enum(['PENDING', 'RECEIVED']);
const driverTypeEnum = z.enum(['OWN', 'EXTERNAL']);
const currencyEnum = z.enum(['USD', 'AZN']);
const trackScheduleEnum = z.enum(['NONE', 'ONCE_DAILY', 'TWICE_DAILY']);

export const listTripsQuerySchema = paginationQuerySchema.extend({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  status: emptyToUndefined(tripStatusEnum),
  cmr_status: emptyToUndefined(cmrStatusEnum),
  driver_type: emptyToUndefined(driverTypeEnum),
  search: emptyToUndefined(z.string().trim().max(100)),
});

export const tripIdParamsSchema = z.object({
  id: uuidParamSchema,
});

export const createTripSchema = z.object({
  client_id: uuidParamSchema,
  driver_id: uuidParamSchema,
  origin: z.string().trim().min(2, 'Yükləmə ünvanı tələb olunur.').max(200),
  destination: z.string().trim().min(2, 'Boşaltma ünvanı tələb olunur.').max(200),
  cargo_desc: z
    .string()
    .trim()
    .max(500)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : 'Standart yük')),
  weight_tons: z.coerce.number().positive('Çəki 0-dan böyük olmalıdır.').max(1000).default(20),
  client_price: z.coerce.number().positive('Müştəri qiyməti 0-dan böyük olmalıdır.').max(99999999),
  client_currency: currencyEnum,
  driver_price: z.coerce.number().positive('Sürücü qiyməti 0-dan böyük olmalıdır.').max(99999999),
  driver_currency: currencyEnum,
  track_schedule: trackScheduleEnum.default('ONCE_DAILY'),
  payment_due_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Ödəniş tarixi YYYY-MM-DD formatında olmalıdır.'),
});

export const updateTripStatusSchema = z.object({
  status: tripStatusEnum,
});

export type ListTripsQuery = z.infer<typeof listTripsQuerySchema>;
export type CreateTripInput = z.infer<typeof createTripSchema>;
export type UpdateTripStatusInput = z.infer<typeof updateTripStatusSchema>;
