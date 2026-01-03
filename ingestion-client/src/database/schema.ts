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
} from 'drizzle-orm/pg-core';

// =============================================================================
// INGESTION DATABASE SCHEMA
// =============================================================================
// This database is a HIGH-THROUGHPUT STAGING AREA for incoming data.
//
// WHY THIS DESIGN AVOIDS BOTTLENECKS:
// 1. FAST WRITES: Incoming requests write here immediately without waiting
//    for CRM business logic (validation, deduplication, enrichment).
// 2. DECOUPLED PROCESSING: The worker processes records asynchronously,
//    so slow CRM operations don't block the API.
// 3. RETRY SAFETY: Failed records stay in the queue with retry counts,
//    ensuring no data loss during CRM downtime.
// 4. IDEMPOTENCY: The idempotency_key prevents duplicate processing
//    even if the same request is sent multiple times.
// 5. APPEND-ONLY: We never update raw_payload - only status changes,
//    preserving audit trail and enabling fast sequential writes.
// =============================================================================



export const ingestionSchema = pgSchema('ingestion');

/**
 * Ingestion Records Table
 *
 * Stores all incoming data from external sources before processing.
 * This is NOT a source of truth - just a processing queue.
 */
export const ingestionRecords = ingestionSchema.table(
  'ingestion_records',
  {
    id: serial('id').primaryKey(),

    // ==========================================================================
    // IDEMPOTENCY KEY
    // ==========================================================================
    // Unique identifier to prevent duplicate processing.
    // Now using UUIDv7 format: source + UUIDv7 or source + external_id
    // Example: "google_ads:lead_12345" or "website:01932c3e-8b2a-7890-b123-456789abcdef"
    // ==========================================================================
    idempotencyKey: varchar('idempotency_key', { length: 255 })
      .notNull()
      .unique(),

    // ==========================================================================
    // SOURCE IDENTIFICATION
    // ==========================================================================
    // Where the data came from - used for routing and analytics.
    // Values: 'website', 'google_ads', 'facebook_ads', 'whatsapp', etc.
    // ==========================================================================
    source: varchar('source', { length: 100 }).notNull(),

    // ==========================================================================
    // RAW PAYLOAD (IMMUTABLE)
    // ==========================================================================
    // The exact data received from the external source.
    // NEVER modified after insertion - this is your audit trail.
    // Stored as JSONB for flexible schema per source.
    // ==========================================================================
    rawPayload: jsonb('raw_payload').notNull(),

    // ==========================================================================
    // NORMALIZED PAYLOAD
    // ==========================================================================
    // Transformed data ready for CRM consumption.
    // Follows a consistent schema regardless of source.
    // Created during ingestion by source-specific normalizers.
    // ==========================================================================
    normalizedPayload: jsonb('normalized_payload'),

    // ==========================================================================
    // PROCESSING STATUS
    // ==========================================================================
    // Tracks the lifecycle of this record:
    // - 'pending': Waiting to be processed by worker
    // - 'processing': Currently being processed (prevents double-processing)
    // - 'processed': Successfully sent to CRM Core
    // - 'failed': Processing failed, eligible for retry
    // - 'dead_letter': Exceeded max retries, requires manual intervention
    // ==========================================================================
    status: varchar('status', { length: 50 }).default('pending').notNull(),

    // ==========================================================================
    // RETRY MECHANISM
    // ==========================================================================
    // Exponential backoff: retry_delay = base_delay * 2^retry_count
    // Max retries configurable (default: 5)
    // After max retries, moved to 'dead_letter' status
    // ==========================================================================
    retryCount: integer('retry_count').default(0).notNull(),
    maxRetries: integer('max_retries').default(5).notNull(),
    nextRetryAt: timestamp('next_retry_at'),

    // ==========================================================================
    // ERROR TRACKING
    // ==========================================================================
    // Stores the last error message for debugging.
    // Updated on each failed attempt.
    // ==========================================================================
    lastError: text('last_error'),

    // ==========================================================================
    // CRM REFERENCE
    // ==========================================================================
    // After successful processing, stores the CRM entity ID.
    // Used for tracking and potential reconciliation.
    // ==========================================================================
    crmEntityId: integer('crm_entity_id'),
    crmEntityType: varchar('crm_entity_type', { length: 50 }), // 'lead', 'appointment', etc.

    // ==========================================================================
    // TIMESTAMPS
    // ==========================================================================
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    processedAt: timestamp('processed_at'),
  },
  (table) => [
    // Index for worker queries: find pending records efficiently
    index('idx_status_next_retry').on(table.status, table.nextRetryAt),
    // Index for source-based analytics and debugging
    index('idx_source_created').on(table.source, table.createdAt),
    // Unique constraint on idempotency key
    uniqueIndex('idx_idempotency_key').on(table.idempotencyKey),
  ],
);

// Type exports for TypeScript
export type IngestionRecord = typeof ingestionRecords.$inferSelect;
export type NewIngestionRecord = typeof ingestionRecords.$inferInsert;

// =============================================================================
// NORMALIZED PAYLOAD INTERFACE
// =============================================================================
// This is the standardized format that all sources normalize to.
// CRM Core expects this exact structure.
// =============================================================================
export interface NormalizedLeadPayload {
  // Contact Information
  name: string;
  email: string;
  phone?: string;

  // Lead Details
  message?: string;

  // Source Tracking
  source: string;
  campaign?: string;
  medium?: string;

  // UTM Parameters
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;

  // Additional Data
  metadata?: Record<string, unknown>;

  // External Reference (for deduplication)
  externalId?: string;
}
