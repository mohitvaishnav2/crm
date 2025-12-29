import { z } from 'zod';
import {
  GenderEnum,
  LeadSourceEnum,
  LeadStageEnum,
  PatientTypeEnum,
  VisitTypeEnum,
  YesNoEnum,
} from './create-lead.dto';

// Document upload schema
const DocumentSchema = z.object({
  type: z.enum(['prescription', 'consultation_note', 'referral_letter']),
  url: z.string(),
  uploadedAt: z.string().optional(),
});

export const UpdateLeadSchema = z.object({
  // Personal Information
  firstName: z.string().min(1, 'First name is required').optional(),
  lastName: z.string().min(1, 'Last name is required').optional(),
  email: z.string().email('Invalid email address').optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),

  // Contact Information
  contactNumber: z
    .string()
    .min(10, 'Contact number must be at least 10 digits')
    .regex(/^\d+$/, 'Contact number must contain only digits')
    .optional(),
  isWhatsAppSameAsContact: z.boolean().optional(),
  alternatePhoneNumber: z
    .string()
    .min(10, 'Alternate phone number must be at least 10 digits')
    .regex(/^\d+$/, 'Alternate phone number must contain only digits')
    .optional(),
  isAlternateWhatsApp: z.boolean().optional(),

  // Demographic Information
  gender: GenderEnum.optional(),
  age: z.number().int().positive().optional(),
  dob: z.string().optional(),

  // Lead Source & Tracking
  leadSource: LeadSourceEnum.optional(),
  referredBy: z.string().optional(),
  leadStage: LeadStageEnum.optional(),

  // Patient Information
  patientType: PatientTypeEnum.optional(),
  visitType: VisitTypeEnum.optional(),
  speciality: z.string().optional(),
  disease: z.string().optional(),
  category: z.string().optional(),

  // Additional Information
  notes: z.string().optional(),
  invitationCode: z.string().optional(),
  willingToFillLGF: YesNoEnum.optional(),
  tpa: YesNoEnum.optional(),

  // Document Uploads
  documents: z.array(DocumentSchema).optional(),

  // Legacy/Backward Compatibility Fields
  name: z.string().optional(),
  phone: z.string().optional(),
  message: z.string().optional(),
  source: z.string().optional(),
  campaign: z.string().optional(),
  medium: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  utmTerm: z.string().optional(),
  utmContent: z.string().optional(),
  metadata: z.record(z.string(), z.any()).optional(),
  status: z.string().optional(),
});

export type UpdateLeadDto = z.infer<typeof UpdateLeadSchema>;

