import {
  pgSchema,
  serial,
  timestamp,
  varchar,
  text,
  jsonb,
  integer,
  index,
  uniqueIndex,
  boolean,
  date,
  customType,
} from 'drizzle-orm/pg-core';

export const crmSchema = pgSchema('crm');

// =============================================================================
// CRM DATABASE SCHEMA (SOURCE OF TRUTH)
// =============================================================================
// This is the ONLY place where business data lives.
// All data comes through CRM Core API - never direct writes.
// =============================================================================

// Users table - CRM users/agents
export const users = crmSchema.table('users', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// =============================================================================
// LEADS TABLE
// =============================================================================
// Stores validated leads from all sources.
// This is the canonical lead record after business logic validation.
// =============================================================================
export const leads = crmSchema.table(
  'leads',
  {
    id: serial('id').primaryKey(),

    // ===========================================================================
    // IDEMPOTENCY KEY
    // ===========================================================================
    // Prevents duplicate leads from being created.
    // Same key = same lead (return existing instead of creating new).
    // Format: "source:external_id" or "source:uuidv7" from ingestion service.
    // ===========================================================================
    idempotencyKey: varchar('idempotency_key', { length: 255 }).unique(),

    // ===========================================================================
    // PERSONAL INFORMATION
    // ===========================================================================
    // NOTE: Made nullable for backward compatibility with existing ingestion sources
    // Validation should be enforced at the API/DTO level, not database level
    // ===========================================================================
    firstName: varchar('first_name', { length: 255 }),
    lastName: varchar('last_name', { length: 255 }),
    uhid: varchar('uhid', { length: 100 }).unique(), // Auto-generated unique health ID
    email: varchar('email', { length: 255 }).notNull(),
    address: text('address'),
    city: varchar('city', { length: 100 }),
    state: varchar('state', { length: 100 }),

    // ===========================================================================
    // CONTACT INFORMATION
    // ===========================================================================
    contactNumber: varchar('contact_number', { length: 20 }), // Min 10 digits
    isWhatsAppSameAsContact: boolean('is_whatsapp_same_as_contact').default(false),
    alternatePhoneNumber: varchar('alternate_phone_number', { length: 20 }),
    isAlternateWhatsApp: boolean('is_alternate_whatsapp').default(false),

    // ===========================================================================
    // DEMOGRAPHIC INFORMATION
    // ===========================================================================
    gender: varchar('gender', { length: 20 }), // 'Male', 'Female', 'Other', 'NA'
    age: integer('age'), // NA for organisation
    dob: date('dob'), // Date of birth, NA for organisation

    // ===========================================================================
    // LEAD SOURCE & TRACKING
    // ===========================================================================
    leadSource: varchar('lead_source', { length: 100 }), // Consultant, GP's, Ambulance, PCR, etc.
    referredBy: varchar('referred_by', { length: 255 }),
    leadStage: varchar('lead_stage', { length: 50 }).default('prospect'), // prospect, qualified_lead, follow_up, feedback, unqualified_lead, converted, appointment_booked
    
    // ===========================================================================
    // PATIENT INFORMATION
    // ===========================================================================
    patientType: varchar('patient_type', { length: 50 }), // 'OPD', 'IPD'
    visitType: varchar('visit_type', { length: 50 }), // 'New Visit', 'Re-Visit', 'Patient details'
    speciality: varchar('speciality', { length: 255 }), // 'INTERNAL MEDICINE & RHEUMATOLOGY', etc.
    disease: varchar('disease', { length: 255 }),
    category: varchar('category', { length: 100 }),

    // ===========================================================================
    // ADDITIONAL INFORMATION
    // ===========================================================================
    notes: text('notes'),
    invitationCode: varchar('invitation_code', { length: 100 }),
    willingToFillLGF: varchar('willing_to_fill_lgf', { length: 10 }), // 'Yes', 'No'
    tpa: varchar('tpa', { length: 10 }), // 'Yes', 'No' (Third Party Administrator)

    // ===========================================================================
    // DOCUMENT UPLOADS
    // ===========================================================================
    // Store file paths or URLs as JSON array
    documents: jsonb('documents'), // [{type: 'prescription'|'consultation_note'|'referral_letter', url: '...', uploadedAt: '...'}]

    // ===========================================================================
    // LEGACY FIELDS (for backward compatibility)
    // ===========================================================================
    name: varchar('name', { length: 255 }), // Computed from firstName + lastName
    phone: varchar('phone', { length: 50 }), // Alias for contactNumber
    message: text('message'),

    // Source Tracking (UTM & Campaign)
    source: varchar('source', { length: 100 }), // 'google_ads', 'facebook_ads', 'website', 'whatsapp'
    campaign: varchar('campaign', { length: 255 }),
    medium: varchar('medium', { length: 100 }),

    // UTM Parameters
    utmSource: varchar('utm_source', { length: 255 }),
    utmMedium: varchar('utm_medium', { length: 255 }),
    utmCampaign: varchar('utm_campaign', { length: 255 }),
    utmTerm: varchar('utm_term', { length: 255 }),
    utmContent: varchar('utm_content', { length: 255 }),

    // Additional Data
    metadata: jsonb('metadata'),
    externalId: varchar('external_id', { length: 255 }), // ID from external system

    // ===========================================================================
    // INGESTION TRACKING
    // ===========================================================================
    // Reference back to ingestion record for debugging/audit.
    // ===========================================================================
    ingestionRecordId: integer('ingestion_record_id'),

    // Lead Status & Workflow
    status: varchar('status', { length: 50 }).default('new').notNull(),
    assignedToId: integer('assigned_to_id'), // FK to users

    // ===========================================================================
    // SEARCH
    // ===========================================================================
    searchVector: customType<{ data: string }>({
      dataType: () => 'tsvector',
    })('search_vector'),

    // Timestamps
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    // Index for idempotency lookups
    uniqueIndex('idx_leads_idempotency').on(table.idempotencyKey),
    // Index for UHID lookups
    uniqueIndex('idx_leads_uhid').on(table.uhid),
    // Index for email-based deduplication
    index('idx_leads_email').on(table.email),
    // Index for contact number lookups
    index('idx_leads_contact_number').on(table.contactNumber),
    // Index for source analytics
    index('idx_leads_source').on(table.source),
    // Index for lead source
    index('idx_leads_lead_source').on(table.leadSource),
    // Index for lead stage
    index('idx_leads_lead_stage').on(table.leadStage),
    // Index for status filtering
    index('idx_leads_status').on(table.status),
    // Index for city filtering
    index('idx_leads_city').on(table.city),
    // Index for state filtering
    index('idx_leads_state').on(table.state),
    // Index for full text search
    index('idx_leads_search_vector').using('gin', table.searchVector),
  ],
);

// =============================================================================
// LEAD ACTIVITIES
// =============================================================================
// Tracks all activities on a lead (calls, emails, notes, status changes).
// =============================================================================
export const leadActivities = crmSchema.table('lead_activities', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id').notNull(), // FK to leads
  userId: integer('user_id'), // FK to users (who performed the action)
  activityType: varchar('activity_type', { length: 50 }).notNull(), // 'call', 'email', 'note', 'status_change'
  description: text('description'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// =============================================================================
// APPOINTMENTS
// =============================================================================
// Scheduled appointments with leads.
// =============================================================================
export const appointments = crmSchema.table('appointments', {
  id: serial('id').primaryKey(),
  leadId: integer('lead_id').notNull(), // FK to leads
  userId: integer('user_id'), // FK to users (assigned agent)
  scheduledAt: timestamp('scheduled_at').notNull(),
  duration: integer('duration').default(30), // minutes
  type: varchar('type', { length: 50 }), // 'consultation', 'follow_up', 'procedure'
  status: varchar('status', { length: 50 }).default('scheduled'), // 'scheduled', 'completed', 'cancelled', 'no_show'
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Type exports
export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type LeadActivity = typeof leadActivities.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
