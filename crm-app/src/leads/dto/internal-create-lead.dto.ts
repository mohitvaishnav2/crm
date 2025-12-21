import { z } from 'zod';

// =============================================================================
// INTERNAL CREATE LEAD DTO
// =============================================================================
// Used by the Ingestion Worker to create leads.
// Contains additional fields for tracking and idempotency.
// =============================================================================

export const InternalCreateLeadSchema = z.object({
  idempotencyKey: z.string().min(1, 'Idempotency key is required'),
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  message: z.string().optional(),
  source: z.string().min(1, 'Source is required'),
  campaign: z.string().optional(),
  medium: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
  externalId: z.string().optional(),
  ingestionRecordId: z
    .number()
    .int()
    .positive('Ingestion record ID must be positive'),
});

export type InternalCreateLeadDto = z.infer<typeof InternalCreateLeadSchema>;
