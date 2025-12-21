import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { DatabaseModule } from './database/database.module';
import { IngestionModule } from './ingestion/ingestion.module';
import { WorkerModule } from './worker/worker.module';

// =============================================================================
// INGESTION SERVICE - APP MODULE
// =============================================================================
// This service handles HIGH-THROUGHPUT data ingestion from external sources.
//
// ARCHITECTURE:
// ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
// │  External Data  │────▶│ Ingestion API   │────▶│ Ingestion DB    │
// │  (Ads/Forms)    │     │ (Fast Write)    │     │ (Staging)       │
// └─────────────────┘     └─────────────────┘     └────────┬────────┘
//                                                          │
//                         ┌─────────────────┐              │
//                         │ Background      │◀─────────────┘
//                         │ Worker          │
//                         └────────┬────────┘
//                                  │
//                         ┌────────▼────────┐     ┌─────────────────┐
//                         │ CRM Core API    │────▶│ CRM Database    │
//                         │ (Internal)      │     │ (Source of Truth)│
//                         └─────────────────┘     └─────────────────┘
//
// WHY TWO DATABASES:
// 1. Ingestion DB: Optimized for fast writes, append-only, no complex joins
// 2. CRM DB: Optimized for business queries, complex relationships, transactions
//
// WHY THIS AVOIDS BOTTLENECKS:
// 1. External requests never wait for CRM business logic
// 2. Worker processes asynchronously with retry/backoff
// 3. CRM Core can scale independently of ingestion
// 4. Ingestion DB can be a simple key-value store if needed
// =============================================================================

@Module({
  imports: [
    // Enable scheduled tasks for worker polling
    ScheduleModule.forRoot(),

    // Database connection (Ingestion DB - port 5433)
    DatabaseModule,

    // Ingestion endpoints (receives external data)
    IngestionModule,

    // Background worker (processes and sends to CRM)
    WorkerModule,
  ],
})
export class AppModule {}
