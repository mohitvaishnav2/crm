import { z } from 'zod';

// =============================================================================
// PAYLOAD SCHEMAS
// =============================================================================
// Zod schemas for validating incoming webhook payloads
// =============================================================================

// Website Form Schema
export const WebsiteFormPayloadSchema = z.object({
  name: z.string().optional(),
  fullName: z.string().optional(),
  full_name: z.string().optional(),
  email: z.string().optional(),
  emailAddress: z.string().optional(),
  phone: z.string().optional(),
  phoneNumber: z.string().optional(),
  phone_number: z.string().optional(),
  message: z.string().optional(),
  inquiry: z.string().optional(),
  comments: z.string().optional(),
  campaign: z.string().optional(),
  form_name: z.string().optional(),
  utm_source: z.string().optional(),
  utmSource: z.string().optional(),
  utm_medium: z.string().optional(),
  utmMedium: z.string().optional(),
  utm_campaign: z.string().optional(),
  utmCampaign: z.string().optional(),
  utm_term: z.string().optional(),
  utmTerm: z.string().optional(),
  utm_content: z.string().optional(),
  utmContent: z.string().optional(),
  form_id: z.string().optional(),
  page_url: z.string().optional(),
  referrer: z.string().optional(),
  user_agent: z.string().optional(),
  submission_id: z.union([z.string(), z.number()]).optional(),
  id: z.union([z.string(), z.number()]).optional(),
});

// Google Ads Field Schema
const GoogleAdsFieldSchema = z.object({
  type: z.string(),
  value: z.string(),
  key: z.string().optional(),
});

// Google Ads Schema
export const GoogleAdsPayloadSchema = z.object({
  lead_form_submission_data: z
    .union([z.array(GoogleAdsFieldSchema), z.record(z.string(), z.any())])
    .optional(),
  campaign_id: z.union([z.string(), z.number()]).optional(),
  campaign_name: z.string().optional(),
  gclid: z.string().optional(),
  google_click_id: z.string().optional(),
  ad_group_id: z.union([z.string(), z.number()]).optional(),
  form_id: z.union([z.string(), z.number()]).optional(),
  submitted_at: z.string().optional(),
  lead_id: z.union([z.string(), z.number()]).optional(),
  google_lead_id: z.union([z.string(), z.number()]).optional(),
});

// Facebook Ads Field Schema
const FacebookFieldSchema = z.object({
  name: z.string(),
  values: z.array(z.string()).optional(),
});

// Facebook Ads Schema
export const FacebookAdsPayloadSchema = z.object({
  field_data: z.array(FacebookFieldSchema).optional(),
  campaign_name: z.string().optional(),
  ad_name: z.string().optional(),
  leadgen_id: z.union([z.string(), z.number()]).optional(),
  ad_id: z.union([z.string(), z.number()]).optional(),
  form_id: z.union([z.string(), z.number()]).optional(),
  page_id: z.union([z.string(), z.number()]).optional(),
  created_time: z.string().optional(),
  full_name: z.string().optional(),
  first_name: z.string().optional(),
  email: z.string().optional(),
  phone_number: z.string().optional(),
  company_name: z.string().optional(),
});

// WhatsApp Contact Schema
const WhatsAppContactSchema = z.object({
  profile: z
    .object({
      name: z.string().optional(),
    })
    .optional(),
  name: z.string().optional(),
  wa_id: z.string().optional(),
});

// WhatsApp Message Schema
const WhatsAppMessageSchema = z.object({
  id: z.string().optional(),
  from: z.string().optional(),
  timestamp: z.union([z.string(), z.number()]).optional(),
  type: z.string().optional(),
  text: z
    .object({
      body: z.string().optional(),
    })
    .optional(),
  body: z.string().optional(),
});

// WhatsApp Schema
export const WhatsAppPayloadSchema = z.object({
  contacts: z.array(WhatsAppContactSchema).optional(),
  contact: WhatsAppContactSchema.optional(),
  messages: z.array(WhatsAppMessageSchema).optional(),
  message: WhatsAppMessageSchema.optional(),
  phone: z.string().optional(),
  text: z.string().optional(),
  campaign: z.string().optional(),
  message_id: z.string().optional(),
});

// Generic Payload Schema (fallback)
export const GenericPayloadSchema = z.record(z.string(), z.any());

export type WebsiteFormPayload = z.infer<typeof WebsiteFormPayloadSchema>;
export type GoogleAdsPayload = z.infer<typeof GoogleAdsPayloadSchema>;
export type FacebookAdsPayload = z.infer<typeof FacebookAdsPayloadSchema>;
export type WhatsAppPayload = z.infer<typeof WhatsAppPayloadSchema>;
