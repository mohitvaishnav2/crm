#!/bin/sh
# Database Migration Script for Ingestion Client
# This script runs database migrations before starting the application

set -e

echo "🔄 Starting Ingestion Client database migration..."

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
until PGPASSWORD=$POSTGRES_PASSWORD psql -h "$POSTGRES_HOST" -U "$POSTGRES_USER" -d "$POSTGRES_DB" -c '\q' 2>/dev/null; do
  echo "PostgreSQL is unavailable - sleeping"
  sleep 2
done

echo "✅ PostgreSQL is ready!"

# Run database migrations using drizzle-kit push
echo "📦 Running database migrations..."
if [ -f "package.json" ]; then
  pnpm db:push
  echo "✅ Database migrations completed successfully!"
else
  echo "⚠️  package.json not found, skipping migrations"
fi

echo "🚀 Starting Ingestion Client..."
exec "$@"
