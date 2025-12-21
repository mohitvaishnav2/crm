import {
  pgTable,
  serial,
  timestamp,
  varchar,
  text,
  jsonb,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// =============================================================================
// CRM DATABASE SCHEMA (SOURCE OF TRUTH)
// =============================================================================
// This is the ONLY place where business data lives.
// All data comes through CRM Core API - never direct writes.
// =============================================================================

// Users table - CRM users/agents
export const users = pgTable('users', {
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
export const leads = pgTable(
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

    // Contact Information
    name: varchar('name', { length: 255 }).notNull(),
    email: varchar('email', { length: 255 }).notNull(),
    phone: varchar('phone', { length: 50 }),
    message: text('message'),

    // Source Tracking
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

    // Timestamps
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    // Index for idempotency lookups
    uniqueIndex('idx_leads_idempotency').on(table.idempotencyKey),
    // Index for email-based deduplication
    index('idx_leads_email').on(table.email),
    // Index for source analytics
    index('idx_leads_source').on(table.source),
    // Index for status filtering
    index('idx_leads_status').on(table.status),
  ],
);

// =============================================================================
// LEAD ACTIVITIES
// =============================================================================
// Tracks all activities on a lead (calls, emails, notes, status changes).
// =============================================================================
export const leadActivities = pgTable('lead_activities', {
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
export const appointments = pgTable('appointments', {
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
