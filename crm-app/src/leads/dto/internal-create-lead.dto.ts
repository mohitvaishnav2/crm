import { z } from 'zod';
import {
  GenderEnum,
  LeadSourceEnum,
  LeadStageEnum,
  PatientTypeEnum,
  VisitTypeEnum,
  YesNoEnum,
} from './create-lead.dto';

// =============================================================================
// INTERNAL CREATE LEAD DTO
// =============================================================================
// Used by the Ingestion Worker to create leads.
// Contains additional fields for tracking and idempotency.
// =============================================================================

// Document upload schema
const DocumentSchema = z.object({
  type: z.enum(['prescription', 'consultation_note', 'referral_letter']),
  url: z.string(),
  uploadedAt: z.string().optional(),
});

export const InternalCreateLeadSchema = z.object({
  idempotencyKey: z.string().min(1, 'Idempotency key is required'),
  ingestionRecordId: z
    .number()
    .int()
    .positive('Ingestion record ID must be positive'),
  
  // New fields (optional for backward compatibility with existing ingestion sources)
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  contactNumber: z.string().optional(),
  isWhatsAppSameAsContact: z.boolean().optional(),
  alternatePhoneNumber: z.string().optional(),
  isAlternateWhatsApp: z.boolean().optional(),
  gender: GenderEnum.optional(),
  age: z.number().int().positive().optional(),
  dob: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  leadSource: LeadSourceEnum.optional(),
  referredBy: z.string().optional(),
  leadStage: LeadStageEnum.optional(),
  patientType: PatientTypeEnum.optional(),
  visitType: VisitTypeEnum.optional(),
  speciality: z.string().optional(),
  disease: z.string().optional(),
  category: z.string().optional(),
  notes: z.string().optional(),
  invitationCode: z.string().optional(),
  willingToFillLGF: YesNoEnum.optional(),
  tpa: YesNoEnum.optional(),
  documents: z.array(DocumentSchema).optional(),

  // Legacy fields (for backward compatibility)
  name: z.string().optional(), // Will be computed from firstName + lastName if not provided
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
});

export type InternalCreateLeadDto = z.infer<typeof InternalCreateLeadSchema>;

