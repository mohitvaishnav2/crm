import { Injectable, Logger } from '@nestjs/common';
import { NormalizedLeadPayload } from '../database/schema';
import { WebsiteFormPayloadSchema } from './schemas/payload-schemas';

// =============================================================================
// NORMALIZER SERVICE
// =============================================================================
// Transforms source-specific payloads into a standardized format.
//
// WHY NORMALIZE AT INGESTION TIME:
// 1. CRM Core receives consistent data regardless of source.
// 2. Source-specific parsing logic is isolated here.
// 3. Raw payload is preserved for debugging/audit.
// 4. Worker doesn't need to know about source formats.
// =============================================================================

type RawPayload = Record<string, any>;

@Injectable()
export class NormalizerService {
  private readonly logger = new Logger(NormalizerService.name);

  // ===========================================================================
  // MAIN NORMALIZER
  // ===========================================================================
  normalize(source: string, rawPayload: RawPayload): NormalizedLeadPayload {
    try {
      switch (source) {
        case 'website':
          return this.normalizeWebsiteForm(rawPayload);
        case 'google_ads':
          return this.normalizeGoogleAds(rawPayload);
        case 'facebook_ads':
          return this.normalizeFacebookAds(rawPayload);
        case 'whatsapp':
          return this.normalizeWhatsApp(rawPayload);
        default:
          this.logger.warn(
            `Unknown source: ${source}, using generic normalizer`,
          );
          return this.normalizeGeneric(rawPayload);
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(
        `Normalization failed for source ${source}: ${errorMessage}`,
      );
      // Fallback to generic normalizer on error
      return this.normalizeGeneric(rawPayload);
    }
  }

  // ===========================================================================
  // WEBSITE FORM NORMALIZER
  // ===========================================================================
  // Expected fields: name, email, phone, message, utm_*
  // ===========================================================================
  private normalizeWebsiteForm(payload: RawPayload): NormalizedLeadPayload {
    // Validate payload with Zod
    const validated = WebsiteFormPayloadSchema.parse(payload);

    return {
      name: String(
        validated.name || validated.fullName || validated.full_name || '',
      ),
      email: String(validated.email || validated.emailAddress || ''),
      phone:
        validated.phone || validated.phoneNumber || validated.phone_number
          ? String(
              validated.phone ||
                validated.phoneNumber ||
                validated.phone_number,
            )
          : undefined,
      message:
        validated.message || validated.inquiry || validated.comments
          ? String(validated.message || validated.inquiry || validated.comments)
          : undefined,
      source: 'website',
      campaign:
        validated.campaign || validated.form_name
          ? String(validated.campaign || validated.form_name)
          : undefined,
      medium: 'organic',
      utmSource:
        validated.utm_source || validated.utmSource
          ? String(validated.utm_source || validated.utmSource)
          : undefined,
      utmMedium:
        validated.utm_medium || validated.utmMedium
          ? String(validated.utm_medium || validated.utmMedium)
          : undefined,
      utmCampaign:
        validated.utm_campaign || validated.utmCampaign
          ? String(validated.utm_campaign || validated.utmCampaign)
          : undefined,
      utmTerm:
        validated.utm_term || validated.utmTerm
          ? String(validated.utm_term || validated.utmTerm)
          : undefined,
      utmContent:
        validated.utm_content || validated.utmContent
          ? String(validated.utm_content || validated.utmContent)
          : undefined,
      metadata: {
        formId: validated.form_id,
        pageUrl: validated.page_url,
        referrer: validated.referrer,
        userAgent: validated.user_agent,
      },
      externalId:
        validated.submission_id || validated.id
          ? String(validated.submission_id || validated.id)
          : undefined,
    };
  }

  // ===========================================================================
  // GOOGLE ADS LEAD FORM NORMALIZER
  // ===========================================================================
  // Google Ads Lead Form Extension format
  // Ref: https://developers.google.com/google-ads/api/docs/conversions/upload-leads
  // ===========================================================================
  private normalizeGoogleAds(payload: RawPayload): NormalizedLeadPayload {
    // Google Ads sends lead data in a specific format
    const leadData: unknown = payload.lead_form_submission_data || payload;

    return {
      name:
        this.extractGoogleAdsField(leadData, 'FULL_NAME') ||
        `${this.extractGoogleAdsField(leadData, 'FIRST_NAME') || ''} ${this.extractGoogleAdsField(leadData, 'LAST_NAME') || ''}`.trim(),
      email: this.extractGoogleAdsField(leadData, 'EMAIL') || '',
      phone: this.extractGoogleAdsField(leadData, 'PHONE_NUMBER'),
      message:
        this.extractGoogleAdsField(leadData, 'COMPANY_NAME') ||
        this.extractGoogleAdsField(leadData, 'WORK_EMAIL'),
      source: 'google_ads',
      campaign:
        payload.campaign_id || payload.campaign_name
          ? String(payload.campaign_id || payload.campaign_name)
          : undefined,
      medium: 'cpc',
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: payload.campaign_name
        ? String(payload.campaign_name)
        : undefined,
      metadata: {
        googleClickId: payload.gclid || payload.google_click_id,
        adGroupId: payload.ad_group_id,
        campaignId: payload.campaign_id,
        formId: payload.form_id,
        submittedAt: payload.submitted_at,
      },
      externalId:
        payload.lead_id || payload.google_lead_id
          ? String(payload.lead_id || payload.google_lead_id)
          : undefined,
    };
  }

  private extractGoogleAdsField(
    leadData: unknown,
    fieldType: string,
  ): string | undefined {
    // Google Ads sends fields as array of { type, value }
    if (Array.isArray(leadData)) {
      const field: unknown = leadData.find((f) => {
        if (typeof f === 'object' && f !== null) {
          const obj = f as Record<string, unknown>;
          return (
            ('type' in obj && obj.type === fieldType) ||
            ('key' in obj && obj.key === fieldType)
          );
        }
        return false;
      });
      const value: unknown =
        field && typeof field === 'object' && field !== null && 'value' in field
          ? (field as Record<string, unknown>).value
          : undefined;
      if (
        value != null &&
        (typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean')
      ) {
        return String(value);
      }
      return undefined;
    }
    // Or as direct object
    if (typeof leadData === 'object' && leadData !== null) {
      const obj = leadData as Record<string, unknown>;
      const value = obj[fieldType] || obj[fieldType.toLowerCase()];
      if (
        value != null &&
        (typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean')
      ) {
        return String(value);
      }
      return undefined;
    }
    return undefined;
  }

  // ===========================================================================
  // FACEBOOK ADS LEAD FORM NORMALIZER
  // ===========================================================================
  // Facebook Lead Ads webhook format
  // Ref: https://developers.facebook.com/docs/marketing-api/guides/lead-ads
  // ===========================================================================
  private normalizeFacebookAds(payload: RawPayload): NormalizedLeadPayload {
    const fieldData: unknown = payload.field_data || [];

    const getField = (name: string): string | undefined => {
      if (Array.isArray(fieldData)) {
        const field: unknown = fieldData.find((f) => {
          if (typeof f === 'object' && f !== null) {
            const obj = f as Record<string, unknown>;
            return 'name' in obj && obj.name === name;
          }
          return false;
        });
        if (
          field &&
          typeof field === 'object' &&
          field !== null &&
          'values' in field
        ) {
          const values: unknown = (field as Record<string, unknown>).values;
          if (Array.isArray(values) && values[0] != null) {
            return String(values[0]);
          }
        }
        return undefined;
      }
      return payload[name] != null ? String(payload[name]) : undefined;
    };

    return {
      name: getField('full_name') || getField('first_name') || '',
      email: getField('email') || '',
      phone: getField('phone_number'),
      message: getField('company_name'),
      source: 'facebook_ads',
      campaign:
        payload.campaign_name || payload.ad_name
          ? String(payload.campaign_name || payload.ad_name)
          : undefined,
      medium: 'social',
      utmSource: 'facebook',
      utmMedium: 'paid_social',
      utmCampaign: payload.campaign_name
        ? String(payload.campaign_name)
        : undefined,
      metadata: {
        leadgenId: payload.leadgen_id,
        adId: payload.ad_id,
        formId: payload.form_id,
        pageId: payload.page_id,
        createdTime: payload.created_time,
      },
      externalId: payload.leadgen_id ? String(payload.leadgen_id) : undefined,
    };
  }

  // ===========================================================================
  // WHATSAPP NORMALIZER
  // ===========================================================================
  // WhatsApp Business API / Cloud API format
  // ===========================================================================
  private normalizeWhatsApp(payload: RawPayload): NormalizedLeadPayload {
    const contactsArray: unknown = payload.contacts;
    const contact: unknown =
      (Array.isArray(contactsArray) && contactsArray[0]) ||
      payload.contact ||
      {};
    const messagesArray: unknown = payload.messages;
    const message: unknown =
      (Array.isArray(messagesArray) && messagesArray[0]) ||
      payload.message ||
      {};

    const contactObj =
      typeof contact === 'object' && contact !== null
        ? (contact as Record<string, unknown>)
        : {};
    const messageObj =
      typeof message === 'object' && message !== null
        ? (message as Record<string, unknown>)
        : {};
    const profileObj =
      typeof contactObj.profile === 'object' && contactObj.profile !== null
        ? (contactObj.profile as Record<string, unknown>)
        : {};
    const textObj =
      typeof messageObj.text === 'object' && messageObj.text !== null
        ? (messageObj.text as Record<string, unknown>)
        : {};

    const rawName = profileObj.name || contactObj.name || 'WhatsApp User';
    const name =
      typeof rawName === 'string' ||
      typeof rawName === 'number' ||
      typeof rawName === 'boolean'
        ? String(rawName)
        : 'WhatsApp User';

    return {
      name,
      email: '', // WhatsApp doesn't provide email
      phone:
        contactObj.wa_id || messageObj.from || payload.phone
          ? String(contactObj.wa_id || messageObj.from || payload.phone)
          : undefined,
      message:
        textObj.body || messageObj.body || payload.text
          ? String(textObj.body || messageObj.body || payload.text)
          : undefined,
      source: 'whatsapp',
      campaign: payload.campaign ? String(payload.campaign) : undefined,
      medium: 'messaging',
      utmSource: 'whatsapp',
      utmMedium: 'chat',
      metadata: {
        messageId: messageObj.id,
        timestamp: messageObj.timestamp,
        type: messageObj.type,
        waId: contactObj.wa_id,
      },
      externalId:
        messageObj.id || payload.message_id
          ? String(messageObj.id || payload.message_id)
          : undefined,
    };
  }

  // ===========================================================================
  // GENERIC NORMALIZER (Fallback)
  // ===========================================================================
  private normalizeGeneric(payload: RawPayload): NormalizedLeadPayload {
    return {
      name: String(
        payload.name || payload.fullName || payload.full_name || 'Unknown',
      ),
      email: String(payload.email || payload.emailAddress || ''),
      phone:
        payload.phone || payload.phoneNumber || payload.mobile
          ? String(payload.phone || payload.phoneNumber || payload.mobile)
          : undefined,
      message:
        payload.message || payload.description || payload.notes
          ? String(payload.message || payload.description || payload.notes)
          : undefined,
      source: String(payload.source || 'unknown'),
      campaign: payload.campaign ? String(payload.campaign) : undefined,
      medium: payload.medium ? String(payload.medium) : undefined,
      utmSource: payload.utm_source ? String(payload.utm_source) : undefined,
      utmMedium: payload.utm_medium ? String(payload.utm_medium) : undefined,
      utmCampaign: payload.utm_campaign
        ? String(payload.utm_campaign)
        : undefined,
      utmTerm: payload.utm_term ? String(payload.utm_term) : undefined,
      utmContent: payload.utm_content ? String(payload.utm_content) : undefined,
      metadata: { rawFields: Object.keys(payload) },
      externalId:
        payload.id || payload.external_id
          ? String(payload.id || payload.external_id)
          : undefined,
    };
  }
}
