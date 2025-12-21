import { Module, Global } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

export const INGESTION_DB_CONNECTION = 'INGESTION_DB_CONNECTION';

// =============================================================================
// INGESTION DATABASE MODULE
// =============================================================================
// Connects to the INGESTION database (separate from the CRM database).
// Both databases are on the same PostgreSQL instance but different databases.
// =============================================================================

@Global()
@Module({
  providers: [
    {
      provide: INGESTION_DB_CONNECTION,
      useFactory: () => {
        const connectionString =
          process.env.INGESTION_DATABASE_URL ||
          'postgresql://postgres:postgres@localhost:5432/ingestion';

        // Configure for high-throughput writes
        const client = postgres(connectionString, {
          max: 20, // Connection pool size
          idle_timeout: 20,
          connect_timeout: 10,
        });

        return drizzle(client, { schema });
      },
    },
  ],
  exports: [INGESTION_DB_CONNECTION],
})
export class DatabaseModule {}
