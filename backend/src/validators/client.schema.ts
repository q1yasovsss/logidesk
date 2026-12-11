import { z } from 'zod';
import {
  emptyToUndefined,
  optionalNullablePhoneSchema,
  optionalNullableText,
  paginationQuerySchema,
  uuidParamSchema,
} from './common.schema';

export const listClientsQuerySchema = paginationQuerySchema.extend({
  search: emptyToUndefined(z.string().trim().max(100)),
});

export const clientIdParamsSchema = z.object({
  id: uuidParamSchema,
});

export const createClientSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(2, 'Yük yiyəsinin adı minimum 2 simvol olmalıdır.')
    .max(200),
  phone: optionalNullablePhoneSchema,
  notes: optionalNullableText(2000),
});

export const updateClientSchema = createClientSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Yeniləmək üçün ən azı bir sahə göndərin.',
  });

export type ListClientsQuery = z.infer<typeof listClientsQuerySchema>;
export type CreateClientInput = z.infer<typeof createClientSchema>;
export type UpdateClientInput = z.infer<typeof updateClientSchema>;
