import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IngestionService } from '../ingestion/ingestion.service';
import { CrmClientService } from './crm-client.service';
import { IngestionRecord, NormalizedLeadPayload } from '../database/schema';

// =============================================================================
// BACKGROUND WORKER SERVICE
// =============================================================================
// Processes pending ingestion records and sends them to CRM Core.
//
// WHY THIS DESIGN AVOIDS BOTTLENECKS:
//
// 1. POLLING PATTERN:
//    - Runs on a schedule (every 10 seconds by default)
//    - Doesn't block the ingestion API
//    - Can be scaled horizontally (multiple workers with row locking)
//
// 2. BATCH PROCESSING:
//    - Processes records in batches (configurable size)
//    - Reduces database round-trips
//    - Limits memory usage
//
// 3. EXPONENTIAL BACKOFF:
//    - Failed records wait longer before retry
//    - Prevents hammering a failing CRM Core service
//    - Eventually moves to dead_letter for manual review
//
// 4. STATUS LOCKING:
//    - Records are marked 'processing' before work
//    - Prevents duplicate processing by parallel workers
//    - On failure, reverts to 'failed' for retry
//
// 5. INDEPENDENT FAILURES:
//    - One record failure doesn't affect others
//    - Each record tracked individually
//    - Partial batch success is preserved
// =============================================================================

@Injectable()
export class WorkerService implements OnModuleInit {
  private readonly logger = new Logger(WorkerService.name);
  private isProcessing = false;
  private readonly batchSize = 50; // Process 50 records at a time

  constructor(
    private readonly ingestionService: IngestionService,
    private readonly crmClient: CrmClientService,
  ) {}

  onModuleInit() {
    this.logger.log('🔧 Worker Service initialized');
    this.logger.log(`📦 Batch size: ${this.batchSize}`);
  }

  // ===========================================================================
  // SCHEDULED PROCESSING
  // ===========================================================================
  // Runs every 10 seconds to check for pending records.
  // The interval is short for low latency but the batch size controls throughput.
  // ===========================================================================
  @Cron(CronExpression.EVERY_10_SECONDS)
  async processPendingRecords() {
    // Prevent overlapping runs
    if (this.isProcessing) {
      this.logger.debug('Previous batch still processing, skipping...');
      return;
    }

    this.isProcessing = true;

    try {
      await this.processNextBatch();
    } catch (error) {
      this.logger.error('Error in batch processing:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  // ===========================================================================
  // BATCH PROCESSING
  // ===========================================================================
  private async processNextBatch(): Promise<void> {
    // Fetch pending records ready for processing
    const records = await this.ingestionService.findPendingRecords(
      this.batchSize,
    );

    if (records.length === 0) {
      return; // Nothing to process
    }

    this.logger.log(`📥 Processing batch of ${records.length} records`);

    // Process each record independently
    // Using Promise.allSettled ensures one failure doesn't affect others
    const results = await Promise.allSettled(
      records.map((record) => this.processRecord(record)),
    );

    // Log summary
    const succeeded = results.filter((r) => r.status === 'fulfilled').length;
    const failed = results.filter((r) => r.status === 'rejected').length;

    this.logger.log(
      `✅ Batch complete: ${succeeded} succeeded, ${failed} failed`,
    );
  }

  // ===========================================================================
  // SINGLE RECORD PROCESSING
  // ===========================================================================
  private async processRecord(record: IngestionRecord): Promise<void> {
    const startTime = Date.now();

    try {
      // Mark as processing (prevents duplicate processing)
      await this.ingestionService.markAsProcessing(record.id);

      // Get normalized payload
      const payload = record.normalizedPayload as NormalizedLeadPayload;

      if (!payload) {
        throw new Error('No normalized payload found');
      }

      // =========================================================================
      // CALL CRM CORE API
      // =========================================================================
      // This is the ONLY way data gets into CRM database.
      // No direct database writes - always through the API.
      // =========================================================================
      const crmResponse = await this.crmClient.createLead({
        // Idempotency key for CRM deduplication
        idempotencyKey: record.idempotencyKey,

        // Lead data
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        message: payload.message,

        // Source tracking
        source: payload.source,
        campaign: payload.campaign,
        medium: payload.medium,

        // UTM parameters
        utmSource: payload.utmSource,
        utmMedium: payload.utmMedium,
        utmCampaign: payload.utmCampaign,
        utmTerm: payload.utmTerm,
        utmContent: payload.utmContent,

        // Metadata
        metadata: payload.metadata,
        externalId: payload.externalId,

        // Ingestion reference (for tracing)
        ingestionRecordId: record.id,
      });

      // Mark as processed with CRM entity reference
      await this.ingestionService.markAsProcessed(
        record.id,
        crmResponse.id,
        'lead',
      );

      const duration = Date.now() - startTime;
      this.logger.debug(
        `✓ Record ${record.id} -> CRM Lead ${crmResponse.id} (${duration}ms)`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      // Mark as failed with retry info
      await this.ingestionService.markAsFailed(
        record.id,
        errorMessage,
        record.retryCount,
        record.maxRetries,
      );

      const duration = Date.now() - startTime;
      this.logger.warn(
        `✗ Record ${record.id} failed (attempt ${record.retryCount + 1}/${record.maxRetries}): ${errorMessage} (${duration}ms)`,
      );
    }
  }

  // ===========================================================================
  // MANUAL TRIGGER (for testing/debugging)
  // ===========================================================================
  async triggerProcessing(): Promise<{ processed: number }> {
    if (this.isProcessing) {
      return { processed: 0 };
    }

    this.isProcessing = true;
    try {
      await this.processNextBatch();
      return { processed: this.batchSize };
    } finally {
      this.isProcessing = false;
    }
  }
}
