# Hospital CRM System - Architecture

## Overview

This is a two-service architecture designed for high-throughput lead ingestion with a CRM backend.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              EXTERNAL SOURCES                                │
│    Website Forms    │    Google Ads    │    Facebook Ads    │    WhatsApp   │
└─────────┬───────────┴────────┬─────────┴─────────┬──────────┴───────┬───────┘
          │                    │                   │                  │
          ▼                    ▼                   ▼                  ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         INGESTION SERVICE (:3001)                            │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  /ingest/webhook/website                                            │    │
│  │  /ingest/webhook/google-ads                                         │    │
│  │  /ingest/webhook/facebook-ads                                       │    │
│  │  /ingest/webhook/whatsapp                                           │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                    │                                         │
│                                    ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                     INGESTION DATABASE (:5433)                       │    │
│  │  • ingestion_records table                                          │    │
│  │  • Append-only, fast writes                                         │    │
│  │  • NOT source of truth                                              │    │
│  └────────────────────────────────┬────────────────────────────────────┘    │
│                                    │                                         │
│  ┌─────────────────────────────────▼────────────────────────────────────┐   │
│  │                      BACKGROUND WORKER                                │   │
│  │  • Polls for pending records (every 10 seconds)                      │   │
│  │  • Processes in batches (50 records)                                 │   │
│  │  • Exponential backoff on failure                                    │   │
│  │  • Marks records as processed/failed                                 │   │
│  └────────────────────────────────┬────────────────────────────────────┘    │
└───────────────────────────────────┼─────────────────────────────────────────┘
                                    │
                                    │ HTTP (Internal API)
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                          CRM CORE SERVICE (:3000)                            │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  Internal API: POST /internal/leads                                  │    │
│  │  • Validates & deduplicates                                         │    │
│  │  • Enforces idempotency                                             │    │
│  │  • Applies business logic                                           │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  Public API: /leads                                                  │    │
│  │  • CRUD operations                                                  │    │
│  │  • Status management                                                │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                    │                                         │
│                                    ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      CRM DATABASE (:5432)                            │    │
│  │  • leads, users, appointments, activities                           │    │
│  │  • SINGLE SOURCE OF TRUTH                                           │    │
│  │  • Complex queries & relationships                                  │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Why This Architecture?

### 1. Decoupled Ingestion (Avoids Bottlenecks)
- External sources get immediate 202 Accepted response
- No waiting for CRM business logic (validation, deduplication)
- Ingestion DB is optimized for fast sequential writes

### 2. Reliable Processing (No Data Loss)
- All data is persisted before processing
- Failed records are retried with exponential backoff
- Dead letter queue for manual intervention

### 3. Idempotency (No Duplicates)
- Every record has a unique idempotency key
- Same request multiple times = same result
- Safe to retry on network failures

### 4. One-Way Data Flow (Clear Ownership)
- Data flows: External → Ingestion → CRM
- No bidirectional sync
- CRM is the single source of truth

## Services

### Ingestion Service (Port 3001)

**Responsibilities:**
- Receive webhooks from external sources
- Normalize different payload formats
- Store in ingestion database
- Process records via background worker

**Endpoints:**
```
POST /ingest                      # Generic ingestion
POST /ingest/webhook/website      # Website forms
POST /ingest/webhook/google-ads   # Google Ads Lead Forms
POST /ingest/webhook/facebook-ads # Facebook Lead Ads
POST /ingest/webhook/whatsapp     # WhatsApp messages
GET  /ingest/stats                # Processing statistics
GET  /ingest/health               # Health check
```

### CRM Core Service (Port 3000)

**Responsibilities:**
- Own all business logic
- Validate and deduplicate leads
- Manage lead lifecycle
- Store canonical data

**Endpoints:**
```
# Internal (for Ingestion Worker)
POST /internal/leads              # Create lead from ingestion

# Public API
GET    /leads                     # List all leads
POST   /leads                     # Create lead directly
GET    /leads/:id                 # Get lead by ID
PATCH  /leads/:id                 # Update lead
DELETE /leads/:id                 # Delete lead
PATCH  /leads/:id/status          # Update lead status
GET    /leads/by-source           # Filter by source
GET    /leads/by-campaign         # Filter by campaign
GET    /health                    # Health check
```

## Databases

### Ingestion Database (Port 5433)

```sql
CREATE TABLE ingestion_records (
  id SERIAL PRIMARY KEY,
  idempotency_key VARCHAR(512) UNIQUE NOT NULL,
  source VARCHAR(100) NOT NULL,
  raw_payload JSONB NOT NULL,
  normalized_payload JSONB,
  status VARCHAR(50) DEFAULT 'pending',
  retry_count INTEGER DEFAULT 0,
  max_retries INTEGER DEFAULT 5,
  next_retry_at TIMESTAMP,
  last_error TEXT,
  crm_entity_id INTEGER,
  crm_entity_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  processed_at TIMESTAMP
);
```

### CRM Database (Port 5432)

```sql
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  idempotency_key VARCHAR(512) UNIQUE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  message TEXT,
  source VARCHAR(100),
  campaign VARCHAR(255),
  medium VARCHAR(100),
  utm_source VARCHAR(255),
  utm_medium VARCHAR(255),
  utm_campaign VARCHAR(255),
  utm_term VARCHAR(255),
  utm_content VARCHAR(255),
  metadata JSONB,
  external_id VARCHAR(255),
  ingestion_record_id INTEGER,
  status VARCHAR(50) DEFAULT 'new',
  assigned_to_id INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

## Quick Start

### 1. Start Databases
```bash
docker-compose up -d
```

### 2. Start CRM Core Service
```bash
cd crm-app
pnpm install
pnpm db:push  # Apply schema
pnpm start:dev
```

### 3. Start Ingestion Service
```bash
cd ingestion-client
pnpm install
pnpm db:push  # Apply schema
pnpm start:dev
```

### 4. Test the Flow

**Send a test lead:**
```bash
curl -X POST http://localhost:3001/ingest/webhook/website \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "message": "I need a consultation",
    "utm_source": "google",
    "utm_campaign": "summer_promo"
  }'
```

**Check ingestion stats:**
```bash
curl http://localhost:3001/ingest/stats
```

**View leads in CRM:**
```bash
curl http://localhost:3000/leads
```

## Environment Variables

### Ingestion Service
```env
INGESTION_PORT=3001
INGESTION_DATABASE_URL=postgresql://postgres:postgres@localhost:5433/ingestion
CRM_CORE_URL=http://localhost:3000
INTERNAL_API_KEY=your-secret-key
```

### CRM Core Service
```env
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/crm
INTERNAL_API_KEY=your-secret-key
```

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Two databases | Ingestion optimized for writes, CRM for business queries |
| Polling worker | Simple, reliable, easy to scale horizontally |
| Idempotency keys | Safe retries, no duplicate leads |
| One-way flow | Clear ownership, no sync conflicts |
| Internal API | Decoupled services, independent scaling |
| Normalized payload | CRM doesn't know about source formats |
| Raw payload preserved | Audit trail, debugging |
