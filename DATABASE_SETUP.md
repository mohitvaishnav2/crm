# Database Setup and Migration Guide

## Overview

The database schemas are now **automatically created** when you build and run the application using Docker Compose. No manual database setup is required!

## How It Works

### Automatic Migration Flow

```
1. docker-compose up
   ↓
2. PostgreSQL containers start
   ↓
3. Application containers wait for PostgreSQL to be ready
   ↓
4. Entrypoint script runs: docker-entrypoint.sh
   ↓
5. Database migrations applied automatically (pnpm db:push)
   ↓
6. Application starts
```

## Database Services

### 1. CRM Database (postgres-crm)
- **Port**: 5432
- **Database**: crm
- **Schema**: Defined in `crm-app/src/database/schema.ts`
- **Migrations**: Applied automatically on startup
- **Tables**: leads, appointments, activities, etc.

### 2. Ingestion Database (postgres-ingestion)
- **Port**: 5433 (mapped to internal 5432)
- **Database**: ingestion
- **Schema**: Defined in `ingestion-client/src/database/schema.ts`
- **Migrations**: Applied automatically on startup
- **Tables**: ingested_data (staging/buffer)

## Files Added

### Migration Scripts
- `crm-app/docker-entrypoint.sh` - Runs CRM database migrations before app starts
- `ingestion-client/docker-entrypoint.sh` - Runs ingestion database migrations before app starts

### Dockerfiles Updated
Both `crm-app/Dockerfile` and `ingestion-client/Dockerfile` now include:
- PostgreSQL client for database connectivity checks
- pnpm for running migration commands
- Drizzle configuration and schema files
- Entrypoint script for automatic migrations

## Usage

### First Time Setup

```bash
# Build and start all services
docker-compose up -d --build

# Watch the migration logs
docker-compose logs -f crm-app
docker-compose logs -f ingestion-client
```

You should see output like:
```
🔄 Starting CRM App database migration...
⏳ Waiting for PostgreSQL to be ready...
✅ PostgreSQL is ready!
📦 Running database migrations...
✅ Database migrations completed successfully!
🚀 Starting CRM App...
```

### Subsequent Runs

```bash
# Just start the services - migrations run automatically
docker-compose up -d
```

### Verify Database Tables

```bash
# Connect to CRM database
docker exec -it crm-postgres psql -U postgres -d crm

# List tables
\dt

# View schema
\d leads
\d appointments

# Exit
\q
```

```bash
# Connect to Ingestion database
docker exec -it ingestion-postgres psql -U postgres -d ingestion

# List tables
\dt

# View schema
\d ingested_data

# Exit
\q
```

## Manual Migration Commands

If you need to run migrations manually:

### CRM App

```bash
# Generate new migration
cd crm-app
pnpm db:generate

# Push schema to database
pnpm db:push

# Open Drizzle Studio (GUI)
pnpm db:studio
```

### Ingestion Client

```bash
# Generate new migration
cd ingestion-client
pnpm db:generate

# Push schema to database
pnpm db:push

# Open Drizzle Studio (GUI)
pnpm db:studio
```

## Schema Definitions

### CRM Database Schema
Location: `crm-app/src/database/schema.ts`

Tables include:
- `leads` - Patient/lead information
- `appointments` - Scheduled appointments
- `activities` - Patient activities and interactions
- `tasks` - Team tasks and follow-ups

### Ingestion Database Schema
Location: `ingestion-client/src/database/schema.ts`

Tables include:
- `ingested_data` - Raw incoming data (staging)
- Optimized for high-throughput writes
- Records marked as 'processed' after validation

## Troubleshooting

### Issue: Migrations Not Running

**Check logs:**
```bash
docker-compose logs crm-app | grep migration
docker-compose logs ingestion-client | grep migration
```

**Solution:** Rebuild containers
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Issue: "PostgreSQL is unavailable"

**Solution:** The app will keep retrying. If it persists:
```bash
# Check if PostgreSQL is running
docker-compose ps

# Check PostgreSQL logs
docker-compose logs postgres-crm
docker-compose logs postgres-ingestion

# Restart PostgreSQL
docker-compose restart postgres-crm postgres-ingestion
```

### Issue: Migration Script Permission Denied

**Solution:** Make scripts executable
```bash
chmod +x crm-app/docker-entrypoint.sh
chmod +x ingestion-client/docker-entrypoint.sh

# Rebuild
docker-compose build --no-cache
```

### Issue: Table Already Exists Error

This usually means migrations ran successfully before. You can:

**Option 1:** Continue (migrations are idempotent)
```bash
docker-compose up -d
```

**Option 2:** Reset database (CAUTION: Deletes all data)
```bash
docker-compose down -v
docker-compose up -d --build
```

## Development Workflow

### 1. Update Schema

Edit the schema file:
- `crm-app/src/database/schema.ts`
- `ingestion-client/src/database/schema.ts`

### 2. Generate Migration (Optional)

```bash
cd crm-app  # or ingestion-client
pnpm db:generate
```

### 3. Apply Changes

```bash
# Using drizzle-kit push (recommended for dev)
pnpm db:push

# Or restart the Docker container
docker-compose restart crm-app
```

### 4. Verify Changes

```bash
# Check application logs
docker-compose logs -f crm-app

# Or connect to database
docker exec -it crm-postgres psql -U postgres -d crm -c "\d your_table"
```

## Production Considerations

For production deployments:

1. **Use Migrations Instead of Push**
   - Generate explicit migration files: `pnpm db:generate`
   - Review migrations before applying
   - Version control migration files

2. **Backup Before Migrations**
   ```bash
   docker exec crm-postgres pg_dump -U postgres crm > backup.sql
   ```

3. **Health Checks**
   - Increase `start_period` in docker-compose.yml if migrations take long
   - Monitor migration logs

4. **Rollback Strategy**
   - Keep migration files in version control
   - Test migrations in staging first
   - Have rollback scripts ready

## Environment Variables

The following environment variables control database connections:

### CRM App
```yaml
DATABASE_URL: postgresql://postgres:postgres@postgres-crm:5432/crm
POSTGRES_HOST: postgres-crm
POSTGRES_PORT: 5432
POSTGRES_USER: postgres
POSTGRES_PASSWORD: postgres
POSTGRES_DB: crm
```

### Ingestion Client
```yaml
DATABASE_URL: postgresql://postgres:postgres@postgres-ingestion:5432/ingestion
POSTGRES_HOST: postgres-ingestion
POSTGRES_PORT: 5432
POSTGRES_USER: postgres
POSTGRES_PASSWORD: postgres
POSTGRES_DB: ingestion
```

## Summary

✅ **Automatic Migration**: Databases created on first run  
✅ **Zero Manual Setup**: Just run `docker-compose up`  
✅ **Idempotent**: Safe to restart services  
✅ **Health Checks**: Waits for PostgreSQL before migrations  
✅ **Logging**: Clear migration status messages  

Your database setup is now fully automated! 🎉
