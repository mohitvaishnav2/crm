import { Inject, Injectable, Logger } from '@nestjs/common';
import { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { eq, and, lte, or, isNull } from 'drizzle-orm';
import { INGESTION_DB_CONNECTION } from '../database/database.module';
import * as schema from '../database/schema';
import { IngestionRecord } from '../database/schema';
import { IngestDataDto } from './dto/ingest-data.dto';
import { NormalizerService } from './normalizer.service';
import { uuidv7 } from 'uuidv7';

// =============================================================================
// INGESTION SERVICE
// =============================================================================
// Handles the fast-write path for incoming data.
//
// KEY DESIGN DECISIONS:
// 1. IMMEDIATE RESPONSE: Returns success as soon as data is written to
//    ingestion DB - doesn't wait for CRM processing.
// 2. IDEMPOTENCY: Generates unique keys to prevent duplicate records.
// 3. NORMALIZATION: Transforms source-specific formats into standard schema.
// =============================================================================

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);

  constructor(
    @Inject(INGESTION_DB_CONNECTION)
    private readonly db: PostgresJsDatabase<typeof schema>,
    private readonly normalizer: NormalizerService,
  ) {}

  // ===========================================================================
  // INGEST DATA
  // ===========================================================================
  // Main entry point for all incoming data.
  // Returns immediately after writing to ingestion DB.
  // ===========================================================================
  async ingest(
    dto: IngestDataDto,
  ): Promise<{ id: number; idempotencyKey: string }> {
    // Generate idempotency key if not provided
    const idempotencyKey =
      dto.idempotencyKey || this.generateIdempotencyKey(dto);

    // Check if this record already exists (idempotency check)
    const existing = await this.findByIdempotencyKey(idempotencyKey);
    if (existing) {
      this.logger.log(`Duplicate record detected: ${idempotencyKey}`);
      return { id: existing.id, idempotencyKey };
    }

    // Normalize the payload based on source
    const normalizedPayload = this.normalizer.normalize(
      dto.source,
      dto.payload,
    );

    // Insert into ingestion database
    const [record] = await this.db
      .insert(schema.ingestionRecords)
      .values({
        idempotencyKey,
        source: dto.source,
        rawPayload: dto.payload,
        normalizedPayload,
        status: 'pending',
        retryCount: 0,
        nextRetryAt: new Date(), // Ready for immediate processing
      })
      .returning();

    this.logger.log(`Ingested record ${record.id} from ${dto.source}`);

    return { id: record.id, idempotencyKey };
  }

  // ===========================================================================
  // IDEMPOTENCY KEY GENERATION
  // ===========================================================================
  // Creates a unique key based on source + UUIDv7 (time-ordered) or external ID.
  // UUIDv7 provides better performance than SHA256 and is lexicographically sortable.
  // If the external source provides an ID, use it for better deduplication.
  // ===========================================================================
  private generateIdempotencyKey(dto: IngestDataDto): string {
    // If external system provides an ID, use it
    if (dto.payload.externalId || dto.payload.lead_id || dto.payload.id) {
      const externalId = String(
        dto.payload.externalId || dto.payload.lead_id || dto.payload.id,
      );
      return `${dto.source}:${externalId}`;
    }

    // Otherwise, generate a time-ordered UUIDv7
    // UUIDv7 is sortable by creation time and universally unique
    const uuid = uuidv7();
    return `${dto.source}:${uuid}`;
  }

  // ===========================================================================
  // QUERY METHODS
  // ===========================================================================
  async findByIdempotencyKey(key: string): Promise<IngestionRecord | null> {
    const [record] = await this.db
      .select()
      .from(schema.ingestionRecords)
      .where(eq(schema.ingestionRecords.idempotencyKey, key));

    return record || null;
  }

  async findPendingRecords(limit: number = 100): Promise<IngestionRecord[]> {
    const now = new Date();

    // Find records that are:
    // 1. Status is 'pending' or 'failed'
    // 2. nextRetryAt is in the past (or null for immediate processing)
    return this.db
      .select()
      .from(schema.ingestionRecords)
      .where(
        and(
          or(
            eq(schema.ingestionRecords.status, 'pending'),
            eq(schema.ingestionRecords.status, 'failed'),
          ),
          or(
            lte(schema.ingestionRecords.nextRetryAt, now),
            isNull(schema.ingestionRecords.nextRetryAt),
          ),
        ),
      )
      .limit(limit);
  }

  // ===========================================================================
  // STATUS UPDATE METHODS (Used by Worker)
  // ===========================================================================
  async markAsProcessing(id: number): Promise<void> {
    await this.db
      .update(schema.ingestionRecords)
      .set({
        status: 'processing',
        updatedAt: new Date(),
      })
      .where(eq(schema.ingestionRecords.id, id));
  }

  async markAsProcessed(
    id: number,
    crmEntityId: number,
    crmEntityType: string,
  ): Promise<void> {
    await this.db
      .update(schema.ingestionRecords)
      .set({
        status: 'processed',
        crmEntityId,
        crmEntityType,
        processedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(schema.ingestionRecords.id, id));
  }

  async markAsFailed(
    id: number,
    error: string,
    retryCount: number,
    maxRetries: number,
  ): Promise<void> {
    const newRetryCount = retryCount + 1;
    const isDeadLetter = newRetryCount >= maxRetries;

    // Exponential backoff: 1min, 2min, 4min, 8min, 16min...
    const backoffMs = Math.pow(2, newRetryCount) * 60 * 1000;
    const nextRetryAt = new Date(Date.now() + backoffMs);

    await this.db
      .update(schema.ingestionRecords)
      .set({
        status: isDeadLetter ? 'dead_letter' : 'failed',
        retryCount: newRetryCount,
        nextRetryAt: isDeadLetter ? null : nextRetryAt,
        lastError: error,
        updatedAt: new Date(),
      })
      .where(eq(schema.ingestionRecords.id, id));
  }

  // ===========================================================================
  // ANALYTICS METHODS
  // ===========================================================================
  async getStats(): Promise<Record<string, number>> {
    const records = await this.db.select().from(schema.ingestionRecords);

    const stats = {
      total: records.length,
      pending: 0,
      processing: 0,
      processed: 0,
      failed: 0,
      dead_letter: 0,
    };

    for (const record of records) {
      const status = record.status as keyof typeof stats;
      if (status in stats) {
        stats[status]++;
      }
    }

    return stats;
  }
}
