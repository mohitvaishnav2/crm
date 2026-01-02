ALTER TABLE "crm"."leads" ADD COLUMN "search_vector" "tsvector";--> statement-breakpoint
CREATE INDEX "idx_leads_search_vector" ON "crm"."leads" USING gin ("search_vector");