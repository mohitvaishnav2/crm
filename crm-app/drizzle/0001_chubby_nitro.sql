CREATE SCHEMA "crm";
--> statement-breakpoint
CREATE TABLE "crm"."appointments" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" integer NOT NULL,
	"user_id" integer,
	"scheduled_at" timestamp NOT NULL,
	"duration" integer DEFAULT 30,
	"type" varchar(50),
	"status" varchar(50) DEFAULT 'scheduled',
	"notes" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm"."lead_activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"lead_id" integer NOT NULL,
	"user_id" integer,
	"activity_type" varchar(50) NOT NULL,
	"description" text,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm"."leads" (
	"id" serial PRIMARY KEY NOT NULL,
	"idempotency_key" varchar(255),
	"first_name" varchar(255),
	"last_name" varchar(255),
	"uhid" varchar(100),
	"email" varchar(255) NOT NULL,
	"address" text,
	"city" varchar(100),
	"state" varchar(100),
	"contact_number" varchar(20),
	"is_whatsapp_same_as_contact" boolean DEFAULT false,
	"alternate_phone_number" varchar(20),
	"is_alternate_whatsapp" boolean DEFAULT false,
	"gender" varchar(20),
	"age" integer,
	"dob" date,
	"lead_source" varchar(100),
	"referred_by" varchar(255),
	"lead_stage" varchar(50) DEFAULT 'prospect',
	"patient_type" varchar(50),
	"visit_type" varchar(50),
	"speciality" varchar(255),
	"disease" varchar(255),
	"category" varchar(100),
	"notes" text,
	"invitation_code" varchar(100),
	"willing_to_fill_lgf" varchar(10),
	"tpa" varchar(10),
	"documents" jsonb,
	"name" varchar(255),
	"phone" varchar(50),
	"message" text,
	"source" varchar(100),
	"campaign" varchar(255),
	"medium" varchar(100),
	"utm_source" varchar(255),
	"utm_medium" varchar(255),
	"utm_campaign" varchar(255),
	"utm_term" varchar(255),
	"utm_content" varchar(255),
	"metadata" jsonb,
	"external_id" varchar(255),
	"ingestion_record_id" integer,
	"status" varchar(50) DEFAULT 'new' NOT NULL,
	"assigned_to_id" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "leads_idempotency_key_unique" UNIQUE("idempotency_key"),
	CONSTRAINT "leads_uhid_unique" UNIQUE("uhid")
);
--> statement-breakpoint
CREATE TABLE "crm"."users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"email" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
DROP TABLE "appointments" CASCADE;--> statement-breakpoint
DROP TABLE "lead_activities" CASCADE;--> statement-breakpoint
DROP TABLE "leads" CASCADE;--> statement-breakpoint
DROP TABLE "users" CASCADE;--> statement-breakpoint
CREATE UNIQUE INDEX "idx_leads_idempotency" ON "crm"."leads" USING btree ("idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_leads_uhid" ON "crm"."leads" USING btree ("uhid");--> statement-breakpoint
CREATE INDEX "idx_leads_email" ON "crm"."leads" USING btree ("email");--> statement-breakpoint
CREATE INDEX "idx_leads_contact_number" ON "crm"."leads" USING btree ("contact_number");--> statement-breakpoint
CREATE INDEX "idx_leads_source" ON "crm"."leads" USING btree ("source");--> statement-breakpoint
CREATE INDEX "idx_leads_lead_source" ON "crm"."leads" USING btree ("lead_source");--> statement-breakpoint
CREATE INDEX "idx_leads_lead_stage" ON "crm"."leads" USING btree ("lead_stage");--> statement-breakpoint
CREATE INDEX "idx_leads_status" ON "crm"."leads" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_leads_city" ON "crm"."leads" USING btree ("city");--> statement-breakpoint
CREATE INDEX "idx_leads_state" ON "crm"."leads" USING btree ("state");