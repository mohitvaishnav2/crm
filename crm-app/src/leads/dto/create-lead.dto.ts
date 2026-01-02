import { z } from 'zod';

// Enum schemas for dropdown fields
const GenderEnum = z.enum(['Male', 'Female', 'Other', 'NA']);
const LeadSourceEnum = z.enum([
  'Consultant',
  'GPs',
  'Ambulance',
  'PCR',
  'Nursing Home',
  'Clinics',
  'Diagnostic Center',
  'Insurance Agent',
  'Hospitals',
  'Chemist',
  'Corporates',
  'Asha Workers',
  'Newspaper',
  'WhatsApp',
  'SMS',
  // Frontend additions
  'Website',
  'Referral',
  'Walk-in',
  'Phone',
]);
const LeadStageEnum = z.enum([
  'prospect',
  'qualified_lead',
  'follow_up',
  'feedback',
  'unqualified_lead',
  'converted',
  'appointment_booked',
  'Received', // Matches 'status' default in frontend if needed
]);
const PatientTypeEnum = z.enum(['OPD', 'IPD', 'New', 'Returning', 'VIP']);
const VisitTypeEnum = z.enum(['New Visit', 'Re-Visit', 'Patient details']);
const YesNoEnum = z.enum(['Yes', 'No']);

// Document upload schema
const DocumentSchema = z.object({
  type: z.enum(['prescription', 'consultation_note', 'referral_letter']),
  url: z.string(),
  uploadedAt: z.string().optional(),
});

export const CreateLeadSchema = z.object({
  // ============================================================================
  // MANDATORY FIELDS
  // ============================================================================
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  contactNumber: z
    .string()
    .min(10, 'Contact number must be at least 10 digits')
    .regex(/^\d+$/, 'Contact number must contain only digits'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),

  // ============================================================================
  // CONTACT INFORMATION
  // ============================================================================
  isWhatsAppSameAsContact: z.boolean().optional().default(false),
  alternatePhoneNumber: z
    .string()
    // .min(10, 'Alternate phone number must be at least 10 digits') // Relaxing this too just in case
    // .regex(/^\d+$/, 'Alternate phone number must contain only digits')
    .optional()
    .or(z.literal('')),
  isAlternateWhatsApp: z.boolean().optional().default(false),

  // ============================================================================
  // DEMOGRAPHIC INFORMATION
  // ============================================================================
  gender: GenderEnum.optional(),
  age: z.number().int().positive().optional(),
  dob: z.string().optional(), // ISO date string

  // ============================================================================
  // LEAD SOURCE & TRACKING
  // ============================================================================
  leadSource: LeadSourceEnum.optional(),
  referredBy: z.string().optional(),
  leadStage: LeadStageEnum.optional().default('prospect'),

  // ============================================================================
  // PATIENT INFORMATION
  // ============================================================================
  patientType: PatientTypeEnum.optional(),
  visitType: VisitTypeEnum.optional(),
  speciality: z.string().optional(),
  disease: z.string().optional(),
  category: z.string().optional(),

  // ============================================================================
  // ADDITIONAL INFORMATION
  // ============================================================================
  notes: z.string().optional(),
  invitationCode: z.string().optional(),
  willingToFillLGF: YesNoEnum.optional(),
  tpa: YesNoEnum.optional(),

  // ============================================================================
  // DOCUMENT UPLOADS
  // ============================================================================
  documents: z.array(DocumentSchema).optional(),

  // ============================================================================
  // LEGACY/BACKWARD COMPATIBILITY FIELDS
  // ============================================================================
  name: z.string().optional(), // Will be computed from firstName + lastName if not provided
  phone: z.string().optional(), // Alias for contactNumber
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
});

export type CreateLeadDto = z.infer<typeof CreateLeadSchema>;

// Export enums for use in other modules
export { GenderEnum, LeadSourceEnum, LeadStageEnum, PatientTypeEnum, VisitTypeEnum, YesNoEnum };

