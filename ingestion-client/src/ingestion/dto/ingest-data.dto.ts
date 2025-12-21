import { z } from 'zod';

export const IngestDataSchema = z.object({
  source: z.string().min(1, 'Source is required'),
  payload: z.record(z.string(), z.any()),
  idempotencyKey: z.string().optional(),
});

export type IngestDataDto = z.infer<typeof IngestDataSchema>;
