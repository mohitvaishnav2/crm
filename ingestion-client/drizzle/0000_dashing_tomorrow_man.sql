CREATE SCHEMA "ingestion";
--> statement-breakpoint
CREATE TABLE "ingestion"."ingestion_records" (
	"id" serial PRIMARY KEY NOT NULL,
	"idempotency_key" varchar(255) NOT NULL,
	"source" varchar(100) NOT NULL,
	"raw_payload" jsonb NOT NULL,
	"normalized_payload" jsonb,
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"retry_count" integer DEFAULT 0 NOT NULL,
	"max_retries" integer DEFAULT 5 NOT NULL,
	"next_retry_at" timestamp,
	"last_error" text,
	"crm_entity_id" integer,
	"crm_entity_type" varchar(50),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"processed_at" timestamp,
	CONSTRAINT "ingestion_records_idempotency_key_unique" UNIQUE("idempotency_key")
);
--> statement-breakpoint
CREATE INDEX "idx_status_next_retry" ON "ingestion"."ingestion_records" USING btree ("status","next_retry_at");--> statement-breakpoint
CREATE INDEX "idx_source_created" ON "ingestion"."ingestion_records" USING btree ("source","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_idempotency_key" ON "ingestion"."ingestion_records" USING btree ("idempotency_key");