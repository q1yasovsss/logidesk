import { z } from 'zod';
import { optionalNullableText } from './common.schema';

export const tokenParamsSchema = z.object({
  token: z
    .string()
    .trim()
    .min(4, 'Keçid tokeni etibarsızdır.')
    .max(64, 'Keçid tokeni etibarsızdır.'),
});

export const submitLocationSchema = z.discriminatedUnion('source', [
  z.object({
    source: z.literal('GPS'),
    latitude: z.coerce.number().min(-90).max(90),
    longitude: z.coerce.number().min(-180).max(180),
  }),
  z.object({
    source: z.literal('FALLBACK_BUTTON'),
    fallback_status: z.enum(['CUSTOMS', 'IN_TRANSIT', 'UNLOADING', 'PROBLEM']),
    is_problem: z.boolean().optional(),
    note: optionalNullableText(500),
  }),
]);

export type SubmitLocationInput = z.infer<typeof submitLocationSchema>;
